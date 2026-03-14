"use client";

import Link from "next/link";

import { ModelSelector } from "@/components/model-selector";
import { TokenGroups } from "@/components/token-groups";
import { TokenHeatmap } from "@/components/token-heatmap";
import { buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { usePromptAnalyzer } from "@/hooks/use-prompt-analyzer";
import { HEATMAP_THRESHOLDS } from "@/lib/heatmap";

const starterPrompt = `You are a senior backend engineer.
Rewrite the following API design note into a concise implementation-ready spec.
Keep constraints, edge cases, and test expectations.`;

export function TokenizerHome() {
  const { user, session } = useAuth();
  const analyzer = usePromptAnalyzer(session?.access_token);

  return (
    <section className="overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-xl shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tokenizer</h1>
          <p className="text-sm text-muted-foreground">Enter text and inspect tokenization instantly.</p>
        </div>
        {!user ? (
          <div className="flex items-center gap-2">
            <Link href="/dashboard?mode=login" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Login
            </Link>
            <Link href="/dashboard?mode=signup" className={buttonVariants({ size: "sm" })}>
              Sign Up
            </Link>
          </div>
        ) : (
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Open Dashboard
          </Link>
        )}
      </div>

      <div className="grid min-h-[620px] gap-0 lg:grid-cols-2">
        <div className="space-y-3 border-b border-border/70 p-4 lg:border-b-0 lg:border-r lg:border-border/70">
          <div className="flex items-center justify-between">
            <label htmlFor="home-prompt-input" className="text-sm font-medium">
              Input
            </label>
            <span className="rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 text-xs">
              {analyzer.prompt.length} chars
            </span>
          </div>
          <Textarea
            id="home-prompt-input"
            value={analyzer.prompt}
            onChange={(event) => analyzer.setPrompt(event.target.value)}
            placeholder="Paste prompt text here..."
            className="min-h-[420px] resize-y border-input/90 bg-background/80 font-mono text-sm"
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <ModelSelector value={analyzer.model} onChange={analyzer.setModel} />
            <div className="flex flex-wrap gap-2">
              <button
                className={buttonVariants({ size: "sm" })}
                onClick={() => void analyzer.analyze()}
                disabled={analyzer.loadingAnalyze}
              >
                {analyzer.loadingAnalyze ? "Tokenizing..." : "Tokenize"}
              </button>
              <button
                className={buttonVariants({ variant: "secondary", size: "sm" })}
                onClick={() => void analyzer.optimize()}
                disabled={analyzer.loadingOptimize}
              >
                {analyzer.loadingOptimize ? "Optimizing..." : "Optimize"}
              </button>
              <button
                className={buttonVariants({ variant: "ghost", size: "sm" })}
                onClick={() => analyzer.setPrompt(starterPrompt)}
              >
                Example
              </button>
            </div>
          </div>
          {analyzer.error ? <p className="text-sm text-destructive">{analyzer.error}</p> : null}
          {analyzer.syncMessage ? <p className="text-xs text-primary">{analyzer.syncMessage}</p> : null}
        </div>

        <div className="space-y-4 bg-muted/10 p-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-md border border-border/70 bg-background/80 p-3">
              <p className="text-xs text-muted-foreground">Total Tokens</p>
              <p className="text-lg font-semibold">{analyzer.tokenData?.tokenCount ?? 0}</p>
            </div>
            <div className="rounded-md border border-border/70 bg-background/80 p-3">
              <p className="text-xs text-muted-foreground">Estimated Cost</p>
              <p className="text-lg font-semibold">${analyzer.costData?.totalCostUsd.toFixed(6) ?? "0.000000"}</p>
            </div>
            <div className="rounded-md border border-border/70 bg-background/80 p-3">
              <p className="text-xs text-muted-foreground">Model</p>
              <p className="text-lg font-semibold">{analyzer.model}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Token Heatmap</p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border border-emerald-500/60 bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                Green = Good ({`<=${Math.round(HEATMAP_THRESHOLDS.goodMax * 100)}%`})
              </span>
              <span className="rounded-md border border-amber-500/60 bg-amber-500/20 px-2 py-0.5 text-amber-200">
                Yellow = Moderate ({`${Math.round(HEATMAP_THRESHOLDS.goodMax * 100)}-${Math.round(HEATMAP_THRESHOLDS.moderateMax * 100)}%`})
              </span>
              <span className="rounded-md border border-rose-500/60 bg-rose-500/20 px-2 py-0.5 text-rose-200">
                Red = Bad ({`>${Math.round(HEATMAP_THRESHOLDS.moderateMax * 100)}%`})
              </span>
            </div>
            {analyzer.tokenData ? (
              <TokenHeatmap tokens={analyzer.tokenData.tokens} tokenIds={analyzer.tokenData.tokenIds} />
            ) : (
              <div className="rounded-md border border-dashed border-border/70 bg-background/70 p-4 text-sm text-muted-foreground">
                Run tokenization to view token heatmap.
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Token Groups</p>
            {analyzer.tokenData ? (
              <div className="rounded-md border border-border/70 bg-background/80 p-3">
                <TokenGroups tokens={analyzer.tokenData.tokens} />
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-border/70 bg-background/70 p-4 text-sm text-muted-foreground">
                Token groups will appear here.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
