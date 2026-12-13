"use client";

import GetPosts from "@/app/Components/Home/Posts/GetPosts";
import Link from "next/link";
import { useSession } from "next-auth/react";


export default function QuestionList() {
  const { data } = useSession();
  const userID = data?.user?.id ?? null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 rounded-lg bg-zinc-100 p-8 shadow-md">
      <h1 className="text-2xl font-bold text-zinc-900">Questions</h1>
      <div className="flex w-full justify-between gap-4">
        <span className="text-lg text-zinc-600">All questions</span>
        <Link
          href={userID ? `/question/user/${encodeURIComponent(userID)}` : "/login"}
          className="cursor-pointer text-lg text-zinc-600 hover:text-zinc-900 hover:underline"
        >
          My Questions
        </Link>
      </div>
      <div className="min-h-0 flex-1 space-y-0 overflow-y-auto overscroll-contain">
        <GetPosts />
      </div>
    </div>
  );
}
