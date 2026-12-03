
import { requirementsAgent } from "./requirements";
import { systemDesignAgent } from "./system-design";
import { frontendAgent } from "./frontend";
import { backendAgent } from "./backend";
import { testingAgent } from "./testing";
import { planAgents } from "./planner";


export async function supervisorAgent(
  userRequirement: string
) {
  // Step 1: Select agents
  const selectedAgents = await planAgents(
    userRequirement
  );

  // Step 2: Shared workflow state
  const state: Record<string, string> = {};

  // Step 3: Requirements
  if (selectedAgents.includes("requirements")) {
    state.requirements = await requirementsAgent(
      userRequirement
    );
  }

  // Step 4: System Design
  if (selectedAgents.includes("systemDesign")) {
    state.architecture = await systemDesignAgent(
      state.requirements
    );
  }

  // Step 5: Run Frontend and Backend in parallel
  const frontendTask = selectedAgents.includes("frontend")
    ? frontendAgent(state.architecture)
    : Promise.resolve(null);

  const backendTask = selectedAgents.includes("backend")
    ? backendAgent(state.architecture)
    : Promise.resolve(null);

  const [frontendOutput, backendOutput] =
    await Promise.all([
      frontendTask,
      backendTask,
    ]);

  if (frontendOutput) {
    state.frontend = frontendOutput;
  }

  if (backendOutput) {
    state.backend = backendOutput;
  }

  // Step 6: Testing runs after both agents finish
  if (selectedAgents.includes("testing")) {
    state.testing = await testingAgent(`
      SYSTEM ARCHITECTURE:
      ${state.architecture}

      FRONTEND PLAN:
      ${state.frontend}

      BACKEND PLAN:
      ${state.backend}
    `);
  }

  // Step 7: Execution report
  const allAgents = [
    "requirements",
    "systemDesign",
    "frontend",
    "backend",
    "testing",
  ];

  const agents = Object.fromEntries(
    allAgents.map((agent) => [
      agent,
      {
        status: selectedAgents.includes(
          agent as typeof selectedAgents[number]
        )
          ? "completed"
          : "skipped",
        output: state[
          agent === "systemDesign"
            ? "architecture"
            : agent
        ] || null,
      },
    ])
  );

  return {
    success: true,
    originalRequirement: userRequirement,
    executionPlan: selectedAgents,
    agents,
    finalReport: state,
  };
}
