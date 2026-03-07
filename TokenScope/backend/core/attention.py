from __future__ import annotations

import json
import threading
from pathlib import Path

import torch
from starlette.concurrency import run_in_threadpool

from backend.config import settings
from backend.exceptions import ModelLoadError, InputTooLong
from backend.schemas import AttentionData, AttentionResponse

_model = None
_tokenizer = None
_model_lock = threading.Lock()

DATA_DIR = Path(__file__).parent.parent / "data"

MAX_TOKENS = 512


def _get_model_and_tokenizer():
    global _model, _tokenizer
    if _model is None:
        with _model_lock:
            if _model is None:
                try:
                    from transformers import GPT2LMHeadModel, GPT2Tokenizer
                    _tokenizer = GPT2Tokenizer.from_pretrained(settings.gpt2_model_name)
                    _model = GPT2LMHeadModel.from_pretrained(settings.gpt2_model_name)
                    _model.eval()
                except Exception as e:
                    raise ModelLoadError(f"Failed to load GPT-2: {e}")
    return _model, _tokenizer


def _compute_attention(text: str, layer: int | None, head: int | None) -> AttentionResponse:
    model, tokenizer = _get_model_and_tokenizer()

    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=MAX_TOKENS)
    token_ids = inputs["input_ids"][0].tolist()

    if len(token_ids) > MAX_TOKENS:
        raise InputTooLong(f"Input exceeds {MAX_TOKENS} tokens (got {len(token_ids)})")

    tokens = [tokenizer.decode([tid]) for tid in token_ids]

    with torch.no_grad():
        outputs = model(**inputs, output_attentions=True)

    all_attentions = outputs.attentions
    num_layers = len(all_attentions)
    num_heads = all_attentions[0].shape[1]

    attention_data = []

    if layer is not None and head is not None:
        attn = all_attentions[layer][0, head].tolist()
        attention_data.append(AttentionData(
            layer=layer, head=head, tokens=tokens, weights=attn
        ))
    elif layer is not None:
        avg_attn = all_attentions[layer][0].mean(dim=0).tolist()
        attention_data.append(AttentionData(
            layer=layer, head=None, tokens=tokens, weights=avg_attn
        ))
    else:
        for l_idx in range(num_layers):
            avg_attn = all_attentions[l_idx][0].mean(dim=0).tolist()
            attention_data.append(AttentionData(
                layer=l_idx, head=None, tokens=tokens, weights=avg_attn
            ))

    return AttentionResponse(
        tokens=tokens,
        num_layers=num_layers,
        num_heads=num_heads,
        attention_data=attention_data,
    )


async def get_attention(text: str, layer: int | None = None, head: int | None = None) -> AttentionResponse:
    return await run_in_threadpool(_compute_attention, text, layer, head)


def load_demo_attention() -> AttentionResponse:
    data = json.loads((DATA_DIR / "demo_attention.json").read_text())
    return AttentionResponse(**data)
