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
    return NextResponse.json({ error: "You must be signed in to delete an answer." }, { status: 401 });
  }

  const { id } = await params;
  const answer = await prisma.answer.findUnique({
    where: { id },
    select: { id: true, userID: true },
  });
  if (!answer) {
    return NextResponse.json({ error: "Answer not found." }, { status: 404 });
  }
  if (answer.userID !== userID) {
    return NextResponse.json({ error: "Only the answer author can delete this answer." }, { status: 403 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.votes.deleteMany({
      where: { votingID: id, votingType: "ANSWERS" },
    });
    await tx.answer.delete({ where: { id } });
  });

  return NextResponse.json({ success: true, id });
}
