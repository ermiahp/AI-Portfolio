"use client";

import { useState, useEffect } from "react";
import PromptInput from "@/components/PromptInput";
import ProbabilityBar from "@/components/visualizations/ProbabilityBar";
import EntropyGraph from "@/components/visualizations/EntropyGraph";
import TransformerFlowDiagram from "@/components/visualizations/TransformerFlowDiagram";
import WhatAmILookingAt from "@/components/WhatAmILookingAt";
import { useLogprobs, useFeedForward } from "@/lib/hooks";
import { probabilityColor } from "@/lib/token-colors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronRight } from "lucide-react";

export default function GenerationPage() {
  const [temperature, setTemperature] = useState(1.0);
  const [selectedTokenIdx, setSelectedTokenIdx] = useState<number | null>(null);
  const [flowStage, setFlowStage] = useState(0);
  const { data, isLoading, error, execute } = useLogprobs();
  const { data: ffData, execute: loadFF } = useFeedForward();
  const [flowOpen, setFlowOpen] = useState(true);

  useEffect(() => {
    loadFF("gpt2");
  }, [loadFF]);

  useEffect(() => {
    if (!data) return;
    const interval = setInterval(() => {
      setFlowStage((prev) => (prev + 1) % (ffData?.stages.length || 10));
    }, 800);
    return () => clearInterval(interval);
  }, [data, ffData]);

  const selectedToken = selectedTokenIdx !== null ? data?.tokens[selectedTokenIdx] : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Generation</h1>
        <p className="text-muted-foreground">Understand next-token prediction and sampling</p>
      </div>

      <PromptInput
        compact
        onSubmit={(text) => execute(text, 50, temperature)}
        isLoading={isLoading}
        storageKey="tokenscope-generation"
      />

      <div className="flex items-center gap-4">
        <label className="text-sm text-muted-foreground">Temperature:</label>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={temperature}
          onChange={(e) => setTemperature(parseFloat(e.target.value))}
          className="flex-1 max-w-xs accent-primary"
        />
        <span className="text-sm font-mono w-10">{temperature.toFixed(1)}</span>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {isLoading && <Skeleton className="h-40 w-full rounded-lg" />}

      {data && !isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
          <div className="space-y-4">
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm">Generated Text</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex flex-wrap gap-1">
                  {data.tokens.map((tok, i) => (
                    <span
                      key={i}
                      onClick={() => setSelectedTokenIdx(selectedTokenIdx === i ? null : i)}
                      className={`inline-flex items-center rounded px-1.5 py-0.5 text-sm font-mono cursor-pointer border transition-all ${
                        selectedTokenIdx === i
                          ? "ring-2 ring-primary border-primary"
                          : "border-transparent hover:border-border"
                      }`}
                      style={{
                        backgroundColor: probabilityColor(tok.probability) + "20",
                        color: probabilityColor(tok.probability),
                      }}
                    >
                      {tok.token.replace(/ /g, "\u00B7") || "\u2423"}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Click any token to see its probability distribution
                </p>
              </CardContent>
            </Card>

            {selectedToken && (
              <Card>
                <CardHeader className="p-4">
                  <CardTitle className="text-sm">
                    Top Alternatives for &ldquo;{selectedToken.token.trim()}&rdquo;
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Probability: {(selectedToken.probability * 100).toFixed(1)}% | Entropy:{" "}
                    {selectedToken.entropy.toFixed(3)}
                  </p>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <ProbabilityBar alternatives={selectedToken.top_alternatives} />
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm">Entropy per Token</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <EntropyGraph tokens={data.tokens} />
              </CardContent>
            </Card>
          </div>

          <div className="hidden lg:block">
            <Collapsible open={flowOpen} onOpenChange={setFlowOpen}>
              <CollapsibleTrigger className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                <ChevronRight
                  className={`h-3 w-3 transition-transform ${flowOpen ? "rotate-90" : ""}`}
                />
                Transformer Flow
              </CollapsibleTrigger>
              <CollapsibleContent>
                {ffData && (
                  <TransformerFlowDiagram stages={ffData.stages} currentStage={flowStage} />
                )}
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      )}

      <WhatAmILookingAt title="What am I looking at?">
        <p>
          <strong>Next-token prediction</strong> is the fundamental task of language models.
          Given a sequence of tokens, the model predicts a probability distribution over all
          possible next tokens in its vocabulary (50,257 for GPT-2).
        </p>
        <p>
          <strong>Temperature</strong> controls the randomness of generation. At temperature 0,
          the model always picks the most likely token. At higher temperatures, the distribution
          becomes more uniform, making less likely tokens more probable. This is useful for
          creative writing but can produce less coherent text.
        </p>
        <p>
          <strong>Entropy</strong> measures uncertainty: low entropy means the model is confident
          (one token dominates), while high entropy means many tokens are similarly likely.
          The flow diagram shows data moving through each transformer block: embedding, attention,
          feed-forward network, and finally the output projection to vocabulary probabilities.
        </p>
      </WhatAmILookingAt>
    </div>
  );
}
