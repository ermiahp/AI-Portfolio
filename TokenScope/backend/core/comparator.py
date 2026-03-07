from __future__ import annotations

import asyncio
import json
import time
from pathlib import Path

from starlette.concurrency import run_in_threadpool

from backend.config import settings
from backend.exceptions import APIKeyMissing
from backend.schemas import ModelResult, CompareResponse

DATA_DIR = Path(__file__).parent.parent / "data"


async def call_openai(prompt: str, max_tokens: int) -> ModelResult:
    if not settings.openai_api_key:
        raise APIKeyMissing("OpenAI API key required")

    from openai import AsyncOpenAI
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    start = time.perf_counter()
    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=max_tokens,
        )
        latency = (time.perf_counter() - start) * 1000
        text = response.choices[0].message.content or ""
        token_count = response.usage.completion_tokens if response.usage else len(text.split())
        cost = (token_count / 1_000_000) * 0.60

        return ModelResult(
            model_name="gpt-4o-mini",
            response_text=text,
            token_count=token_count,
            latency_ms=round(latency, 2),
            estimated_cost_usd=cost,
        )
    except APIKeyMissing:
        raise
    except Exception as e:
        latency = (time.perf_counter() - start) * 1000
        return ModelResult(
            model_name="gpt-4o-mini",
            response_text="",
            token_count=0,
            latency_ms=round(latency, 2),
            estimated_cost_usd=0.0,
            error=str(e),
        )


async def call_anthropic(prompt: str, max_tokens: int) -> ModelResult:
    if not settings.anthropic_api_key:
        raise APIKeyMissing("Anthropic API key required")

    from anthropic import AsyncAnthropic
    client = AsyncAnthropic(api_key=settings.anthropic_api_key)

    start = time.perf_counter()
    try:
        response = await client.messages.create(
            model="claude-3-haiku-20240307",
            max_tokens=max_tokens,
            messages=[{"role": "user", "content": prompt}],
        )
        latency = (time.perf_counter() - start) * 1000
        text = response.content[0].text if response.content else ""
        token_count = response.usage.output_tokens if response.usage else len(text.split())
        cost = (token_count / 1_000_000) * 1.25

        return ModelResult(
            model_name="claude-3-haiku",
            response_text=text,
            token_count=token_count,
            latency_ms=round(latency, 2),
            estimated_cost_usd=cost,
        )
    except APIKeyMissing:
        raise
    except Exception as e:
        latency = (time.perf_counter() - start) * 1000
        return ModelResult(
            model_name="claude-3-haiku",
            response_text="",
            token_count=0,
            latency_ms=round(latency, 2),
            estimated_cost_usd=0.0,
            error=str(e),
        )


def _run_local_gpt2(prompt: str, max_tokens: int) -> ModelResult:
    import threading
    from backend.core.attention import _get_model_and_tokenizer

    start = time.perf_counter()
    try:
        import torch
        model, tokenizer = _get_model_and_tokenizer()
        inputs = tokenizer(prompt, return_tensors="pt", truncation=True, max_length=512)

        with torch.no_grad():
            outputs = model.generate(
                **inputs,
                max_new_tokens=max_tokens,
                do_sample=True,
                temperature=0.7,
                pad_token_id=tokenizer.eos_token_id,
            )

        generated_ids = outputs[0][inputs["input_ids"].shape[1]:]
        text = tokenizer.decode(generated_ids, skip_special_tokens=True)
        latency = (time.perf_counter() - start) * 1000

        return ModelResult(
            model_name="gpt2-local",
            response_text=text,
            token_count=len(generated_ids),
            latency_ms=round(latency, 2),
            estimated_cost_usd=0.0,
        )
    except Exception as e:
        latency = (time.perf_counter() - start) * 1000
        return ModelResult(
            model_name="gpt2-local",
            response_text="",
            token_count=0,
            latency_ms=round(latency, 2),
            estimated_cost_usd=0.0,
            error=str(e),
        )


async def call_local_gpt2(prompt: str, max_tokens: int) -> ModelResult:
    return await run_in_threadpool(_run_local_gpt2, prompt, max_tokens)


async def compare_models(prompt: str, models: list[str], max_tokens: int) -> CompareResponse:
    if settings.effective_demo_mode:
        return load_demo_compare()

    tasks = []
    for model_name in models:
        if model_name == "openai":
            tasks.append(call_openai(prompt, max_tokens))
        elif model_name == "anthropic":
            tasks.append(call_anthropic(prompt, max_tokens))
        elif model_name == "local":
            tasks.append(call_local_gpt2(prompt, max_tokens))

    results = await asyncio.gather(*tasks, return_exceptions=True)

    model_results = []
    for i, result in enumerate(results):
        if isinstance(result, Exception):
            model_results.append(ModelResult(
                model_name=models[i],
                response_text="",
                token_count=0,
                latency_ms=0.0,
                estimated_cost_usd=0.0,
                error=str(result),
            ))
        else:
            model_results.append(result)

    return CompareResponse(prompt=prompt, results=model_results)


def load_demo_compare() -> CompareResponse:
    data = json.loads((DATA_DIR / "demo_compare.json").read_text())
    return CompareResponse(**data)
