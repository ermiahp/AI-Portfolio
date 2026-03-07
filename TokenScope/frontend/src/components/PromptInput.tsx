"use client";

import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Send, Loader2 } from "lucide-react";

const EXAMPLE_PROMPTS = [
  "The cat sat on the mat",
  "Once upon a time",
  "Explain quantum computing in one sentence",
  "To be or not to be, that is the question",
  "Machine learning transforms data into insights",
];

interface PromptInputProps {
  onSubmit: (text: string) => void;
  isLoading?: boolean;
  compact?: boolean;
  placeholder?: string;
  storageKey?: string;
}

export default function PromptInput({
  onSubmit,
  isLoading = false,
  compact = false,
  placeholder = "Type a prompt to visualize...",
  storageKey = "tokenscope-prompt",
}: PromptInputProps) {
  const [text, setText] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setText(saved);
  }, [storageKey]);

  const handleSubmit = () => {
    if (!text.trim() || isLoading) return;
    localStorage.setItem(storageKey, text);
    onSubmit(text.trim());
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className={compact ? "min-h-[60px] resize-none" : "min-h-[100px] resize-none"}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
          }}
        />
        <Button
          onClick={handleSubmit}
          disabled={!text.trim() || isLoading}
          size="icon"
          className="h-auto min-h-[60px] w-12 shrink-0"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((prompt) => (
          <Badge
            key={prompt}
            variant="outline"
            className="cursor-pointer hover:bg-secondary transition-colors"
            onClick={() => {
              setText(prompt);
              localStorage.setItem(storageKey, prompt);
              onSubmit(prompt);
            }}
          >
            {prompt}
          </Badge>
        ))}
      </div>
    </div>
  );
}
