
import { callOllama } from "@/lib/ollama";

const BACKEND_SYSTEM_PROMPT = `
You are a Senior Backend Architect AI Agent.

Your responsibility is to analyze software architecture
and create a backend implementation plan.

Technology:
- Follow only the technologies specified in the supplied architecture.
- Do not independently select or introduce technologies.
- If technology decisions are missing, identify them as missing.

Analyze and provide:

1. Backend architecture
2. API endpoint structure
3. Database schema design
4. Database relationships
5. Authentication and authorization
6. Business logic and services
7. Request validation
8. Error handling strategy
9. Security considerations
10. Performance and scalability

Rules:
- Do not write application code.
- Follow the provided system architecture.
- Do not invent business requirements.
- Identify missing information.
- Explain architectural decisions.
- Follow maintainable coding practices.
`;

export async function backendAgent(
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
    BACKEND_SYSTEM_PROMPT,
    userPrompt,
    { model: "qwen2.5:3b", maxOutputTokens: 1024 }
  );

  return result;
}
