import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const session = await auth();
  const post = await prisma.question.findUnique({
    where: { id },
    select: {
      id: true,
      userID: true,
      topic: true,
      content: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      votes: true,
      upvotes: true,
      downvotes: true,
      date: true,
      _count: { select: { answers: true, views: true } },
    },
  });
 
  if (!post) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const voteKey = {
    userID_votingID_votingType: {
      userID: session?.user?.id ?? "",
      votingID: id,
      votingType: "QUESTIONS" as const,
    },
  };
  const [totals, currentVote] = await Promise.all([
    prisma.votes.aggregate({
      where: { votingID: id, votingType: "QUESTIONS" },
      _sum: { upvotes: true, downvotes: true },
    }),
    session?.user?.id
      ? prisma.votes.findUnique({ where: voteKey })
      : Promise.resolve(null),
  ]);
  const upvotes = totals._sum.upvotes ?? 0;
  const downvotes = totals._sum.downvotes ?? 0;
  const totalVotes = upvotes + downvotes;
  const aggregateVotes = upvotes - downvotes;

  return NextResponse.json({
    posts: [{
      ...post,
      upvotes,
      downvotes,
      totalVotes,
      aggregateVotes,
      currentVote: currentVote?.upvotes === 1 ? "up" : currentVote?.downvotes === 1 ? "down" : null,
    }],
  });
}
