"use client";

import PromptInput from "@/components/PromptInput";
import WhatAmILookingAt from "@/components/WhatAmILookingAt";
import { useCompare } from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function latencyColor(ms: number): string {
  if (ms < 500) return "#22C55E";
  if (ms < 2000) return "#EAB308";
  return "#EF4444";
}

const MODEL_LABELS: Record<string, { name: string; color: string }> = {
  openai: { name: "OpenAI GPT-4o-mini", color: "#22C55E" },
  anthropic: { name: "Claude 3 Haiku", color: "#8B5CF6" },
  local: { name: "Local GPT-2", color: "#F97316" },
};

export default function ComparePage() {
  const { data, isLoading, error, execute } = useCompare();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Compare</h1>
        <p className="text-muted-foreground">Compare models side by side</p>
      </div>

      <PromptInput
        onSubmit={(text) => execute(text)}
        isLoading={isLoading}
        storageKey="tokenscope-compare"
        placeholder="Enter a prompt to compare across models..."
      />

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-lg" />
          ))}
        </div>
      )}

      {data && !isLoading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.results.map((result) => {
              const meta = MODEL_LABELS[result.model_name] || {
                name: result.model_name,
                color: "#6B7280",
              };
              return (
                <Card key={result.model_name} className="flex flex-col">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <CardTitle className="text-sm">{meta.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 flex-1 flex flex-col gap-3">
                    {result.error ? (
                      <div className="text-sm text-destructive bg-destructive/10 rounded p-3">
                        {result.error}
                      </div>
                    ) : (
                      <div className="text-sm leading-relaxed flex-1 bg-secondary/30 rounded-lg p-3 font-mono text-xs">
                        {result.response_text}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="text-xs">
                        {result.token_count} tokens
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-xs"
                        style={{ color: latencyColor(result.latency_ms) }}
                      >
                        {result.latency_ms.toFixed(0)}ms
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        ${result.estimated_cost_usd.toFixed(6)}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {data.results.length > 1 && (
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm">Comparison Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="px-3 py-2 text-left text-muted-foreground">Metric</th>
                        {data.results.map((r) => (
                          <th key={r.model_name} className="px-3 py-2 text-left text-muted-foreground">
                            {MODEL_LABELS[r.model_name]?.name || r.model_name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border/50">
                        <td className="px-3 py-2 text-muted-foreground">Tokens</td>
                        {data.results.map((r) => (
                          <td key={r.model_name} className="px-3 py-2 font-mono">
                            {r.token_count}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="px-3 py-2 text-muted-foreground">Latency</td>
                        {data.results.map((r) => (
                          <td
                            key={r.model_name}
                            className="px-3 py-2 font-mono"
                            style={{ color: latencyColor(r.latency_ms) }}
                          >
                            {r.latency_ms.toFixed(0)}ms
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="px-3 py-2 text-muted-foreground">Cost</td>
                        {data.results.map((r) => (
                          <td key={r.model_name} className="px-3 py-2 font-mono">
                            ${r.estimated_cost_usd.toFixed(6)}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <WhatAmILookingAt title="What am I looking at?">
        <p>
          Different language models can produce very different outputs for the same prompt.
          This comparison shows three model tiers: a cloud API model (OpenAI GPT-4o-mini),
          another cloud model (Claude 3 Haiku), and a local open-source model (GPT-2).
        </p>
        <p>
          <strong>Latency</strong> varies based on model size, hardware, and network conditions.
          Local models avoid network overhead but may be slower on CPU. Cloud APIs are fast
          but add network latency.
        </p>
        <p>
          <strong>Cost</strong> for cloud APIs is per-token (both input and output).
          Local models have zero per-query cost but require hardware investment.
          The quality-cost tradeoff is a key consideration in production LLM applications.
        </p>
      </WhatAmILookingAt>
    </div>
  );
}
