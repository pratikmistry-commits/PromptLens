"use client";

import { useEffect, useMemo, useState } from "react";
import { diffWords } from "diff";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface PromptDiffToolProps {
  leftPrompt: string;
  rightPrompt?: string;
  tokenDifference?: number;
  costDifferenceUsd?: number;
}

export function PromptDiffTool({
  leftPrompt,
  rightPrompt = "",
  tokenDifference,
  costDifferenceUsd
}: PromptDiffToolProps) {
  const [comparePrompt, setComparePrompt] = useState(rightPrompt);

  useEffect(() => {
    setComparePrompt(rightPrompt);
  }, [rightPrompt]);

  const diff = useMemo(() => diffWords(leftPrompt || "", comparePrompt || ""), [comparePrompt, leftPrompt]);

  return (
    <Card className="border-border/70">
      <CardHeader>
        <CardTitle className="text-base">Prompt Diff Tool</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(tokenDifference !== undefined || costDifferenceUsd !== undefined) && (
          <div className="grid gap-2 rounded-md border border-border/70 bg-muted/20 p-3 text-sm md:grid-cols-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Token difference</span>
              <span className="font-medium">{tokenDifference ?? "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cost difference</span>
              <span className="font-medium">${costDifferenceUsd?.toFixed(6) ?? "-"}</span>
            </div>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <p className="text-sm font-medium">Original prompt</p>
            <Textarea value={leftPrompt} readOnly className="min-h-[110px] bg-muted/30" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Compare prompt</p>
            <Textarea
              value={comparePrompt}
              onChange={(event) => setComparePrompt(event.target.value)}
              placeholder="Paste optimized or alternate prompt..."
              className="min-h-[110px]"
            />
          </div>
        </div>

        <div className="rounded-md border border-border/80 bg-background p-3 text-sm leading-relaxed">
          {diff.map((part, index) => {
            const className = part.added
              ? "bg-emerald-200/70 text-emerald-950"
              : part.removed
                ? "bg-rose-200/70 text-rose-950 line-through"
                : "";

            return (
              <span key={index} className={className}>
                {part.value}
              </span>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
