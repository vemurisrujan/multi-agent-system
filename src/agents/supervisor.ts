
import { requirementsAgent } from "./requirements";
import { systemDesignAgent } from "./system-design";
import { frontendAgent } from "./frontend";
import { backendAgent } from "./backend";
import { testingAgent } from "./testing";
import { planAgents } from "./planner";
import { runQualityReviewer } from "./quality-reviewer";


type QualityVerdict =
  | "APPROVED"
  | "APPROVED WITH CHANGES"
  | "REJECTED"
  | "INVALID";

type AgentStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "skipped";

type AgentExecution = {
  status: AgentStatus;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  attempts?: number;
  error?: string;
};

function extractQualityVerdict(
  review: string
): QualityVerdict {
  const match = review.match(
    /##\s*7\.\s*Final Verdict\s*([\s\S]*?)$/i
  );

  if (!match) return "INVALID";

  const verdict = match[1]
    .trim()
    .split("\n")[0]
    .replace(/^[-*]\s*/, "")
    .trim()
    .toUpperCase();

  if (verdict === "APPROVED") return "APPROVED";

  if (verdict === "APPROVED WITH CHANGES") {
    return "APPROVED WITH CHANGES";
  }

  if (verdict === "REJECTED") return "REJECTED";

  return "INVALID";
}

export async function supervisorAgent(
  userRequirement: string
) {
  const selectedAgents = await planAgents(
    userRequirement
  );

  const state: Record<string, string> = {};

  const allAgents = [
    "requirements",
    "systemDesign",
    "frontend",
    "backend",
    "testing",
    "qualityReviewer",
  ];

  const execution: Record<string, AgentExecution> =
    Object.fromEntries(
      allAgents.map((agent) => [
        agent,
        {
          status: selectedAgents.includes(
            agent as typeof selectedAgents[number]
          )
            ? "pending"
            : "skipped",
        },
      ])
    );

  // Common execution wrapper
  async function runAgent(
    name: string,
    task: () => Promise<string>
  ): Promise<string | null> {

    const started = Date.now();
    const maxAttempts = 2;

    let lastError = "Unknown agent error";

    execution[name] = {
      status: "running",
      startedAt: new Date(started).toISOString(),
      attempts: 0,
    };

    for (
      let attempt = 1;
      attempt <= maxAttempts;
      attempt++
    ) {
      try {
        execution[name].attempts = attempt;

        const output = await task();

        const finished = Date.now();

        execution[name] = {
          status: "completed",
          startedAt: new Date(started).toISOString(),
          finishedAt: new Date(finished).toISOString(),
          durationMs: finished - started,
          attempts: attempt,
        };

        return output;

      } catch (error) {

        lastError =
          error instanceof Error
            ? error.message
            : "Unknown agent error";

        console.error(
          `${name} failed on attempt ${attempt}:`,
          lastError
        );
      }
    }

    const finished = Date.now();

    execution[name] = {
      status: "failed",
      startedAt: new Date(started).toISOString(),
      finishedAt: new Date(finished).toISOString(),
      durationMs: finished - started,
      attempts: maxAttempts,
      error: lastError,
    };

    return null;
  }

  // Requirements
  if (selectedAgents.includes("requirements")) {
    const result = await runAgent(
      "requirements",
      () => requirementsAgent(userRequirement)
    );

    if (result) {
      state.requirements = result;
    }
  }

  // System Design depends on Requirements
  if (selectedAgents.includes("systemDesign")) {
    if (state.requirements) {
      const result = await runAgent(
        "systemDesign",
        () => systemDesignAgent(state.requirements)
      );

      if (result) {
        state.architecture = result;
      }
    } else {
      execution.systemDesign.status = "skipped";
    }
  }

  // Frontend and Backend depend on Architecture
  if (state.architecture) {
    const tasks: Promise<string | null>[] = [];

    if (selectedAgents.includes("frontend")) {
      tasks.push(
        runAgent("frontend", () =>
          frontendAgent(state.architecture)
        )
      );
    }

    if (selectedAgents.includes("backend")) {
      tasks.push(
        runAgent("backend", () =>
          backendAgent(state.architecture)
        )
      );
    }

    const results = await Promise.all(tasks);

    let index = 0;

    if (selectedAgents.includes("frontend")) {
      const result = results[index++];

      if (result) {
        state.frontend = result;
      }
    }

    if (selectedAgents.includes("backend")) {
      const result = results[index++];

      if (result) {
        state.backend = result;
      }
    }
  } else {
    if (selectedAgents.includes("frontend")) {
      execution.frontend.status = "skipped";
    }

    if (selectedAgents.includes("backend")) {
      execution.backend.status = "skipped";
    }
  }

  // Testing requires successful frontend and backend outputs
  if (selectedAgents.includes("testing")) {
    if (state.frontend && state.backend) {
      const result = await runAgent(
        "testing",
        () =>
          testingAgent(`
            SYSTEM ARCHITECTURE:
            ${state.architecture}

            FRONTEND PLAN:
            ${state.frontend}

            BACKEND PLAN:
            ${state.backend}
          `)
      );

      if (result) {
        state.testing = result;
      }
    } else {
      execution.testing.status = "skipped";
    }
  }

  // Quality Reviewer
  if (
    state.requirements &&
    state.architecture
  ) {
    const result = await runAgent(
      "qualityReviewer",
      () =>
        runQualityReviewer(
          userRequirement,
          {
            requirements: state.requirements,
            systemDesign: state.architecture,
            frontend: state.frontend || "Not generated",
            backend: state.backend || "Not generated",
            testing: state.testing || "Not generated",
          }
        )
    );

    if (result) {
      state.qualityReview = result;
      state.qualityVerdict =
        extractQualityVerdict(result);
    }
  } else {
    execution.qualityReviewer.status = "skipped";
  }

  // Final report
  const agents = Object.fromEntries(
    allAgents.map((agent) => [
      agent,
      {
        ...execution[agent],
        output:
          state[
          agent === "systemDesign"
            ? "architecture"
            : agent === "qualityReviewer"
              ? "qualityReview"
              : agent
          ] || null,
      },
    ])
  );

  return {
    success: !Object.values(execution).some(
      (item) => item.status === "failed"
    ) &&
      state.qualityVerdict === "APPROVED",
    originalRequirement: userRequirement,
    executionPlan: selectedAgents,
    agents,
    finalReport: state,
    qualityGate: {
      verdict: state.qualityVerdict || "INVALID",
      passed: state.qualityVerdict === "APPROVED",
    },
  };
}