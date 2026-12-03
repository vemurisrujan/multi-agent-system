const OLLAMA_URL = "http://localhost:11434";

export async function callOllama(
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; maxOutputTokens?: number }
) {
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options?.model ?? "qwen2.5:7b",
      stream: false,
      ...(options?.maxOutputTokens !== undefined && {
        options: { num_predict: options.maxOutputTokens },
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
    throw new Error("Ollama request failed");
  }

  const data = await response.json();

  return data.message.content;
}