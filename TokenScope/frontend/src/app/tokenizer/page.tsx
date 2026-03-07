"use client";

import { useState } from "react";
import PromptInput from "@/components/PromptInput";
import TokenChip from "@/components/TokenChip";
import WhatAmILookingAt from "@/components/WhatAmILookingAt";
import { useTokenize } from "@/lib/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TOKEN_DOT_COLORS } from "@/lib/token-colors";
import type { TokenInfo, TokenType } from "@/lib/types";

const TOKENIZERS = [
  { value: "cl100k_base", label: "cl100k_base (GPT-4)" },
  { value: "o200k_base", label: "o200k_base (GPT-4o)" },
  { value: "gpt2", label: "gpt2 (GPT-2)" },
];

export default function TokenizerPage() {
  const [tokenizer, setTokenizer] = useState("cl100k_base");
  const [selectedToken, setSelectedToken] = useState<number | null>(null);
  const { data, isLoading, error, execute } = useTokenize();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tokenizer</h1>
        <p className="text-muted-foreground">See how text is split into tokens</p>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={tokenizer}
          onChange={(e) => setTokenizer(e.target.value)}
          className="rounded-md border border-border bg-input px-3 py-2 text-sm"
        >
          {TOKENIZERS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <PromptInput
        compact
        onSubmit={(text) => execute(text, tokenizer)}
        isLoading={isLoading}
        storageKey="tokenscope-tokenizer"
      />

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {data && !isLoading && (
        <>
          <div className="flex flex-wrap gap-1.5 rounded-lg border border-border bg-card p-4">
            {data.tokens.map((token, i) => (
              <TokenChip
                key={i}
                token={token}
                index={i}
                isSelected={selectedToken === i}
                onClick={() => setSelectedToken(selectedToken === i ? null : i)}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm text-muted-foreground">Tokens</CardTitle>
                <p className="text-2xl font-bold">{data.token_count}</p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm text-muted-foreground">Characters</CardTitle>
                <p className="text-2xl font-bold">
                  {data.tokens.reduce((a, t) => a + t.token_str.length, 0)}
                </p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm text-muted-foreground">Tokenizer</CardTitle>
                <p className="text-2xl font-bold">{data.tokenizer}</p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm text-muted-foreground">Est. Cost</CardTitle>
                <p className="text-2xl font-bold">${data.estimated_cost_usd.toFixed(6)}</p>
              </CardHeader>
            </Card>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {(Object.entries(TOKEN_DOT_COLORS) as [TokenType, string][]).map(([type, color]) => (
              <span key={type} className="flex items-center gap-1.5">
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />
                {type}
              </span>
            ))}
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-4 py-2 text-left font-medium text-muted-foreground">#</th>
                      <th className="px-4 py-2 text-left font-medium text-muted-foreground">Token</th>
                      <th className="px-4 py-2 text-left font-medium text-muted-foreground">ID</th>
                      <th className="px-4 py-2 text-left font-medium text-muted-foreground">Type</th>
                      <th className="px-4 py-2 text-left font-medium text-muted-foreground">Bytes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tokens.map((token: TokenInfo, i: number) => (
                      <tr
                        key={i}
                        className={`border-b border-border/50 hover:bg-secondary/50 cursor-pointer ${selectedToken === i ? "bg-secondary" : ""}`}
                        onClick={() => setSelectedToken(selectedToken === i ? null : i)}
                      >
                        <td className="px-4 py-2 text-muted-foreground">{i}</td>
                        <td className="px-4 py-2 font-mono">
                          <Badge variant="outline" className="font-mono">
                            {token.token_str.replace(/ /g, "\u00B7") || "\u2423"}
                          </Badge>
                        </td>
                        <td className="px-4 py-2 text-muted-foreground">{token.token_id}</td>
                        <td className="px-4 py-2">
                          <span className="flex items-center gap-1.5">
                            <span
                              className={`inline-block h-2 w-2 rounded-full ${TOKEN_DOT_COLORS[token.token_type as TokenType] || "bg-gray-500"}`}
                            />
                            {token.token_type}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-muted-foreground font-mono text-xs">
                          {token.token_bytes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <WhatAmILookingAt title="What am I looking at?">
            <p>
              <strong>Tokenization</strong> is the first step in how language models process text.
              Instead of reading individual characters, models break text into &ldquo;tokens&rdquo; &mdash;
              chunks of text that represent common patterns in language.
            </p>
            <p>
              Most modern models use <strong>Byte Pair Encoding (BPE)</strong>, which starts with
              individual bytes and iteratively merges the most frequent pairs. Common words like
              &ldquo;the&rdquo; become single tokens, while rare words get split into subword pieces.
            </p>
            <p>
              The colors represent token types: <span className="text-blue-600 dark:text-blue-400">word starts</span>,{" "}
              <span className="text-purple-600 dark:text-purple-400">subwords</span>,{" "}
              <span className="text-orange-600 dark:text-orange-400">punctuation</span>,{" "}
              <span className="text-emerald-600 dark:text-emerald-400">numbers</span>, and{" "}
              <span className="text-gray-600 dark:text-gray-400">whitespace</span>. Different tokenizers produce
              different token counts for the same text, which affects cost and context window usage.
            </p>
          </WhatAmILookingAt>
        </>
      )}
    </div>
  );
}
