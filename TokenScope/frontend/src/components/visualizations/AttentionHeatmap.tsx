"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { attentionColor } from "@/lib/token-colors";

interface AttentionHeatmapProps {
  tokens: string[];
  weights: number[][];
}

export default function AttentionHeatmap({ tokens, weights }: AttentionHeatmapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    from: string;
    to: string;
    value: number;
  } | null>(null);

  const cellSize = Math.max(30, Math.min(50, 500 / tokens.length));
  const labelPad = 80;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const width = labelPad + tokens.length * cellSize;
    const height = labelPad + tokens.length * cellSize;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Draw cells
    for (let i = 0; i < tokens.length; i++) {
      for (let j = 0; j < tokens.length; j++) {
        const w = weights[i]?.[j] ?? 0;
        ctx.fillStyle = attentionColor(w);
        ctx.fillRect(labelPad + j * cellSize, labelPad + i * cellSize, cellSize - 1, cellSize - 1);
      }
    }

    // Draw labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--viz-label").trim() || "#9CA3AF";
    ctx.font = `${Math.min(11, cellSize * 0.35)}px monospace`;

    // Top labels (rotated)
    tokens.forEach((tok, j) => {
      ctx.save();
      ctx.translate(labelPad + j * cellSize + cellSize / 2, labelPad - 5);
      ctx.rotate(-Math.PI / 4);
      ctx.textAlign = "left";
      ctx.fillText(tok.trim() || "\\s", 0, 0);
      ctx.restore();
    });

    // Left labels
    ctx.textAlign = "right";
    tokens.forEach((tok, i) => {
      ctx.fillText(
        tok.trim() || "\\s",
        labelPad - 5,
        labelPad + i * cellSize + cellSize / 2 + 4
      );
    });
  }, [tokens, weights, cellSize, labelPad]);

  useEffect(() => {
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [draw]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const col = Math.floor((x - labelPad) / cellSize);
    const row = Math.floor((y - labelPad) / cellSize);

    if (row >= 0 && row < tokens.length && col >= 0 && col < tokens.length) {
      setTooltip({
        x: e.clientX - rect.left + 10,
        y: e.clientY - rect.top - 10,
        from: tokens[row],
        to: tokens[col],
        value: weights[row]?.[col] ?? 0,
      });
    } else {
      setTooltip(null);
    }
  };

  return (
    <div ref={containerRef} className="relative overflow-x-auto">
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
        className="cursor-crosshair"
      />
      {tooltip && (
        <div
          className="absolute pointer-events-none rounded bg-card border border-border px-2 py-1 text-xs shadow-lg z-10"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div>
            <span className="text-muted-foreground">From:</span>{" "}
            <span className="font-mono">{tooltip.from.trim() || "\\s"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">To:</span>{" "}
            <span className="font-mono">{tooltip.to.trim() || "\\s"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Weight:</span>{" "}
            <span className="font-bold">{tooltip.value.toFixed(4)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
