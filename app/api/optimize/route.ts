import { NextResponse } from "next/server";

import { estimateCost } from "@/lib/cost";
import { MODEL_PRICING, SupportedModel } from "@/lib/models";
import { optimizePromptWithOpenAI } from "@/lib/openai";
import { tokenizePrompt } from "@/lib/tokenizer";

export const runtime = "nodejs";

interface OptimizeRequest {
  prompt?: string;
  model?: SupportedModel;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as OptimizeRequest;

    if (!body.prompt || typeof body.prompt !== "string") {
      return NextResponse.json({ error: "Missing prompt." }, { status: 400 });
    }

    if (!body.model || !(body.model in MODEL_PRICING)) {
      return NextResponse.json({ error: "Unsupported model." }, { status: 400 });
    }

    const originalTokens = tokenizePrompt(body.prompt, body.model).tokenCount;

    const optimizedPrompt = await optimizePromptWithOpenAI(body.prompt);
    if (!optimizedPrompt) {
      return NextResponse.json({ error: "Optimization model returned empty output." }, { status: 502 });
    }

    const optimizedTokens = tokenizePrompt(optimizedPrompt, body.model).tokenCount;

    const beforeCost = estimateCost(body.model, originalTokens);
    const afterCost = estimateCost(body.model, optimizedTokens);
    const costSavingsUsd = Number((beforeCost.totalCostUsd - afterCost.totalCostUsd).toFixed(6));

    const reduction =
      originalTokens === 0 ? 0 : Number((((originalTokens - optimizedTokens) / originalTokens) * 100).toFixed(2));

    return NextResponse.json({
      optimizedPrompt,
      tokensBefore: originalTokens,
      tokensAfter: optimizedTokens,
      tokenReductionPct: reduction,
      costSavingsUsd
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Optimization failed."
      },
      { status: 500 }
    );
  }
}
