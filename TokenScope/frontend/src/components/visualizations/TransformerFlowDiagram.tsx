"use client";

import { motion } from "framer-motion";
import type { FeedForwardStage } from "@/lib/types";

interface TransformerFlowDiagramProps {
  stages: FeedForwardStage[];
  currentStage?: number;
}

const STAGE_COLORS: Record<string, string> = {
  "Input Embedding": "#3B82F6",
  "LayerNorm 1": "#6B7280",
  "Multi-Head Attention": "#8B5CF6",
  "Residual Add 1": "#F97316",
  "LayerNorm 2": "#6B7280",
  "FFN Expand": "#22C55E",
  "GELU Activation": "#EAB308",
  "FFN Contract": "#22C55E",
  "Residual Add 2": "#F97316",
  "LM Head": "#EF4444",
};

export default function TransformerFlowDiagram({
  stages,
  currentStage,
}: TransformerFlowDiagramProps) {
  const boxW = 180;
  const boxH = 50;
  const gap = 20;
  const padX = 40;
  const padY = 20;
  const totalH = stages.length * (boxH + gap) + padY * 2;
  const svgW = boxW + padX * 2 + 60;

  return (
    <svg viewBox={`0 0 ${svgW} ${totalH}`} className="w-full max-w-[280px]">
      {/* Residual connection arcs */}
      {stages.map((_, i) => {
        if (stages[i]?.name.startsWith("Residual")) {
          const startIdx = i === 3 ? 0 : 4;
          const startY = padY + startIdx * (boxH + gap) + boxH / 2;
          const endY = padY + i * (boxH + gap) + boxH / 2;
          const arcX = padX + boxW + 30;
          return (
            <path
              key={`residual-${i}`}
              d={`M ${padX + boxW} ${startY} C ${arcX} ${startY} ${arcX} ${endY} ${padX + boxW} ${endY}`}
              fill="none"
              stroke="#F97316"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              opacity={0.5}
            />
          );
        }
        return null;
      })}

      {stages.map((stage, i) => {
        const x = padX;
        const y = padY + i * (boxH + gap);
        const isActive = currentStage === i;
        const color = STAGE_COLORS[stage.name] || "#3B82F6";

        return (
          <g key={i}>
            {/* Connector arrow */}
            {i > 0 && (
              <line
                x1={x + boxW / 2}
                y1={y - gap}
                x2={x + boxW / 2}
                y2={y}
                className="stroke-border"
                strokeWidth={1.5}
                markerEnd="url(#arrowhead)"
              />
            )}

            {/* Pulsing dot on arrow */}
            {i > 0 && currentStage !== undefined && currentStage >= i && (
              <motion.circle
                cx={x + boxW / 2}
                cy={y - gap / 2}
                r={3}
                fill={color}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}

            {/* Stage box */}
            <motion.rect
              x={x}
              y={y}
              width={boxW}
              height={boxH}
              rx={8}
              fill={isActive ? color + "30" : "var(--viz-box-fill)"}
              stroke={isActive ? color : "var(--viz-box-stroke)"}
              strokeWidth={isActive ? 2 : 1}
              animate={isActive ? { filter: "drop-shadow(0 0 6px " + color + ")" } : {}}
            />

            {/* Stage name */}
            <text
              x={x + boxW / 2}
              y={y + 20}
              textAnchor="middle"
              fill={isActive ? color : "var(--viz-text)"}
              fontSize={11}
              fontWeight={isActive ? "bold" : "normal"}
            >
              {stage.name}
            </text>

            {/* Dimensions */}
            <text
              x={x + boxW / 2}
              y={y + 38}
              textAnchor="middle"
              fill="var(--viz-text-dim)"
              fontSize={9}
              fontFamily="monospace"
            >
              {stage.input_dim} → {stage.output_dim}
            </text>
          </g>
        );
      })}

      {/* Arrow marker */}
      <defs>
        <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
          <polygon points="0 0, 6 2, 0 4" fill="var(--viz-box-stroke)" />
        </marker>
      </defs>
    </svg>
  );
}
