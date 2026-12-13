import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await auth();
  const userID = session?.user?.id;

  if (!userID) {
    return NextResponse.json(
      { error: "You must be signed in to post a question." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("topic" in body) || !("content" in body)) {
    return NextResponse.json({ error: "Topic and content are required." }, { status: 400 });
  }

  const { topic, content } = body;
  if (typeof topic !== "string" || typeof content !== "string") {
    return NextResponse.json({ error: "Topic and content must be text." }, { status: 400 });
  }

  const normalizedTopic = topic.trim();
  const normalizedContent = content.trim();
  if (!normalizedTopic || !normalizedContent || normalizedTopic.length > 200) {
    return NextResponse.json(
      { error: "Enter a topic (up to 200 characters) and question content." },
      { status: 400 },
    );
  }

  const question = await prisma.question.create({
    data: {
      topic: normalizedTopic,
      content: normalizedContent,
      userID,
    },
    select: {
      id: true,
      topic: true,
      content: true,
      userID: true,
      date: true,
    },
  });

  return NextResponse.json({ question }, { status: 201 });
}
