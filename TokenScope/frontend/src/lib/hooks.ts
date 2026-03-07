"use client";

import { useState, useCallback } from "react";
import { api } from "./api";
import type {
  TokenizeResponse,
  EmbedResponse,
  AttentionResponse,
  LogprobsResponse,
  FeedForwardResponse,
  CompareResponse,
} from "./types";

function useAsync<T, A extends unknown[]>(fn: (...args: A) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: A) => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        setData(result);
        return result;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [fn]
  );

  return { data, isLoading, error, execute };
}

export function useTokenize() {
  return useAsync(
    useCallback((text: string, tokenizer: string) => api.tokenize(text, tokenizer), [])
  ) as { data: TokenizeResponse | null; isLoading: boolean; error: string | null; execute: (text: string, tokenizer: string) => Promise<TokenizeResponse | null> };
}

export function useEmbed() {
  return useAsync(
    useCallback((texts: string[], method?: string) => api.embed(texts, method), [])
  ) as { data: EmbedResponse | null; isLoading: boolean; error: string | null; execute: (texts: string[], method?: string) => Promise<EmbedResponse | null> };
}

export function useAttention() {
  return useAsync(
    useCallback((text: string, layer?: number, head?: number) => api.attention(text, layer, head), [])
  ) as { data: AttentionResponse | null; isLoading: boolean; error: string | null; execute: (text: string, layer?: number, head?: number) => Promise<AttentionResponse | null> };
}

export function useLogprobs() {
  return useAsync(
    useCallback((prompt: string, max_tokens?: number, temperature?: number) => api.logprobs(prompt, max_tokens, temperature), [])
  ) as { data: LogprobsResponse | null; isLoading: boolean; error: string | null; execute: (prompt: string, max_tokens?: number, temperature?: number) => Promise<LogprobsResponse | null> };
}

export function useFeedForward() {
  return useAsync(
    useCallback((model?: string) => api.feedforwardStages(model), [])
  ) as { data: FeedForwardResponse | null; isLoading: boolean; error: string | null; execute: (model?: string) => Promise<FeedForwardResponse | null> };
}

export function useCompare() {
  return useAsync(
    useCallback((prompt: string, models?: string[]) => api.compare(prompt, models), [])
  ) as { data: CompareResponse | null; isLoading: boolean; error: string | null; execute: (prompt: string, models?: string[]) => Promise<CompareResponse | null> };
}
