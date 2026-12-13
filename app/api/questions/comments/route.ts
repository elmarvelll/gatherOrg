import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const answerId = new URL(request.url).searchParams.get("answerId");
  if (!answerId) {
    return NextResponse.json({ error: "Answer ID is required." }, { status: 400 });
  }

  const answerExists = await prisma.answer.findUnique({
    where: { id: answerId },
    select: { id: true },
  });
  if (!answerExists) {
    return NextResponse.json({ error: "Answer not found." }, { status: 404 });
  }

  const comments = await prisma.comment.findMany({
    where: { answerId, commentIndex: 1 },
    orderBy: { date: "desc" },
    select: {
      id: true,
      userID: true,
      answerId: true,
      commentIndex: true,
      commentingTo: true,
      content: true,
      date: true,
      user: { select: { firstName: true, lastName: true } },
      replies: {
        where: { commentIndex: 2 },
        orderBy: { date: "desc" },
        select: {
          id: true,
          userID: true,
          answerId: true,
          commentIndex: true,
          commentingTo: true,
          content: true,
          date: true,
          user: { select: { firstName: true, lastName: true } },
        },
      },
    },
  });
  console.log("Fetched comments for answerId", answerId, ":", comments);
  return NextResponse.json({ comments });
}

export async function POST(request: Request) {
  const session = await auth();
  const userID = session?.user?.id;

  if (!userID) {
    return NextResponse.json({ error: "You must be signed in to comment." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("answerId" in body) ||
    !("content" in body) ||
    !("commentIndex" in body)
  ) {
    return NextResponse.json({ error: "Answer ID, comment content, and comment index are required." }, { status: 400 });
  }

  const { answerId, content, commentIndex } = body;
  const commentingTo = "commentingTo" in body ? body.commentingTo : null;
  if (
    typeof answerId !== "string" ||
    typeof content !== "string" ||
    !answerId.trim() ||
    !content.trim() ||
    (commentIndex !== 1 && commentIndex !== 2) ||
    (commentIndex === 1 && commentingTo !== null) ||
    (commentIndex === 2 && (typeof commentingTo !== "string" || !commentingTo.trim()))
  ) {
    return NextResponse.json({ error: "Provide valid comment details and a parent comment for replies." }, { status: 400 });
  }

  const answerExists = await prisma.answer.findUnique({
    where: { id: answerId },
    select: { id: true },
  });
  if (!answerExists) {
    return NextResponse.json({ error: "Answer not found." }, { status: 404 });
  }

  if (commentIndex === 2) {
    const parentComment = await prisma.comment.findFirst({
      where: { id: commentingTo as string, answerId, commentIndex: 1 },
      select: { id: true },
    });
    if (!parentComment) {
      return NextResponse.json({ error: "The parent comment was not found for this answer." }, { status: 404 });
    }
  }

  const comment = await prisma.comment.create({
    data: {
      answerId,
      content: content.trim(),
      userID,
      commentIndex,
      commentingTo: commentIndex === 2 ? commentingTo as string : null,
    },
    select: {
      id: true,
      userID: true,
      answerId: true,
      commentIndex: true,
      commentingTo: true,
      content: true,
      date: true,
      user: { select: { firstName: true, lastName: true } },
    },
  });

  return NextResponse.json({ comment }, { status: 201 });
}
