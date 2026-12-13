import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  console.log("Request received:", req);
  const queryParams = new URL(req.url).searchParams;
  console.log("Query parameters:", queryParams.toString());
  return NextResponse.json(
    { message: "Search is not implemented." },
    { status: 501 },
  );
}
