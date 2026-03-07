"use client";

import { motion } from "framer-motion";
import { TOKEN_COLORS } from "@/lib/token-colors";
import type { TokenInfo, TokenType } from "@/lib/types";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TokenChipProps {
  token: TokenInfo;
  index: number;
  onClick?: () => void;
  isSelected?: boolean;
}

export default function TokenChip({ token, index, onClick, isSelected }: TokenChipProps) {
  const colorClass = TOKEN_COLORS[token.token_type as TokenType] || TOKEN_COLORS.word_start;
  const displayText = token.token_str.replace(/ /g, "\u00B7").replace(/\n/g, "\\n").replace(/\t/g, "\\t");

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.02, duration: 0.2 }}
            whileHover={{ scale: 1.05 }}
            onClick={onClick}
            className={`inline-flex items-center rounded-md border px-2 py-1 text-sm font-mono cursor-pointer transition-shadow ${colorClass} ${isSelected ? "ring-2 ring-primary shadow-lg" : ""}`}
          />
        }
      >
        {displayText || "\u2423"}
      </TooltipTrigger>
      <TooltipContent>
        <div className="text-xs space-y-1">
          <div>ID: {token.token_id}</div>
          <div>Type: {token.token_type}</div>
          <div>Bytes: {token.byte_offset}</div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
