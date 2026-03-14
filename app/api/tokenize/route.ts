import { NextResponse } from "next/server";

import { MODEL_PRICING, SupportedModel } from "@/lib/models";
import { tokenizePrompt } from "@/lib/tokenizer";

export const runtime = "nodejs";

interface TokenizeRequest {
  prompt?: string;
  model?: SupportedModel;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TokenizeRequest;

    if (!body.prompt || typeof body.prompt !== "string") {
      return NextResponse.json({ error: "Missing prompt." }, { status: 400 });
    }

    if (!body.model || !(body.model in MODEL_PRICING)) {
      return NextResponse.json({ error: "Unsupported model." }, { status: 400 });
    }

    const tokenized = tokenizePrompt(body.prompt, body.model);

    return NextResponse.json({
      model: body.model,
      ...tokenized
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Tokenization failed."
      },
      { status: 500 }
    );
  }
}
