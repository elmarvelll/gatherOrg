"use client";
import GetPosts from "../Home/Posts/GetPosts";
import Link from "next/link";
import { useSession } from "next-auth/react";
export default function QuestionList() {
  const { data } = useSession();
  return (
    <section className="page-panel">
      <div className="page-heading">
        <span className="eyebrow">KNOWLEDGE STARTS WITH CURIOSITY</span>
        <div className="heading-row">
          <h1>
            All questions<span className="accent">.</span>
          </h1>
          <Link href="/question/add" className="button primary">
            Ask a question ↗
          </Link>
        </div>
        <p>Real questions. Different perspectives. Answers that help.</p>
      </div>
      <div className="list-toolbar">
        <span>Explore the conversation</span>
        <Link
          className="text-link"
          href={data?.user ? `/question/user/${data.user.id}` : "/login"}
        >
          My questions →
        </Link>
      </div>
      <GetPosts />
    </section>
  );
}
