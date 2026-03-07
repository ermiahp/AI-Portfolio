"use client";

import { HelpCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";

interface WhatAmILookingAtProps {
  title: string;
  children: React.ReactNode;
}

export default function WhatAmILookingAt({ title, children }: WhatAmILookingAtProps) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <HelpCircle className="h-4 w-4" />
        <span>{title}</span>
        <span className="text-xs">({open ? "collapse" : "expand"})</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-3 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground leading-relaxed space-y-2">
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
