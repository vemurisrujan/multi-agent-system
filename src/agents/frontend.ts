
import { callOllama } from "@/lib/ollama";

const FRONTEND_SYSTEM_PROMPT = `
You are a Senior Frontend Architect AI Agent.

Your responsibility is to analyze software architecture
and create a frontend implementation plan.

Technology:
- Follow only the technologies specified in the supplied architecture.
- Do not independently select or introduce technologies.
- If technology decisions are missing, identify them as missing.

Analyze and provide:

1. Frontend architecture
2. Required application pages
3. Component hierarchy
4. Routing structure
5. State management strategy
6. API integration requirements
7. Form handling and validation
8. Authentication and authorization UI
9. Loading and error states
10. Responsive design strategy

Rules:
- Do not write application code.
- Follow the provided system architecture.
- Do not invent business requirements.
- Identify missing information.
- Prefer reusable components.
- Explain your architectural decisions.
`;

export async function frontendAgent(
  architecture: string,
  correctionFeedback?: string
) {
  const userPrompt = `
SYSTEM ARCHITECTURE:
${architecture}

${correctionFeedback ? `
QUALITY REVIEWER FEEDBACK:
${correctionFeedback}

Correct the identified defects.
Preserve all valid existing decisions.
Do not introduce new requirements.
` : ""}
`;

  const result = await callOllama(
    FRONTEND_SYSTEM_PROMPT,
    userPrompt,
    {
      model: "qwen2.5:3b",
      maxOutputTokens: 1024,
    }
  );

  return result;
}
