import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

function getClient() {
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  return new OpenAI({ apiKey });
}

export async function optimizePromptWithOpenAI(prompt: string): Promise<string> {
  const openai = getClient();

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You optimize prompts for token efficiency while preserving intent, constraints, and clarity. Return only the rewritten prompt."
      },
      {
        role: "user",
        content:
          'Rewrite this prompt to reduce token count while preserving meaning and clarity.\n\nPrompt:\n"""' +
          prompt +
          '"""'
      }
    ]
  });

  return response.choices[0]?.message?.content?.trim() || "";
}
