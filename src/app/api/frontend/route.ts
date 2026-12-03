
import { NextResponse } from "next/server";
import { frontendAgent } from "@/agents/frontend";

export async function POST(request: Request) {
  try {
    const { architecture } = await request.json();

    if (
      typeof architecture !== "string" ||
      !architecture.trim()
    ) {
      return NextResponse.json(
        { error: "Architecture is required" },
        { status: 400 }
      );
    }

    const result = await frontendAgent(architecture);

    return NextResponse.json({
      success: true,
      result,
    });

  } catch (error) {
    console.error("Frontend Agent Error:", error);

    return NextResponse.json(
      { error: "Frontend Agent execution failed" },
      { status: 500 }
    );
  }
}
