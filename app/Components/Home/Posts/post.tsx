"use client";

import { api } from "@/app/lib/axios";
import { useSession } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";

type PostProps = {
  id: string;
  voters: number;
  answers: number;
  views: number;
  isCorrect: boolean;
  question: string;
  subtext: string;
  firstName: string | null;
  lastName: string | null;
  date: string;
  userID: string;
  onDeleted: (id: string) => void;
};

export default function PostLayout({
  id,
  voters,
  answers,
  views,
  isCorrect,
  question,
  subtext,
  firstName,
  lastName,
  date,
  userID,
  onDeleted,
}: PostProps) {
  const { data: session } = useSession();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const isOwner = session?.user?.id === userID;

  async function deleteQuestion() {
    if (deleting) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/api/questions/delete/${encodeURIComponent(id)}`);
      onDeleted(id);
    } catch (cause) {
      setDeleteError(
        cause instanceof Error
          ? cause.message
          : "Could not delete this question.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article className="question-row">
      <Link href={`/question/${id}`} className="question-row-link">
        <div className="question-stats">
          <span>
            <strong>{voters}</strong> votes
          </span>
          <span
            className={
              isCorrect
                ? "answer-count accepted"
                : answers
                  ? "answer-count"
                  : ""
            }
          >
            {isCorrect && "✓ "}
            <strong>{answers}</strong> answers
          </span>
          <span>{views} views</span>
        </div>
        <div className="question-summary">
          <h2>{question}</h2>
          <p className="question-excerpt">{subtext}</p>
          <div className="question-meta">
            <span className="topic-pill">
              {question.match(/^\[([^\]]+)\]/)?.[1] || "Discussion"}
            </span>
            <span className="author-meta">
              <span className="mini-avatar">
                {(firstName || "G").slice(0, 1)}
              </span>
              <strong>
                {firstName} {lastName}
              </strong>
              <time dateTime={date}>
                {new Date(date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </time>
            </span>
          </div>
        </div>
      </Link>
      {isOwner && (
        <button
          type="button"
          onClick={() => void deleteQuestion()}
          disabled={deleting}
          className="row-delete text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      )}
      {deleteError && (
        <p
          role="alert"
          className="row-error rounded bg-white p-2 text-sm text-red-600"
        >
          {deleteError}
        </p>
      )}
    </article>
  );
}
