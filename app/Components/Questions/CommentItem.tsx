"use client";

import { api } from "@/app/lib/axios";
import { useState } from "react";
import { useSession } from "next-auth/react";

export type CommentRecord = {
    id: string;
    userID: string;
    answerId: string;
    commentIndex: number;
    commentingTo: string | null;
    content: string;
    date: string;
    user: { firstName: string | null; lastName: string | null } | null;
    replies?: CommentRecord[];
};

type CommentItemProps = {
    comment: CommentRecord;
    onReply: (parentCommentId: string, reply: CommentRecord) => void;
    onDelete: (commentId: string, parentCommentId: string | null) => void;
};

export default function CommentItem({ comment, onReply, onDelete }: CommentItemProps) {
    const [replyOpen, setReplyOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const { data: session } = useSession();
    const isOwner = session?.user?.id === comment.userID;

    async function submitReply() {
        const content = draft.trim();
        if (!content || submitting || comment.commentIndex !== 1) return;

        setSubmitting(true);
        setError(null);
        try {
            const response = await api.post("/api/questions/comments", {
                answerId: comment.answerId,
                content,
                commentIndex: 2,
                commentingTo: comment.id,
            });
            onReply(comment.id, response.data.comment);
            setDraft("");
            setReplyOpen(false);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Could not submit your reply.");
        } finally {
            setSubmitting(false);
        }
    }

    async function deleteComment() {
        if (deleting) return;

        setDeleting(true);
        setDeleteError(null);
        try {
            await api.delete(`/api/questions/comments/${encodeURIComponent(comment.id)}`);
            onDelete(comment.id, comment.commentingTo);
        } catch (cause) {
            setDeleteError(cause instanceof Error ? cause.message : "Could not delete this comment.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className={`relative ${comment.commentIndex === 2 ? "ml-6 flex flex-col gap-2" : "flex flex-col gap-2"}`}>
            {isOwner && (
                <button
                    type="button"
                    onClick={() => void deleteComment()}
                    disabled={deleting}
                    className="absolute right-0 top-0 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                    {deleting ? "Deleting..." : "Delete"}
                </button>
            )}
            {deleteError && <p role="alert" className="text-sm text-red-600">{deleteError}</p>}
            <p className="min-w-0 break-words [overflow-wrap:anywhere] text-zinc-600">{comment.content}</p>
            <div className="flex justify-end items-center gap-3 text-right text-zinc-800">
                {comment.user && (
                    <span>
                        {comment.user.firstName} {comment.user.lastName}
                    </span>
                )}
                <span className="text-sm text-zinc-500">
                    {new Date(comment.date).toLocaleDateString()} at {new Date(comment.date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </span>
            </div>
            {comment.commentIndex === 1 && (
                <>
                    <button
                        type="button"
                        onClick={() => setReplyOpen((open) => !open)}
                        className="self-start text-sm text-blue-600 hover:underline"
                    >
                        {replyOpen ? "Cancel reply" : "Reply"}
                    </button>
                    {replyOpen && (
                        <div className="flex flex-col items-start gap-2">
                            <textarea
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                className="h-16 w-full rounded-lg border border-zinc-300 bg-zinc-100 p-2 text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Write your reply here..."
                                required
                            />
                            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                            <button
                                type="button"
                                onClick={() => void submitReply()}
                                disabled={submitting || !draft.trim()}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {submitting ? "Replying..." : "Reply"}
                            </button>
                        </div>
                    )}
                </>
            )}
            {comment.replies?.map((reply) => (
                <CommentItem key={reply.id} comment={reply} onReply={onReply} onDelete={onDelete} />
            ))}
        </div>
    );
}
