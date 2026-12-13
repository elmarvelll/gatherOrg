import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await auth();
  const userID = session?.user?.id;
  if (!userID) {
    return NextResponse.json({ error: "You must be signed in to delete a question." }, { status: 401 });
  }

  const { id } = await params;
  const question = await prisma.question.findUnique({
    where: { id },
    select: { id: true, userID: true },
  });
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }
  if (question.userID !== userID) {
    return NextResponse.json({ error: "Only the question author can delete this question." }, { status: 403 });
  }

  await prisma.$transaction(async (tx) => {
    const answers = await tx.answer.findMany({
      where: { questionId: id },
      select: { id: true },
    });
    const answerIDs = answers.map((answer) => answer.id);

    await tx.votes.deleteMany({
      where: {
        OR: [
          { votingID: id, votingType: "QUESTIONS" },
          { votingID: { in: answerIDs }, votingType: "ANSWERS" },
        ],
      },
    });
    await tx.question.delete({ where: { id } });
  });

  return NextResponse.json({ success: true, id });
}
