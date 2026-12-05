import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    application: "yugs-ai",
    timestamp: new Date().toISOString(),
  });
}
