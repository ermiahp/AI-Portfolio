"use client";

import { useState } from "react";
import type { LogprobToken } from "@/lib/types";

interface EntropyGraphProps {
  tokens: LogprobToken[];
}

export default function EntropyGraph({ tokens }: EntropyGraphProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (tokens.length === 0) return null;

  const maxEntropy = Math.max(...tokens.map((t) => t.entropy), 1);
  const width = 600;
  const height = 200;
  const padX = 40;
  const padY = 30;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const points = tokens.map((t, i) => ({
    x: padX + (i / Math.max(tokens.length - 1, 1)) * plotW,
    y: padY + plotH - (t.entropy / maxEntropy) * plotH,
    token: t.token,
    entropy: t.entropy,
  }));

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="xMidYMid meet">
        {/* Y axis */}
        <line x1={padX} y1={padY} x2={padX} y2={padY + plotH} stroke="var(--viz-axis)" strokeWidth={1} />
        {/* X axis */}
        <line x1={padX} y1={padY + plotH} x2={padX + plotW} y2={padY + plotH} stroke="var(--viz-axis)" strokeWidth={1} />

        {/* Y labels */}
        <text x={padX - 5} y={padY + 4} textAnchor="end" fill="var(--viz-text-dim)" fontSize={9}>
          {maxEntropy.toFixed(1)}
        </text>
        <text x={padX - 5} y={padY + plotH + 4} textAnchor="end" fill="var(--viz-text-dim)" fontSize={9}>
          0
        </text>
        <text x={padX - 5} y={padY + plotH / 2 + 4} textAnchor="end" fill="var(--viz-text-dim)" fontSize={9}>
          {(maxEntropy / 2).toFixed(1)}
        </text>

        {/* Grid lines */}
        <line x1={padX} y1={padY + plotH / 2} x2={padX + plotW} y2={padY + plotH / 2} stroke="var(--viz-grid)" strokeWidth={0.5} strokeDasharray="4" />

        {/* Area fill */}
        <polygon
          points={`${padX},${padY + plotH} ${polyline} ${padX + plotW},${padY + plotH}`}
          fill="url(#entropy-gradient)"
          opacity={0.2}
        />
        <defs>
          <linearGradient id="entropy-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Line */}
        <polyline
          points={polyline}
          fill="none"
          stroke="#3B82F6"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={hoveredIndex === i ? 5 : 3}
            fill={hoveredIndex === i ? "#8B5CF6" : "#3B82F6"}
            stroke="var(--viz-bg)"
            strokeWidth={1}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="cursor-pointer"
          />
        ))}

        {/* Token labels */}
        {points.map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={padY + plotH + 15}
            textAnchor="middle"
            fill="var(--viz-text-dim)"
            fontSize={Math.min(8, plotW / tokens.length - 1)}
            transform={`rotate(45, ${p.x}, ${padY + plotH + 15})`}
          >
            {p.token.trim().slice(0, 6) || "\u00B7"}
          </text>
        ))}
      </svg>

      {hoveredIndex !== null && points[hoveredIndex] && (
        <div className="absolute top-2 right-2 rounded bg-card border border-border px-3 py-2 text-xs shadow-lg">
          <div className="font-mono">{points[hoveredIndex].token.trim() || "\\s"}</div>
          <div className="text-muted-foreground">
            Entropy: <span className="font-bold text-foreground">{points[hoveredIndex].entropy.toFixed(3)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
