
import { NextResponse } from "next/server";
import { testingAgent } from "@/agents/testing";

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

    const result = await testingAgent(architecture);

    return NextResponse.json({
      success: true,
      result,
    });

  } catch (error) {
    console.error("Testing Agent Error:", error);

    return NextResponse.json(
      { error: "Testing Agent execution failed" },
      { status: 500 }
    );
  }
}
