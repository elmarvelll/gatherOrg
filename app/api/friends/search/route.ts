import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, res: NextResponse) {
    console.log('Request received:', req);
   const queryParams = new URL(req.url).searchParams;
   console.log('Query parameters:', queryParams.toString());
   return
}