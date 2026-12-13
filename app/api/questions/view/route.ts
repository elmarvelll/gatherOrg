import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await auth();
  const userID = session?.user?.id;
  if (!userID) {
    return NextResponse.json({ error: "You must be signed in to record a question view." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("questionId" in body) || typeof body.questionId !== "string" || !body.questionId.trim()) {
    return NextResponse.json({ error: "A valid question ID is required." }, { status: 400 });
  }

  const questionId = body.questionId;
  const questionExists = await prisma.question.findUnique({
    where: { id: questionId },
    select: { id: true },
  });
  if (!questionExists) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const view = await prisma.view.create({
    data: {
      userID,
      questionId,
      viewedAt: new Date(),
    },
    select: { id: true, userID: true, questionId: true, viewedAt: true },
  });
  const viewsCount = await prisma.view.count({ where: { questionId } });

  return NextResponse.json({ view, viewsCount }, { status: 201 });
}
