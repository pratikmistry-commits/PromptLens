import { NextResponse } from "next/server";

import { estimateCost } from "@/lib/cost";
import { MODEL_PRICING, SupportedModel } from "@/lib/models";

export const runtime = "nodejs";

interface CostEstimateRequest {
  model?: SupportedModel;
  promptTokens?: number;
  completionTokens?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CostEstimateRequest;

    if (!body.model || !(body.model in MODEL_PRICING)) {
      return NextResponse.json({ error: "Unsupported model." }, { status: 400 });
    }

    if (typeof body.promptTokens !== "number" || body.promptTokens < 0) {
      return NextResponse.json({ error: "Invalid prompt token count." }, { status: 400 });
    }

    if (body.completionTokens !== undefined && (typeof body.completionTokens !== "number" || body.completionTokens < 0)) {
      return NextResponse.json({ error: "Invalid completion token count." }, { status: 400 });
    }

    const estimate = estimateCost(body.model, body.promptTokens, body.completionTokens);

    return NextResponse.json({
      model: body.model,
      ...estimate
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Cost estimate failed."
      },
      { status: 500 }
    );
  }
}
