"use client";
import { FormEvent, useState } from "react";

type AgentResult = {
  status: string;
  durationMs?: number;
  attempts?: number;
  error?: string;
  output: string | null;
};

type SupervisorResult = {
  success: boolean;
  originalRequirement: string;
  executionPlan: string[];
  agents: Record<string, AgentResult>;
  qualityGate?: {
    verdict: string;
    passed: boolean;
  };
  finalReport: Record<string, string>;
  correctionAttempts?: number;
  correctionHistory?: {
    attempt: number;
    verdict: string;
    feedback: string;
    correctedAgents: string[];
  }[];
};

export default function Home() {
  const [requirement, setRequirement] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SupervisorResult | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/supervisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requirement }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Supervisor request failed");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <main style={{ maxWidth: "1100px", margin: "40px auto", padding: "20px" }}>
      <h1>AI Multi-Agent System</h1>
      <p>Describe your application requirements. AI agents will analyze and plan your project.</p>

      <form onSubmit={handleSubmit}>
        <textarea
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder="Describe your application requirements..."
          rows={7}
          required
          style={{
            width: "100%",
            padding: "14px",
            marginTop: "20px",
            fontSize: "16px",
          }}
        />

        <button
          type="submit"
          disabled={loading || !requirement.trim()}
          style={{
            marginTop: "12px",
            padding: "12px 24px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Running AI Agents..." : "Analyze Requirements"}
        </button>
      </form>

      {error && (
        <p style={{ color: "red", marginTop: "20px" }}>{error}</p>
      )}

      {loading && (
        <p>Supervisor is coordinating the AI agents. Please wait...</p>
      )}

      {result && (
        <section style={{ marginTop: "35px" }}>
          <h2>Execution Results</h2>

          <p>
            Workflow status:{" "}
            <strong>{result.success ? "SUCCESS" : "NEEDS ATTENTION"}</strong>
          </p>

          <h3>Execution Plan</h3>
          <p>{result.executionPlan.join(" → ")}</p>

          <h3>Agent Status</h3>

          {Object.entries(result.agents).map(([name, agent]) => (
            <div
              key={name}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                padding: "15px",
                marginBottom: "12px",
              }}
            >
              <h4>{name}</h4>
              <p>Status: <strong>{agent.status}</strong></p>

              {agent.durationMs !== undefined && (
                <p>Duration: {(agent.durationMs / 1000).toFixed(2)} seconds</p>
              )}

              {agent.attempts !== undefined && (
                <p>Attempts: {agent.attempts}</p>
              )}

              {agent.error && (
                <p style={{ color: "red" }}>Error: {agent.error}</p>
              )}

              {agent.output && (
                <details>
                  <summary>View Agent Output</summary>
                  <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {agent.output}
                  </pre>
                </details>
              )}
            </div>
          ))}

          <h3>Quality Gate</h3>
          <p>
            Verdict: <strong>{result.qualityGate?.verdict || "NOT AVAILABLE"}</strong>
          </p>
          <p>
            Passed: {result.qualityGate?.passed ? "Yes" : "No"}
          </p>

          <h3>Correction History</h3>
          <p>
            Total correction attempts: {result.correctionAttempts ?? 0}
          </p>
          {result.correctionHistory?.length ? (
            result.correctionHistory.map((item) => (
              <div
                key={item.attempt}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "15px",
                  marginBottom: "12px",
                }}
              >
                <h4>Correction Attempt {item.attempt}</h4>

                <p>Previous verdict: {item.verdict}</p>

                <p>
                  Corrected agents: {item.correctedAgents.join(", ")}
                </p>

                <details>
                  <summary>View correction feedback</summary>
                  <pre style={{ whiteSpace: "pre-wrap" }}>
                    {item.feedback}
                  </pre>
                </details>
              </div>
            ))
          ) : (
            <p>No corrections were required.</p>
          )}
        </section>
      )}
    </main>
  );
}