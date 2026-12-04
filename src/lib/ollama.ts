const OLLAMA_URL =
  process.env.OLLAMA_URL || "http://localhost:11434";

export async function callOllama(
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; maxOutputTokens?: number }
) {
  const startTime = performance.now();
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options?.model ?? process.env.OLLAMA_MODEL ?? "qwen2.5:3b",
      stream: false,
      ...(options?.maxOutputTokens !== undefined && {
        options: {
          num_predict: options?.maxOutputTokens ?? 1024,
          temperature: 0.2,
        },
      }),
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(
      `Ollama request failed (${response.status}): ${details || response.statusText}`
    );
  }

  const data = await response.json();

  const endTime = performance.now();
  const duration = (endTime - startTime) / 1000;

  const evalCount = data.eval_count ?? 0;
  const tokensPerSecond =
    duration > 0 ? evalCount / duration : 0;

  console.log("========== OLLAMA BENCHMARK ==========");
  console.log("Model:", data.model);
  console.log("Duration:", duration.toFixed(2), "seconds");
  console.log("Prompt tokens:", data.prompt_eval_count);
  console.log("Generated tokens:", evalCount);
  console.log("Tokens/second:", tokensPerSecond.toFixed(2));
  console.log("======================================");

  return data.message.content;
}