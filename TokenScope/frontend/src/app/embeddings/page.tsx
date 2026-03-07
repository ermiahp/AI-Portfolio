"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useEmbed } from "@/lib/hooks";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import WhatAmILookingAt from "@/components/WhatAmILookingAt";
import { Loader2 } from "lucide-react";

const EmbeddingScatter = dynamic(
  () => import("@/components/visualizations/EmbeddingScatter"),
  { ssr: false }
);

const PRESETS = {
  analogies: ["king", "queen", "man", "woman", "prince", "princess"],
  animals: ["cat", "dog", "fish", "bird", "lion", "eagle", "whale", "snake"],
  emotions: ["happy", "sad", "angry", "love", "hate", "fear", "joy", "calm"],
};

export default function EmbeddingsPage() {
  const [customInput, setCustomInput] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { data, isLoading, error, execute } = useEmbed();
  const [demoLoading, setDemoLoading] = useState(false);

  const loadDemo = async () => {
    setDemoLoading(true);
    try {
      const result = await api.embedDemo();
      if (result) {
        execute(result.points.map((p) => p.text));
      }
    } catch {
      execute(PRESETS.analogies);
    } finally {
      setDemoLoading(false);
    }
  };

  const handleCustomSubmit = () => {
    const words = customInput
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean);
    if (words.length >= 2) execute(words);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Embeddings</h1>
        <p className="text-muted-foreground">Explore semantic space in 3D</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([name, words]) => (
          <Button
            key={name}
            variant="outline"
            size="sm"
            onClick={() => execute(words)}
            disabled={isLoading}
          >
            {name.charAt(0).toUpperCase() + name.slice(1)}
          </Button>
        ))}
        <Button variant="outline" size="sm" onClick={loadDemo} disabled={demoLoading || isLoading}>
          {demoLoading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
          Demo
        </Button>
      </div>

      <div className="flex gap-2">
        <Input
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="Enter words separated by commas..."
          onKeyDown={(e) => e.key === "Enter" && handleCustomSubmit()}
        />
        <Button onClick={handleCustomSubmit} disabled={isLoading}>
          Embed
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {isLoading && <Skeleton className="h-[500px] w-full rounded-lg" />}

      {data && !isLoading && (
        <>
          <EmbeddingScatter
            points={data.points}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
          />

          {selectedIndex !== null && data.points[selectedIndex] && (
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm">Selected Point</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-2">
                <div className="text-lg font-bold">{data.points[selectedIndex].text}</div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span>X: {data.points[selectedIndex].x.toFixed(3)}</span>
                  <span>Y: {data.points[selectedIndex].y.toFixed(3)}</span>
                  <span>Z: {data.points[selectedIndex].z.toFixed(3)}</span>
                </div>
                <Badge>Cluster {data.points[selectedIndex].cluster_label}</Badge>
              </CardContent>
            </Card>
          )}

          {data.similarity_matrix.length > 0 && (
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm">Similarity Matrix</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 overflow-x-auto">
                <table className="text-xs font-mono">
                  <thead>
                    <tr>
                      <th className="px-2 py-1" />
                      {data.points.map((p, i) => (
                        <th key={i} className="px-2 py-1 text-muted-foreground truncate max-w-[60px]">
                          {p.text}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.similarity_matrix.map((row, i) => (
                      <tr key={i}>
                        <td className="px-2 py-1 text-muted-foreground">{data.points[i].text}</td>
                        {row.map((val, j) => (
                          <td
                            key={j}
                            className="px-2 py-1 text-center"
                            style={{
                              backgroundColor: `rgba(59, 130, 246, ${Math.max(0, val) * 0.5})`,
                            }}
                          >
                            {val.toFixed(2)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <WhatAmILookingAt title="What am I looking at?">
        <p>
          <strong>Word embeddings</strong> are how language models represent meaning as numbers.
          Each word or phrase is converted into a high-dimensional vector (typically 384-4096 dimensions)
          that captures its semantic meaning.
        </p>
        <p>
          Words with similar meanings cluster together in this space. For example, &ldquo;king&rdquo; and
          &ldquo;queen&rdquo; are close together, and the vector from &ldquo;man&rdquo; to &ldquo;woman&rdquo;
          is similar to the vector from &ldquo;king&rdquo; to &ldquo;queen&rdquo;.
        </p>
        <p>
          Since we can&apos;t visualize 384 dimensions, we use <strong>UMAP</strong> (Uniform Manifold
          Approximation and Projection) to reduce to 3D while preserving the relative distances
          between points as much as possible.
        </p>
      </WhatAmILookingAt>
    </div>
  );
}
