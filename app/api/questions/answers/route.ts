import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const questionId = new URL(request.url).searchParams.get("questionId");
  if (!questionId) {
    return NextResponse.json({ error: "Question ID is required." }, { status: 400 });
  }

  const questionExists = await prisma.question.findUnique({
    where: { id: questionId },
    select: { id: true },
  });
  if (!questionExists) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const answers = await prisma.answer.findMany({
    where: { questionId },
    orderBy: [{ iscorrect: "desc" }, { date: "desc" }],
    select: {
      id: true,
      userID: true,
      answer: true,
      iscorrect: true,
      questionId: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      upvotes: true,
      downvotes: true,
      date: true,
    },
  });
 
  const voteTotals = answers.length
    ? await prisma.votes.groupBy({
        by: ["votingID"],
        where: {
          votingType: "ANSWERS",
          votingID: { in: answers.map((answer) => answer.id) },
        },
        _sum: { upvotes: true, downvotes: true },
      })
    : [];
  const totalsByAnswer = new Map(voteTotals.map((vote) => [vote.votingID, vote._sum]));

  return NextResponse.json({
    answers: answers.map((answer) => {
      const totals = totalsByAnswer.get(answer.id);
      const upvotes = totals?.upvotes ?? 0;
      const downvotes = totals?.downvotes ?? 0;
      return {
        ...answer,
        totalVotes: upvotes + downvotes,
        aggregateVotes: upvotes - downvotes,
      };
    }),
  });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "You must be signed in to vote." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("direction" in body) || !("type" in body)) {
    return NextResponse.json({ error: "Voting type, target ID, and direction are required." }, { status: 400 });
  }

  const { direction, type } = body;
  const targetId = "votingID" in body
    ? body.votingID
    : type === "questions" && "questionId" in body
      ? body.questionId
      : type === "answers" && "answerId" in body
        ? body.answerId
        : undefined;
  if (
    (type !== "questions" && type !== "answers") ||
    typeof targetId !== "string" ||
    !targetId.trim() ||
    (direction !== "up" && direction !== "down")
  ) {
    return NextResponse.json({ error: "Provide a valid voting type, target ID, and direction." }, { status: 400 });
  }

  const isQuestionVote = type === "questions";
  const votingType = isQuestionVote ? "QUESTIONS" as const : "ANSWERS" as const;
  const targetExists = isQuestionVote
    ? await prisma.question.findUnique({ where: { id: targetId }, select: { id: true } })
    : await prisma.answer.findUnique({ where: { id: targetId }, select: { id: true } });
  if (!targetExists) {
    return NextResponse.json({ error: `${isQuestionVote ? "Question" : "Answer"} not found.` }, { status: 404 });
  }

  const voteState = await prisma.$transaction(async (tx) => {
    const uniqueVote = {
      userID_votingID_votingType: {
        userID: session.user.id,
        votingID: targetId,
        votingType,
      },
    };
    const existingVote = await tx.votes.findUnique({ where: uniqueVote });
    const isSameDirection = direction === "up"
      ? existingVote?.upvotes === 1
      : existingVote?.downvotes === 1;

    if (existingVote && isSameDirection) {
      await tx.votes.delete({ where: { id: existingVote.id } });
    } else {
      await tx.votes.upsert({
        where: uniqueVote,
        create: {
          userID: session.user.id,
          votingID: targetId,
          votingType,
          upvotes: direction === "up" ? 1 : 0,
          downvotes: direction === "down" ? 1 : 0,
        },
        update: {
          upvotes: direction === "up" ? 1 : 0,
          downvotes: direction === "down" ? 1 : 0,
        },
      });
    }

    const totals = await tx.votes.aggregate({
      where: { votingID: targetId, votingType },
      _sum: { upvotes: true, downvotes: true },
    });
    const upvotes = totals._sum.upvotes ?? 0;
    const downvotes = totals._sum.downvotes ?? 0;
    const totalVotes = upvotes + downvotes;
    const aggregateVotes = upvotes - downvotes;
    return {
      totalVotes,
      aggregateVotes,
    };
  });

  const result = { id: targetId, ...voteState };
  return NextResponse.json(isQuestionVote ? { question: result } : { answer: result });
}

export async function POST(request: Request) {
  const session = await auth();
  const userID = session?.user?.id;

  if (!userID) {
    return NextResponse.json({ error: "You must be signed in to answer a question." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("questionId" in body) || !("answer" in body)) {
    return NextResponse.json({ error: "Question ID and answer are required." }, { status: 400 });
  }

  const { questionId, answer } = body;
  if (typeof questionId !== "string" || typeof answer !== "string" || !questionId.trim() || !answer.trim()) {
    return NextResponse.json({ error: "Question ID and answer must be non-empty text." }, { status: 400 });
  }

  const questionExists = await prisma.question.findUnique({
    where: { id: questionId },
    select: { id: true },
  });
  if (!questionExists) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const createdAnswer = await prisma.answer.create({
    data: {
      answer: answer.trim(),
      questionId,
      userID,
    },
    select: {
      id: true,
      userID: true,
      answer: true,
      iscorrect: true,
      questionId: true,
      upvotes: true,
      downvotes: true,
      date: true,
    },
  });

  return NextResponse.json({
    answer: { ...createdAnswer, totalVotes: 0, aggregateVotes: 0 },
  }, { status: 201 });
}
