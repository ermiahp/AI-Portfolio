export interface TokenInfo {
  token_id: number;
  token_str: string;
  token_bytes: string;
  token_type: string;
  byte_offset: number;
}

export interface TokenizeResponse {
  tokens: TokenInfo[];
  token_count: number;
  estimated_cost_usd: number;
  tokenizer: string;
}

export interface TokenizeCompareResponse {
  results: Record<string, TokenizeResponse>;
}

export interface EmbedPoint {
  text: string;
  x: number;
  y: number;
  z: number;
  cluster_label: number;
}

export interface EmbedResponse {
  points: EmbedPoint[];
  method: string;
  similarity_matrix: number[][];
}

export interface AttentionData {
  layer: number;
  head: number | null;
  tokens: string[];
  weights: number[][];
}

export interface AttentionResponse {
  tokens: string[];
  num_layers: number;
  num_heads: number;
  attention_data: AttentionData[];
}

export interface LogprobAlternative {
  token: string;
  logprob: number;
  probability: number;
}

export interface LogprobToken {
  token: string;
  logprob: number;
  probability: number;
  top_alternatives: LogprobAlternative[];
  entropy: number;
}

export interface LogprobsResponse {
  prompt: string;
  generated_text: string;
  tokens: LogprobToken[];
}

export interface TemperatureCompareResponse {
  prompt: string;
  results: Record<string, LogprobsResponse>;
}

export interface FeedForwardStage {
  name: string;
  description: string;
  input_dim: string;
  output_dim: string;
  operation: string;
  activation: string | null;
}

export interface FeedForwardResponse {
  model_name: string;
  d_model: number;
  d_ff: number;
  n_layers: number;
  n_heads: number;
  vocab_size: number;
  stages: FeedForwardStage[];
}

export interface ModelResult {
  model_name: string;
  response_text: string;
  token_count: number;
  latency_ms: number;
  estimated_cost_usd: number;
  error: string | null;
}

export interface CompareResponse {
  prompt: string;
  results: ModelResult[];
}

export type TokenType = "word_start" | "subword" | "punctuation" | "special" | "whitespace" | "number";
