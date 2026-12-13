"use client";

import { api } from "@/app/lib/axios";
import { useEffect, useState, type FormEvent } from "react";
import CommentItem, { type CommentRecord } from "./CommentItem";

type CommentsFormProps = {
  answerId: string;
};

export default function CommentsForm({ answerId }: CommentsFormProps) {
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadComments() {
      try {
        const response = await api.get("/api/questions/comments", {
          params: { answerId },
          signal: controller.signal,
        });
        setComments(response.data.comments ?? []);
        console.log("Loaded comments:", response.data.comments);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error ? cause.message : "Could not load comments.",
          );
        }
      }
    }

    void loadComments();
    return () => controller.abort();
  }, [answerId]);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await api.post("/api/questions/comments", {
        answerId,
        content,
        commentIndex: 1,
      });
      setComments((current) => [
        ...current,
        { ...response.data.comment, replies: [] },
      ]);
      setDraft("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not submit your comment.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function addReply(parentCommentId: string, reply: CommentRecord) {
    setComments((current) =>
      current.map((comment) =>
        comment.id === parentCommentId
          ? { ...comment, replies: [...(comment.replies ?? []), reply] }
          : comment,
      ),
    );
  }

  function removeComment(commentId: string, parentCommentId: string | null) {
    setComments((current) =>
      parentCommentId === null
        ? current.filter((comment) => comment.id !== commentId)
        : current.map((comment) =>
            comment.id === parentCommentId
              ? {
                  ...comment,
                  replies: (comment.replies ?? []).filter(
                    (reply) => reply.id !== commentId,
                  ),
                }
              : comment,
          ),
    );
  }

  return (
    <div className="flex flex-col gap-4 comments-thread bg-white">
      <h3 className="text-xs font-semibold text-zinc-500">
        {comments.reduce(
          (total, comment) => total + 1 + (comment.replies?.length ?? 0),
          0,
        )}{" "}
        Comments
      </h3>
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onReply={addReply}
          onDelete={removeComment}
        />
      ))}
      <form
        onSubmit={submitComment}
        className="flex flex-col items-start gap-2"
      >
        <textarea
          aria-label="Add a comment"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="h-16 w-full rounded-lg border border-zinc-300 bg-white p-2 text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Write your comment here..."
          required
        />
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Sending..." : "Send comment"}
        </button>
      </form>
    </div>
  );
}
