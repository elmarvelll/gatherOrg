import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const userID = new URL(request.url).searchParams.get("userID");
  console.log("Fetching posts for userID:", userID);
  const posts = await prisma.question.findMany({
    where: userID ? { userID } : undefined,
    orderBy: { date: "desc" },
    select: {
      id: true,
      userID: true,
      date: true,
      topic: true,
      content: true,
      votes: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      _count: { select: { answers: true, views: true } },
      answers: {
        where: { iscorrect: true },
        select: { id: true },
        take: 1,
      },
    },
  });

  return NextResponse.json({
    posts: posts.map(({ answers, ...post }) => ({
      ...post,
      isCorrect: answers.length > 0,
    })),
  });
}
