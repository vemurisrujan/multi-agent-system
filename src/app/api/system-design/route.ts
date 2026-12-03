import { NextResponse } from "next/server";
import { systemDesignAgent } from "@/agents/system-design";

export async function POST(request: Request) {
  try {
    const { requirements } = await request.json();

    if (
      typeof requirements !== "string" ||
      !requirements.trim()
    ) {
      return NextResponse.json(
        { error: "Requirements are required" },
        { status: 400 }
      );
    }

    const result = await systemDesignAgent(requirements);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "System design agent failed" },
      { status: 500 }
    );
  }
}