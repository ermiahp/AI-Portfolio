from __future__ import annotations

from pydantic import BaseModel, Field
from typing import Optional, Literal


TokenColorGroup = Literal[
    "word_start", "subword", "punctuation", "special", "whitespace", "number"
]


class TokenInfo(BaseModel):
    token_id: int
    token_str: str
    token_bytes: str
    token_type: TokenColorGroup
    byte_offset: int


class TokenizeRequest(BaseModel):
    text: str
    tokenizer: str = "cl100k_base"


class TokenizeResponse(BaseModel):
    tokens: list[TokenInfo]
    token_count: int
    estimated_cost_usd: float
    tokenizer: str


class TokenizeCompareRequest(BaseModel):
    text: str
    tokenizers: list[str]


class TokenizeCompareResponse(BaseModel):
    results: dict[str, TokenizeResponse]


class EmbedPoint(BaseModel):
    text: str
    x: float
    y: float
    z: float
    cluster_label: int


class EmbedRequest(BaseModel):
    texts: list[str]
    method: str = "umap"
    n_components: int = 3


class EmbedResponse(BaseModel):
    points: list[EmbedPoint]
    method: str
    similarity_matrix: list[list[float]]


class AttentionData(BaseModel):
    layer: int
    head: Optional[int] = None
    tokens: list[str]
    weights: list[list[float]]


class AttentionRequest(BaseModel):
    text: str
    layer: Optional[int] = None
    head: Optional[int] = None


class AttentionResponse(BaseModel):
    tokens: list[str]
    num_layers: int
    num_heads: int
    attention_data: list[AttentionData]


class LogprobToken(BaseModel):
    token: str
    logprob: float
    probability: float
    top_alternatives: list[dict]
    entropy: float


class LogprobsRequest(BaseModel):
    prompt: str
    max_tokens: int = 50
    temperature: float = 1.0
    top_k: int = 20


class LogprobsResponse(BaseModel):
    prompt: str
    generated_text: str
    tokens: list[LogprobToken]


class TemperatureCompareRequest(BaseModel):
    prompt: str
    temperatures: list[float]
    max_tokens: int = 50


class TemperatureCompareResponse(BaseModel):
    prompt: str
    results: dict[str, LogprobsResponse]


class FeedForwardStage(BaseModel):
    name: str
    description: str
    input_dim: str
    output_dim: str
    operation: str
    activation: Optional[str] = None


class FeedForwardResponse(BaseModel):
    model_name: str
    d_model: int
    d_ff: int
    n_layers: int
    n_heads: int
    vocab_size: int
    stages: list[FeedForwardStage]


class ModelResult(BaseModel):
    model_name: str
    response_text: str
    token_count: int
    latency_ms: float
    estimated_cost_usd: float
    error: Optional[str] = None


class CompareRequest(BaseModel):
    prompt: str
    models: list[str] = Field(default=["openai", "anthropic", "local"])
    max_tokens: int = 100


class CompareResponse(BaseModel):
    prompt: str
    results: list[ModelResult]
