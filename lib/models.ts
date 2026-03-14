export type SupportedModel = "gpt-4o" | "gpt-4" | "claude-3.7-sonnet" | "gemini-2.0-flash";

export interface ModelPricing {
  label: string;
  inputPer1M: number;
  outputPer1M: number;
  fallbackCompletionRatio: number;
}

export const MODEL_PRICING: Record<SupportedModel, ModelPricing> = {
  "gpt-4o": {
    label: "GPT-4o",
    inputPer1M: 5,
    outputPer1M: 15,
    fallbackCompletionRatio: 0.4
  },
  "gpt-4": {
    label: "GPT-4",
    inputPer1M: 30,
    outputPer1M: 60,
    fallbackCompletionRatio: 0.35
  },
  "claude-3.7-sonnet": {
    label: "Claude",
    inputPer1M: 3,
    outputPer1M: 15,
    fallbackCompletionRatio: 0.45
  },
  "gemini-2.0-flash": {
    label: "Gemini",
    inputPer1M: 0.35,
    outputPer1M: 1.05,
    fallbackCompletionRatio: 0.5
  }
};

export const DEFAULT_MODEL: SupportedModel = "gpt-4o";
