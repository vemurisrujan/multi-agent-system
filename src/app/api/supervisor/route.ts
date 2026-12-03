
import { NextResponse } from "next/server";
import { supervisorAgent } from "@/agents/supervisor";

export async function POST(request: Request) {
  try {
    const { requirement } = await request.json();

    if (
      typeof requirement !== "string" ||
      !requirement.trim()
    ) {
      return NextResponse.json(
        { error: "Requirement is required" },
        { status: 400 }
      );
    }

    const result = await supervisorAgent(requirement);

    return NextResponse.json(result);

  } catch (error) {
    console.error("Supervisor error:", error);

    return NextResponse.json(
      { error: "Supervisor execution failed" },
      { status: 500 }
    );
  }
}
