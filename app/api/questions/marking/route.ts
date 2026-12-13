import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(request: Request) {
  const session = await auth();
  const userID = session?.user?.id;
  if (!userID) {
    return NextResponse.json({ error: "You must be signed in to mark an answer." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("answerId" in body) || typeof body.answerId !== "string" || !body.answerId.trim()) {
    return NextResponse.json({ error: "A valid answer ID is required." }, { status: 400 });
  }

  const answer = await prisma.answer.findUnique({
    where: { id: body.answerId },
    select: {
      id: true,
      questionId: true,
      question: { select: { userID: true } },
    },
  });

  if (!answer) {
    return NextResponse.json({ error: "Answer not found." }, { status: 404 });
  }
  if (answer.question.userID !== userID) {
    return NextResponse.json({ error: "Only the question author can mark its correct answer." }, { status: 403 });
  }

  const markedAnswer = await prisma.$transaction(async (tx) => {
    await tx.answer.updateMany({
      where: { questionId: answer.questionId, iscorrect: true },
      data: { iscorrect: false },
    });

    return tx.answer.update({
      where: { id: answer.id },
      data: { iscorrect: true },
      select: { id: true, questionId: true, iscorrect: true },
    });
  }, { isolationLevel: "Serializable" });

  return NextResponse.json({ answer: markedAnswer });
}
