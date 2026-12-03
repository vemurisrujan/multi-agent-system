
import { NextResponse } from "next/server";
import { backendAgent } from "@/agents/backend";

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

    const result = await backendAgent(architecture);

    return NextResponse.json({
      success: true,
      result,
    });

  } catch (error) {
    console.error("Backend Agent Error:", error);

    return NextResponse.json(
      { error: "Backend Agent execution failed" },
      { status: 500 }
    );
  }
}
