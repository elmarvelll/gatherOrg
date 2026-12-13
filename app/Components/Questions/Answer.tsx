"use client";

import CommentsForm from "./CommentsForm";
import type { Answer as AnswerData } from "./Answers";
import { api } from "@/app/lib/axios";
import { useSession } from "next-auth/react";
import { useState } from "react";

type AnswerProps = {
    answer: AnswerData;
    isQuestionOwner: boolean;
    isVoting: boolean;
    isMarking: boolean;
    onVote: (answerId: string, direction: "up" | "down") => void;
    onMarkAsCorrect: (answerId: string) => void;
    onDelete: (answerId: string) => void;
};

export default function Answer({
    answer,
    isQuestionOwner,
    isVoting,
    isMarking,
    onVote,
    onMarkAsCorrect,
    onDelete,
}: AnswerProps) {
    const { data: session } = useSession();
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const isOwner = session?.user?.id === answer.userID;

    async function deleteAnswer() {
        if (deleting) return;

        setDeleting(true);
        setDeleteError(null);
        try {
            await api.delete(`/api/questions/answers/${encodeURIComponent(answer.id)}`);
            onDelete(answer.id);
        } catch (cause) {
            setDeleteError(cause instanceof Error ? cause.message : "Could not delete this answer.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <article className="relative flex min-w-0 gap-8">
            {isOwner && (
                <button
                    type="button"
                    onClick={() => void deleteAnswer()}
                    disabled={deleting}
                    className="absolute right-2 top-2 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                    {deleting ? "Deleting..." : "Delete answer"}
                </button>
            )}
            {deleteError && <p role="alert" className="absolute right-2 top-12 text-sm text-red-600">{deleteError}</p>}
            <div className="flex flex-col items-center gap-2 p-2 text-zinc-900">
                <button
                    type="button"
                    aria-label={`Upvote answer (${answer.upvotes} upvotes)`}
                    disabled={isVoting}
                    onClick={() => onVote(answer.id, "up")}
                    className="disabled:opacity-50"
                >
                    +
                </button>
                <span>{answer.aggregateVotes}</span>
                <button
                    type="button"
                    aria-label={`Downvote answer (${answer.downvotes} downvotes)`}
                    disabled={isVoting}
                    onClick={() => onVote(answer.id, "down")}
                    className="disabled:opacity-50"
                >
                    −
                </button>
                {isQuestionOwner && (
                    <span
                        role="button"
                        tabIndex={0}
                        aria-pressed={answer.iscorrect}
                        aria-disabled={isMarking}
                        onClick={() => onMarkAsCorrect(answer.id)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                onMarkAsCorrect(answer.id);
                            }
                        }}
                        className="cursor-pointer whitespace-nowrap text-xs text-zinc-500 hover:text-zinc-700 hover:underline aria-disabled:cursor-wait aria-disabled:opacity-50"
                    >
                        {answer.iscorrect ? "Marked as correct" : "Mark as correct"}
                    </span>
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                <p className="min-w-0 break-words [overflow-wrap:anywhere] text-zinc-600">{answer.answer}</p>
                <div className="flex justify-end items-center gap-3 text-right text-zinc-800">
                  { answer.user && (
                    <span>
                        {answer.user.firstName} {answer.user.lastName}
                    </span>
                )}
                    <span className="text-sm text-zinc-500">
                        {new Date(answer.date).toLocaleDateString()} at {new Date(answer.date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    </span>
                </div>
                <CommentsForm answerId={answer.id} />
            </div>
        </article>
    );
}
