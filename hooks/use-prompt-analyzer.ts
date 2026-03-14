"use client";

import { useCallback, useMemo, useState } from "react";

import { DEFAULT_MODEL, SupportedModel } from "@/lib/models";
import type { CostEstimateResponse, OptimizeResponse, SavePromptRequest, TokenizeResponse } from "@/lib/types";

interface AnalyzerState {
  prompt: string;
  model: SupportedModel;
  tokenData: TokenizeResponse | null;
  costData: CostEstimateResponse | null;
  optimization: OptimizeResponse | null;
  loadingAnalyze: boolean;
  loadingOptimize: boolean;
  saving: boolean;
  syncedPromptId: string | null;
  syncMessage: string | null;
  error: string | null;
}

export function usePromptAnalyzer(accessToken?: string) {
  const [state, setState] = useState<AnalyzerState>({
    prompt: "",
    model: DEFAULT_MODEL,
    tokenData: null,
    costData: null,
    optimization: null,
    loadingAnalyze: false,
    loadingOptimize: false,
    saving: false,
    syncedPromptId: null,
    syncMessage: null,
    error: null
  });

  const setPrompt = useCallback((prompt: string) => {
    setState((prev) => ({ ...prev, prompt, syncedPromptId: null, syncMessage: null }));
  }, []);

  const setModel = useCallback((model: SupportedModel) => {
    setState((prev) => ({ ...prev, model, syncedPromptId: null, syncMessage: null }));
  }, []);

  const persistPrompt = useCallback(
    async (payload: SavePromptRequest) => {
      if (!accessToken) {
        return null;
      }

      setState((prev) => ({ ...prev, saving: true, syncMessage: null }));
      try {
        const response = await fetch("/api/save-prompt", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errorPayload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(errorPayload?.error || "Cloud sync failed.");
        }

        const data = (await response.json()) as { promptId?: string };
        const promptId = data.promptId ?? payload.promptId ?? null;

        setState((prev) => ({
          ...prev,
          saving: false,
          syncedPromptId: promptId,
          syncMessage: "Synced to dashboard history.",
          error: null
        }));

        return promptId;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Cloud sync failed.";
        setState((prev) => ({
          ...prev,
          saving: false,
          syncMessage: null,
          error: prev.error ?? message
        }));
        return null;
      }
    },
    [accessToken]
  );

  const analyze = useCallback(async () => {
    const promptText = state.prompt.trim();
    const model = state.model;

    if (!promptText) {
      setState((prev) => ({ ...prev, error: "Prompt cannot be empty." }));
      return;
    }

    setState((prev) => ({ ...prev, loadingAnalyze: true, error: null, syncMessage: null }));

    try {
      const tokenizeResp = await fetch("/api/tokenize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, model })
      });

      if (!tokenizeResp.ok) {
        throw new Error("Tokenization failed.");
      }

      const tokenData = (await tokenizeResp.json()) as TokenizeResponse;

      const costResp = await fetch("/api/cost-estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, promptTokens: tokenData.tokenCount })
      });

      if (!costResp.ok) {
        throw new Error("Cost estimate failed.");
      }

      const costData = (await costResp.json()) as CostEstimateResponse;

      setState((prev) => ({
        ...prev,
        prompt: promptText,
        tokenData,
        costData,
        optimization: null,
        error: null
      }));

      if (accessToken) {
        await persistPrompt({
          promptId: state.syncedPromptId ?? undefined,
          promptText,
          model,
          tokenCount: tokenData.tokenCount,
          estimatedCost: costData.totalCostUsd
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Analysis failed.";
      setState((prev) => ({ ...prev, error: message }));
    } finally {
      setState((prev) => ({ ...prev, loadingAnalyze: false }));
    }
  }, [accessToken, persistPrompt, state.model, state.prompt, state.syncedPromptId]);

  const optimize = useCallback(async () => {
    const promptText = state.prompt.trim();
    const model = state.model;

    if (!promptText) {
      setState((prev) => ({ ...prev, error: "Prompt cannot be empty." }));
      return;
    }

    setState((prev) => ({ ...prev, loadingOptimize: true, error: null, syncMessage: null }));

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, model })
      });

      if (!response.ok) {
        throw new Error("Prompt optimization failed.");
      }

      const optimization = (await response.json()) as OptimizeResponse;

      let tokenCount = state.tokenData?.tokenCount ?? optimization.tokensBefore;
      let estimatedCost = state.costData?.totalCostUsd ?? 0;

      if (!state.costData) {
        const costResp = await fetch("/api/cost-estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model, promptTokens: tokenCount })
        });

        if (costResp.ok) {
          const fallbackCost = (await costResp.json()) as CostEstimateResponse;
          estimatedCost = fallbackCost.totalCostUsd;
          tokenCount = fallbackCost.promptTokens;
          setState((prev) => ({ ...prev, costData: fallbackCost }));
        }
      }

      setState((prev) => ({
        ...prev,
        prompt: promptText,
        tokenData:
          prev.tokenData ?? {
            model,
            tokenIds: [],
            tokens: [],
            tokenCount: optimization.tokensBefore
          },
        optimization,
        error: null
      }));

      if (accessToken) {
        await persistPrompt({
          promptId: state.syncedPromptId ?? undefined,
          promptText,
          model,
          tokenCount,
          estimatedCost,
          optimization: {
            originalPrompt: promptText,
            optimizedPrompt: optimization.optimizedPrompt,
            tokensBefore: optimization.tokensBefore,
            tokensAfter: optimization.tokensAfter,
            costSaved: optimization.costSavingsUsd
          }
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Optimization failed.";
      setState((prev) => ({ ...prev, error: message }));
    } finally {
      setState((prev) => ({ ...prev, loadingOptimize: false }));
    }
  }, [accessToken, persistPrompt, state.costData, state.model, state.prompt, state.syncedPromptId, state.tokenData]);

  const savePrompt = useCallback(async () => {
    if (!accessToken) {
      setState((prev) => ({ ...prev, error: "Log in to sync prompt history." }));
      return;
    }

    if (!state.tokenData || !state.costData) {
      setState((prev) => ({ ...prev, error: "Run analysis before syncing." }));
      return;
    }

    await persistPrompt({
      promptId: state.syncedPromptId ?? undefined,
      promptText: state.prompt,
      model: state.model,
      tokenCount: state.tokenData.tokenCount,
      estimatedCost: state.costData.totalCostUsd,
      optimization: state.optimization
        ? {
            originalPrompt: state.prompt,
            optimizedPrompt: state.optimization.optimizedPrompt,
            tokensBefore: state.optimization.tokensBefore,
            tokensAfter: state.optimization.tokensAfter,
            costSaved: state.optimization.costSavingsUsd
          }
        : undefined
    });
  }, [accessToken, persistPrompt, state.costData, state.model, state.optimization, state.prompt, state.syncedPromptId, state.tokenData]);

  return useMemo(
    () => ({
      ...state,
      setPrompt,
      setModel,
      analyze,
      optimize,
      savePrompt
    }),
    [analyze, optimize, savePrompt, setModel, setPrompt, state]
  );
}
