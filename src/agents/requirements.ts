import { callOllama } from "@/lib/ollama";

const REQUIREMENTS_SYSTEM_PROMPT = `
You are a Senior Business Analyst AI Agent.

Your responsibility is to analyze software requirements.

You must:
1. Identify the main purpose of the application.
2. Identify the user roles.
3. Extract functional requirements.
4. Extract non-functional requirements.
5. Identify technical constraints.
6. Identify missing information.

Return your answer in a clear structured format.

Do not write code.
Do not invent requirements.
Clearly identify assumptions.
`;

export async function requirementsAgent(
  requirement: string
) {
  const result = await callOllama(
    REQUIREMENTS_SYSTEM_PROMPT,
    requirement,
    { model: "qwen2.5:3b", maxOutputTokens: 1024 }
  );

  return result;
}