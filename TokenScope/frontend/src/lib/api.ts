import type {
  TokenizeResponse,
  TokenizeCompareResponse,
  EmbedResponse,
  AttentionResponse,
  LogprobsResponse,
  TemperatureCompareResponse,
  FeedForwardResponse,
  CompareResponse,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || `API error ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () => fetchAPI<{ status: string; demo_mode: boolean }>("/api/health"),

  tokenize: (text: string, tokenizer: string = "cl100k_base") =>
    fetchAPI<TokenizeResponse>("/api/tokenize", {
      method: "POST",
      body: JSON.stringify({ text, tokenizer }),
    }),

  tokenizeCompare: (text: string, tokenizers: string[]) =>
    fetchAPI<TokenizeCompareResponse>("/api/tokenize/compare", {
      method: "POST",
      body: JSON.stringify({ text, tokenizers }),
    }),

  embed: (texts: string[], method: string = "umap", n_components: number = 3) =>
    fetchAPI<EmbedResponse>("/api/embed", {
      method: "POST",
      body: JSON.stringify({ texts, method, n_components }),
    }),

  embedDemo: () => fetchAPI<EmbedResponse>("/api/embed/demo"),

  attention: (text: string, layer?: number, head?: number) =>
    fetchAPI<AttentionResponse>("/api/attention", {
      method: "POST",
      body: JSON.stringify({ text, layer: layer ?? null, head: head ?? null }),
    }),

  logprobs: (prompt: string, max_tokens: number = 50, temperature: number = 1.0) =>
    fetchAPI<LogprobsResponse>("/api/logprobs", {
      method: "POST",
      body: JSON.stringify({ prompt, max_tokens, temperature }),
    }),

  temperatureCompare: (prompt: string, temperatures: number[], max_tokens: number = 50) =>
    fetchAPI<TemperatureCompareResponse>("/api/logprobs/temperature-compare", {
      method: "POST",
      body: JSON.stringify({ prompt, temperatures, max_tokens }),
    }),

  feedforwardStages: (model: string = "gpt2") =>
    fetchAPI<FeedForwardResponse>(`/api/feedforward/stages?model=${model}`),

  compare: (prompt: string, models: string[] = ["openai", "anthropic", "local"]) =>
    fetchAPI<CompareResponse>("/api/compare", {
      method: "POST",
      body: JSON.stringify({ prompt, models }),
    }),
};
