import { SupportedModel } from "@/lib/models";

export interface TokenizeResponse {
  model: SupportedModel;
  tokens: string[];
  tokenIds: number[];
  tokenCount: number;
}

export interface CostEstimateResponse {
  model: SupportedModel;
  promptTokens: number;
  completionTokens: number;
  totalCostUsd: number;
}

export interface OptimizeResponse {
  optimizedPrompt: string;
  tokensBefore: number;
  tokensAfter: number;
  tokenReductionPct: number;
  costSavingsUsd: number;
}

export interface SavePromptRequest {
  promptId?: string;
  promptText: string;
  model: SupportedModel;
  tokenCount: number;
  estimatedCost: number;
  optimization?: {
    originalPrompt: string;
    optimizedPrompt: string;
    tokensBefore: number;
    tokensAfter: number;
    costSaved: number;
  };
}
