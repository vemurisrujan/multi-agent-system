
import { callOllama } from "@/lib/ollama";

export type AgentName =
  | "requirements"
  | "systemDesign"
  | "frontend"
  | "backend"
  | "testing";

const PLANNER_PROMPT = `
You are an AI Agent Planner.

Your job is to select specialized agents
based on the user's software development request.

Available agents:

1. requirements
   Analyzes business requirements.

2. systemDesign
   Designs application architecture.

3. frontend
   Plans frontend implementation.

4. backend
   Plans backend implementation.

5. testing
   Creates QA and testing plans.

Rules:

- Select only agents needed for the request.
- For complete application development, select all agents.
- For frontend-only planning, select requirements,
  systemDesign, frontend.
- For backend-only planning, select requirements,
  systemDesign, backend.
- For architecture planning, select requirements
  and systemDesign.
- For testing requests, include requirements,
  systemDesign, frontend, backend, testing.
- Never invent agent names.

Return ONLY valid JSON.

Example:
{
  "agents": [
    "requirements",
    "systemDesign",
    "frontend"
  ]
}
`;

export async function planAgents(
  requirement: string
): Promise<AgentName[]> {

  const response = await callOllama(
    PLANNER_PROMPT,
    requirement
  );

  try {
    const match = response.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("Invalid planner response");
    }

    const parsed = JSON.parse(match[0]);

    const allowedAgents: AgentName[] = [
      "requirements",
      "systemDesign",
      "frontend",
      "backend",
      "testing",
    ];

    const selected = parsed.agents.filter(
      (agent: string) => allowedAgents.includes(
        agent as AgentName
      )
    ) as AgentName[];

    if (selected.length === 0) {
      throw new Error("No valid agents selected");
    }

    // Enforce dependencies
    const result = new Set(selected);

    if (
      result.has("systemDesign") ||
      result.has("frontend") ||
      result.has("backend") ||
      result.has("testing")
    ) {
      result.add("requirements");
    }

    if (
      result.has("frontend") ||
      result.has("backend") ||
      result.has("testing")
    ) {
      result.add("systemDesign");
    }

    if (result.has("testing")) {
      result.add("frontend");
      result.add("backend");
    }

    return allowedAgents.filter(
      (agent) => result.has(agent)
    );

  } catch (error) {
    console.error("Planner Error:", error);

    // Safe fallback
    return [
      "requirements",
      "systemDesign",
      "frontend",
      "backend",
      "testing",
    ];
  }
}
