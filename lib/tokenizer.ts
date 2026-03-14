import { encodingForModel, getEncoding, TiktokenModel } from "js-tiktoken";

function getEncoder(model: string) {
  try {
    return encodingForModel(model as TiktokenModel);
  } catch {
    return getEncoding("cl100k_base");
  }
}

export interface TokenizedResult {
  tokenIds: number[];
  tokens: string[];
  tokenCount: number;
}

export function tokenizePrompt(prompt: string, model: string): TokenizedResult {
  const encoder = getEncoder(model);
  const tokenIds = encoder.encode(prompt);
  const tokens = tokenIds.map((id) => {
    try {
      return encoder.decode([id]);
    } catch {
      return "?";
    }
  });

  return {
    tokenIds,
    tokens,
    tokenCount: tokenIds.length
  };
}

