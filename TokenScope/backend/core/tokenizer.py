from __future__ import annotations

import re
import tiktoken

from backend.schemas import TokenInfo, TokenizeResponse, TokenizeCompareResponse

SUPPORTED_ENCODINGS = {"cl100k_base", "o200k_base", "gpt2"}

PRICING_PER_1M_TOKENS = {
    "cl100k_base": 0.15,
    "o200k_base": 0.15,
    "gpt2": 0.00,
}

_encodings: dict[str, tiktoken.Encoding] = {}


def get_encoding(name: str) -> tiktoken.Encoding:
    if name not in SUPPORTED_ENCODINGS:
        raise ValueError(f"Unsupported encoding: {name}. Supported: {SUPPORTED_ENCODINGS}")
    if name not in _encodings:
        _encodings[name] = tiktoken.get_encoding(name)
    return _encodings[name]


def preload_encodings() -> None:
    for name in SUPPORTED_ENCODINGS:
        get_encoding(name)


def classify_token(token_bytes: bytes) -> str:
    try:
        text = token_bytes.decode("utf-8", errors="replace")
    except Exception:
        return "special"

    if not text or text == "\ufffd":
        return "special"
    if re.match(r"^\s+$", text):
        return "whitespace"
    if re.match(r"^[\d.,]+$", text):
        return "number"
    if re.match(r"^[^\w\s]+$", text):
        return "punctuation"
    if text[0] in (" ", "\t", "\n", "\r", "\u0120", "Ġ"):
        return "word_start"
    if re.match(r"^[A-Z]", text):
        return "word_start"

    return "subword"


def tokenize(text: str, encoding_name: str = "cl100k_base") -> TokenizeResponse:
    enc = get_encoding(encoding_name)
    token_ids = enc.encode(text, allowed_special="all")

    tokens = []
    byte_offset = 0

    for token_id in token_ids:
        token_bytes = enc.decode_single_token_bytes(token_id)
        token_str = token_bytes.decode("utf-8", errors="replace")
        token_type = classify_token(token_bytes)

        tokens.append(TokenInfo(
            token_id=token_id,
            token_str=token_str,
            token_bytes=token_bytes.hex(),
            token_type=token_type,
            byte_offset=byte_offset,
        ))
        byte_offset += len(token_bytes)

    token_count = len(tokens)
    rate = PRICING_PER_1M_TOKENS.get(encoding_name, 0.0)
    estimated_cost = (token_count / 1_000_000) * rate

    return TokenizeResponse(
        tokens=tokens,
        token_count=token_count,
        estimated_cost_usd=estimated_cost,
        tokenizer=encoding_name,
    )


def compare_tokenizers(text: str, tokenizers: list[str]) -> TokenizeCompareResponse:
    results = {}
    for enc_name in tokenizers:
        results[enc_name] = tokenize(text, enc_name)
    return TokenizeCompareResponse(results=results)
