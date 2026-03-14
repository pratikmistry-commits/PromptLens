import { NextResponse } from "next/server";

import { MODEL_PRICING } from "@/lib/models";
import { createSupabaseServerAnonClient } from "@/lib/supabase-anon";
import type { SavePromptRequest } from "@/lib/types";

export const runtime = "nodejs";

function getBearerToken(request: Request) {
  const header = request.headers.get("authorization");
  if (!header || !header.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  return header.slice(7).trim();
}

export async function POST(request: Request) {
  try {
    const token = getBearerToken(request);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as SavePromptRequest;

    if (!body.promptText || typeof body.promptText !== "string") {
      return NextResponse.json({ error: "Missing prompt text." }, { status: 400 });
    }

    if (!body.model || !(body.model in MODEL_PRICING)) {
      return NextResponse.json({ error: "Unsupported model." }, { status: 400 });
    }

    if (typeof body.tokenCount !== "number" || body.tokenCount < 0) {
      return NextResponse.json({ error: "Invalid token count." }, { status: 400 });
    }

    const authSupabase = createSupabaseServerAnonClient();
    const {
      data: { user },
      error: userError
    } = await authSupabase.auth.getUser(token);

    if (userError || !user) {
      return NextResponse.json({ error: "Invalid auth token." }, { status: 401 });
    }

    const supabase = createSupabaseServerAnonClient(token);

    let promptId = body.promptId;
    if (promptId) {
      const { data: updatedPrompt, error: promptUpdateError } = await supabase
        .from("prompts")
        .update({
          prompt_text: body.promptText,
          token_count: body.tokenCount,
          model: body.model,
          estimated_cost: body.estimatedCost
        })
        .eq("id", promptId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (promptUpdateError) {
        return NextResponse.json({ error: `prompts update failed: ${promptUpdateError.message}` }, { status: 500 });
      }

      if (!updatedPrompt) {
        promptId = undefined;
      }
    }

    if (!promptId) {
      const { data: promptRow, error: promptError } = await supabase
        .from("prompts")
        .insert({
          user_id: user.id,
          prompt_text: body.promptText,
          token_count: body.tokenCount,
          model: body.model,
          estimated_cost: body.estimatedCost
        })
        .select("id")
        .single();

      if (promptError || !promptRow) {
        return NextResponse.json({ error: `prompts insert failed: ${promptError?.message ?? "unknown error"}` }, { status: 500 });
      }

      promptId = promptRow.id;
    }

    if (body.optimization) {
      const { data: existingOptimization } = await supabase
        .from("optimizations")
        .select("id")
        .eq("prompt_id", promptId)
        .maybeSingle();

      const optimizationPayload = {
        prompt_id: promptId,
        original_prompt: body.optimization.originalPrompt,
        optimized_prompt: body.optimization.optimizedPrompt,
        tokens_before: body.optimization.tokensBefore,
        tokens_after: body.optimization.tokensAfter,
        cost_saved: body.optimization.costSaved
      };

      const { error: optimizationError } = existingOptimization
        ? await supabase.from("optimizations").update(optimizationPayload).eq("id", existingOptimization.id)
        : await supabase.from("optimizations").insert(optimizationPayload);

      if (optimizationError) {
        return NextResponse.json(
          { error: `optimizations write failed: ${optimizationError.message || "unknown error"}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true, promptId });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to save prompt."
      },
      { status: 500 }
    );
  }
}

