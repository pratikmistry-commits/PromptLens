"use client";

import { Sparkles } from "lucide-react";

import { CostEstimateCard } from "@/components/cost-estimate-card";
import { ModelSelector } from "@/components/model-selector";
import { PromptDiffTool } from "@/components/prompt-diff-tool";
import { TokenHeatmap } from "@/components/token-heatmap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { usePromptAnalyzer } from "@/hooks/use-prompt-analyzer";

const starterPrompt = `You are a TypeScript mentor. Review the following function for performance and readability:

function dedupe(list: string[]) {
  return [...new Set(list.filter(Boolean).map((item) => item.trim()))];
}

Return:
1. Potential issues
2. A cleaner implementation
3. Why your version is better`;

interface AnalyzerWorkspaceProps {
  showDiff?: boolean;
}

export function AnalyzerWorkspace({ showDiff = true }: AnalyzerWorkspaceProps) {
  const { user, session } = useAuth();
  const analyzer = usePromptAnalyzer(session?.access_token);

  const tokenDifference = analyzer.optimization
    ? analyzer.optimization.tokensBefore - analyzer.optimization.tokensAfter
    : undefined;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="h-fit border-border/80 bg-card/95 shadow-xl shadow-black/20">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span>Enter text to tokenize</span>
              <span className="rounded-md border border-border/70 bg-muted/70 px-2 py-1 text-xs font-medium text-secondary-foreground">
                {analyzer.prompt.length} chars
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="prompt-input" className="text-sm font-medium">
                Prompt
              </label>
              <Textarea
                id="prompt-input"
                value={analyzer.prompt}
                onChange={(event) => analyzer.setPrompt(event.target.value)}
                placeholder="Paste your prompt here..."
                className="min-h-[300px] border-input/90 bg-background/80"
              />
              <p className="text-xs text-muted-foreground">
                Paste any prompt to inspect token usage and run optimization.
              </p>
            </div>

            <ModelSelector value={analyzer.model} onChange={analyzer.setModel} />

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void analyzer.analyze()} disabled={analyzer.loadingAnalyze} className="font-semibold">
                {analyzer.loadingAnalyze ? "Analyzing..." : "Analyze Prompt"}
              </Button>
              <Button variant="secondary" onClick={() => void analyzer.optimize()} disabled={analyzer.loadingOptimize}>
                {analyzer.loadingOptimize ? "Optimizing..." : "Optimize Prompt"}
              </Button>
              <Button
                variant="outline"
                onClick={() => void analyzer.savePrompt()}
                disabled={!user || analyzer.saving || !analyzer.tokenData}
              >
                {user ? (analyzer.saving ? "Syncing..." : "Sync to Dashboard") : "Login to Sync"}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  analyzer.setPrompt(starterPrompt);
                }}
              >
                Load Example
              </Button>
            </div>

            {analyzer.error ? <p className="text-sm text-destructive">{analyzer.error}</p> : null}
            {analyzer.syncMessage ? <p className="text-xs text-primary">{analyzer.syncMessage}</p> : null}
            {!user ? (
              <p className="text-xs text-muted-foreground">Analysis works without login. Cloud sync requires auth.</p>
            ) : (
              <p className="text-xs text-muted-foreground">Logged in analyses and optimizations are synced to Supabase.</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-border/80 bg-card/95 shadow-xl shadow-black/20">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span>Visualization</span>
                <span className="rounded-md border border-border/70 bg-muted/50 px-2 py-1 text-xs">
                  {analyzer.tokenData?.tokenCount ?? 0} tokens
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analyzer.tokenData ? (
                <TokenHeatmap tokens={analyzer.tokenData.tokens} tokenIds={analyzer.tokenData.tokenIds} />
              ) : (
                <p className="text-sm text-muted-foreground">Run analysis to view the heatmap.</p>
              )}
            </CardContent>
          </Card>

          {analyzer.costData ? <CostEstimateCard estimate={analyzer.costData} /> : null}

          {analyzer.optimization ? (
            <Card className="border-border/80 bg-card/95 shadow-xl shadow-black/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-accent-foreground" />
                  Optimized Prompt Suggestion
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea value={analyzer.optimization.optimizedPrompt} readOnly className="min-h-[160px] bg-muted/20" />
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <div className="rounded-md border border-border/70 p-2">
                    Token reduction: <strong>{analyzer.optimization.tokenReductionPct}%</strong>
                  </div>
                  <div className="rounded-md border border-border/70 p-2">
                    Estimated savings: <strong>${analyzer.optimization.costSavingsUsd.toFixed(6)}</strong>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      {showDiff ? (
        <PromptDiffTool
          leftPrompt={analyzer.prompt}
          rightPrompt={analyzer.optimization?.optimizedPrompt}
          tokenDifference={tokenDifference}
          costDifferenceUsd={analyzer.optimization?.costSavingsUsd}
        />
      ) : null}
    </div>
  );
}
