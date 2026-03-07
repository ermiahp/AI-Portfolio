"use client";

import { useState } from "react";
import PromptInput from "@/components/PromptInput";
import AttentionHeatmap from "@/components/visualizations/AttentionHeatmap";
import WhatAmILookingAt from "@/components/WhatAmILookingAt";
import { useAttention } from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TOKEN_COLORS } from "@/lib/token-colors";
import type { TokenType } from "@/lib/types";

export default function AttentionPage() {
  const [selectedLayer, setSelectedLayer] = useState<number>(0);
  const { data, isLoading, error, execute } = useAttention();

  const currentAttention = data?.attention_data[selectedLayer];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attention</h1>
        <p className="text-muted-foreground">Visualize how tokens attend to each other</p>
      </div>

      <PromptInput
        compact
        onSubmit={(text) => execute(text)}
        isLoading={isLoading}
        storageKey="tokenscope-attention"
      />

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {isLoading && <Skeleton className="h-[400px] w-full rounded-lg" />}

      {data && !isLoading && (
        <>
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted-foreground">Layer:</label>
            <select
              value={selectedLayer}
              onChange={(e) => setSelectedLayer(Number(e.target.value))}
              className="rounded-md border border-border bg-input px-3 py-1.5 text-sm"
            >
              {data.attention_data.map((ad, i) => (
                <option key={i} value={i}>
                  Layer {ad.layer} {ad.head !== null ? `Head ${ad.head}` : "(averaged)"}
                </option>
              ))}
            </select>
            <span className="text-xs text-muted-foreground">
              {data.num_layers} layers, {data.num_heads} heads
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
            <Card>
              <CardContent className="p-4">
                {currentAttention && (
                  <AttentionHeatmap
                    tokens={currentAttention.tokens}
                    weights={currentAttention.weights}
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm">Tokens</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="space-y-1">
                  {data.tokens.map((token, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-sm font-mono rounded px-2 py-1 hover:bg-secondary/50"
                    >
                      <span className="text-xs text-muted-foreground w-6">{i}</span>
                      <span className={`px-1.5 py-0.5 rounded text-xs ${TOKEN_COLORS["word_start" as TokenType]}`}>
                        {token.trim() || "\u00B7"}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      <WhatAmILookingAt title="What am I looking at?">
        <p>
          <strong>Self-attention</strong> is the core mechanism that lets transformers understand
          context. Each token computes an &ldquo;attention score&rdquo; with every other token,
          determining how much information to gather from each position.
        </p>
        <p>
          The heatmap shows these attention weights: brighter cells mean stronger attention.
          Each row represents a &ldquo;query&rdquo; token, and each column represents a &ldquo;key&rdquo;
          token. A bright cell at row i, column j means token i is paying attention to token j.
        </p>
        <p>
          GPT-2 has 12 layers with 12 attention heads each. Different heads learn different
          patterns: some track syntax, others track semantics, and some focus on positional
          patterns. The averaged view shows the combined attention across all heads for a given layer.
        </p>
      </WhatAmILookingAt>
    </div>
  );
}
