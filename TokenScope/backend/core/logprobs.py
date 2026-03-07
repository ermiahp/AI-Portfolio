from __future__ import annotations

import json
import math
from pathlib import Path

from openai import AsyncOpenAI

from backend.config import settings
from backend.exceptions import APIKeyMissing
from backend.schemas import LogprobToken, LogprobsResponse, TemperatureCompareResponse

DATA_DIR = Path(__file__).parent.parent / "data"


def _entropy_from_alternatives(top_alternatives: list[dict]) -> float:
    probs = [alt["probability"] for alt in top_alternatives if alt.get("probability", 0) > 0]
    if not probs:
        return 0.0
    return -sum(p * math.log(p) for p in probs)


async def get_logprobs(
    prompt: str,
    max_tokens: int = 50,
    temperature: float = 1.0,
    top_k: int = 20,
) -> LogprobsResponse:
    if settings.effective_demo_mode:
        return load_demo_logprobs()

    if not settings.openai_api_key:
        raise APIKeyMissing("OpenAI API key is required for logprobs")

    client = AsyncOpenAI(api_key=settings.openai_api_key)

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=max_tokens,
        temperature=temperature,
        logprobs=True,
        top_logprobs=min(top_k, 20),
    )

    choice = response.choices[0]
    generated_text = choice.message.content or ""
    logprobs_content = choice.logprobs.content if choice.logprobs else []

    tokens = []
    for lp in logprobs_content:
        top_alternatives = []
        if lp.top_logprobs:
            for alt in lp.top_logprobs:
                prob = math.exp(alt.logprob)
                top_alternatives.append({
                    "token": alt.token,
                    "logprob": alt.logprob,
                    "probability": prob,
                })

        entropy = _entropy_from_alternatives(top_alternatives)
        probability = math.exp(lp.logprob)

        tokens.append(LogprobToken(
            token=lp.token,
            logprob=lp.logprob,
            probability=probability,
            top_alternatives=top_alternatives,
            entropy=entropy,
        ))

    return LogprobsResponse(
        prompt=prompt,
        generated_text=generated_text,
        tokens=tokens,
    )


async def temperature_compare(
    prompt: str,
    temperatures: list[float],
    max_tokens: int = 50,
) -> TemperatureCompareResponse:
    if settings.effective_demo_mode:
        return load_demo_temperature()

    import asyncio
    tasks = [get_logprobs(prompt, max_tokens, temp) for temp in temperatures]
    results_list = await asyncio.gather(*tasks)

    results = {}
    for temp, result in zip(temperatures, results_list):
        results[str(temp)] = result

    return TemperatureCompareResponse(prompt=prompt, results=results)


def load_demo_logprobs() -> LogprobsResponse:
    data = json.loads((DATA_DIR / "demo_logprobs.json").read_text())
    return LogprobsResponse(**data)


def load_demo_temperature() -> TemperatureCompareResponse:
    data = json.loads((DATA_DIR / "demo_temperature.json").read_text())
    return TemperatureCompareResponse(**data)
