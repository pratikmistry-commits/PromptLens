import { MODEL_PRICING, SupportedModel } from "@/lib/models";

export interface CostEstimate {
  promptTokens: number;
  completionTokens: number;
  totalCostUsd: number;
}

export function estimateCost(
  model: SupportedModel,
  promptTokens: number,
  completionTokens?: number
): CostEstimate {
  const pricing = MODEL_PRICING[model];
  const completion = completionTokens ?? Math.ceil(promptTokens * pricing.fallbackCompletionRatio);

  const inputCost = (promptTokens / 1_000_000) * pricing.inputPer1M;
  const outputCost = (completion / 1_000_000) * pricing.outputPer1M;

  return {
    promptTokens,
    completionTokens: completion,
    totalCostUsd: Number((inputCost + outputCost).toFixed(6))
  };
}
