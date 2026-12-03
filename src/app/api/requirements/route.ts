import { NextResponse } from "next/server";
import { requirementsAgent } from "@/agents/requirements";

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

    const result = await requirementsAgent(requirement);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Agent execution failed" },
      { status: 500 }
    );
  }
}