"use client";

import { motion } from "framer-motion";
import { probabilityColor } from "@/lib/token-colors";
import type { LogprobAlternative } from "@/lib/types";

interface ProbabilityBarProps {
  alternatives: LogprobAlternative[];
}

export default function ProbabilityBar({ alternatives }: ProbabilityBarProps) {
  const sorted = [...alternatives].sort((a, b) => b.probability - a.probability);

  return (
    <div className="space-y-1">
      {sorted.map((alt, i) => (
        <motion.div
          key={alt.token}
          layout
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.02 }}
          className="flex items-center gap-2 text-xs"
        >
          <span className="font-mono w-24 truncate text-right text-muted-foreground">
            {alt.token.replace(/ /g, "\u00B7") || "\u2423"}
          </span>
          <div className="flex-1 h-5 bg-secondary rounded overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${alt.probability * 100}%` }}
              transition={{ duration: 0.3, delay: i * 0.02 }}
              className="h-full rounded"
              style={{ backgroundColor: probabilityColor(alt.probability) }}
            />
          </div>
          <span className="w-14 text-right font-mono text-muted-foreground">
            {(alt.probability * 100).toFixed(1)}%
          </span>
        </motion.div>
      ))}
    </div>
  );
}
