"use client";

import { api } from "@/app/lib/axios";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import AnswerForm from "./AnswerForm";

type Question = {
    id: string;
    userID: string;
    topic: string;
    content: string;
    user: { firstName: string | null; lastName: string | null };
    votes: number;
    upvotes: number;
    downvotes: number;
    totalVotes: number;
    aggregateVotes: number;
    date: string;
    _count: { answers: number; views: number };
    currentVote: "up" | "down" | null;
};

export default function QuestionContent({ questionID }: { questionID: string }) {
    const [question, setQuestion] = useState<Question | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [voteError, setVoteError] = useState<string | null>(null);
    const [voting, setVoting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [totalVotes, setTotalVotes] = useState(0);
    const recordedViewForQuestion = useRef<string | null>(null);
    const { data: session } = useSession();
    const router = useRouter();

    useEffect(() => {
        const controller = new AbortController();

        async function loadQuestion() {
            setLoading(true);
            setError(null);

            try {
                const response = await api.get(`/api/questions/get/${encodeURIComponent(questionID)}`, {
                    signal: controller.signal,
                });
                const loadedQuestion = response.data.posts?.[0] ?? null;
                if (controller.signal.aborted) return;
                setQuestion(loadedQuestion);
                setTotalVotes(loadedQuestion?.totalVotes ?? 0);

                if (loadedQuestion && recordedViewForQuestion.current !== loadedQuestion.id) {
                    recordedViewForQuestion.current = loadedQuestion.id;
                    try {
                        const viewResponse = await api.post("/api/questions/view", {
                            questionId: loadedQuestion.id,
                        });
                        if (!controller.signal.aborted) {
                            setQuestion((current) => {
                                if (!current || current.id !== loadedQuestion.id) return current;
                                return {
                                    ...current,
                                    _count: { ...current._count, views: viewResponse.data.viewsCount },
                                };
                            });
                        }
                    } catch (viewError) {
                        if (!controller.signal.aborted) {
                            console.error("Error recording question view:", viewError);
                        }
                    }
                }
            } catch (cause) {
                if (!controller.signal.aborted) {
                    console.error("Error fetching question:", cause);
                    setError("Failed to load question. Please try again later.");
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        void loadQuestion();
        return () => controller.abort();
    }, [questionID]);

    async function voteQuestion(direction: "up" | "down") {
        if (!question || voting) return;

        setVoting(true);
        setVoteError(null);
        try {
            const response = await api.patch("/api/questions/answers", {
                questionId: question.id,
                type: "questions",
                direction,
            });
            setQuestion((current) => current ? { ...current, ...response.data.question } : current);
            setTotalVotes(response.data.question.totalVotes);
        } catch (cause) {
            setVoteError(cause instanceof Error ? cause.message : "Could not save your vote.");
        } finally {
            setVoting(false);
        }
    }

    async function deleteQuestion() {
        if (!question || deleting) return;

        setDeleting(true);
        setDeleteError(null);
        try {
            await api.delete(`/api/questions/delete/${encodeURIComponent(question.id)}`);
            router.replace("/question");
        } catch (cause) {
            setDeleteError(cause instanceof Error ? cause.message : "Could not delete this question.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className="relative flex h-full min-h-0 w-full min-w-0 flex-col gap-4 overflow-y-auto overscroll-contain rounded-lg bg-zinc-100 p-8 shadow-md">
            {loading ? (
                <p className="text-zinc-600">Loading question...</p>
            ) : error ? (
                <p className="text-zinc-600">{error}</p>
            ) : question ? (
                <>
                    {session?.user?.id === question.userID && (
                        <button
                            type="button"
                            onClick={() => void deleteQuestion()}
                            disabled={deleting}
                            className="absolute right-4 top-4 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                        >
                            {deleting ? "Deleting..." : "Delete question"}
                        </button>
                    )}
                    {deleteError && <p role="alert" className="text-sm text-red-600">{deleteError}</p>}
                    <h1 className="min-w-0 break-words [overflow-wrap:anywhere] text-2xl font-bold text-zinc-900">{question.topic}</h1>
                    <p className="text-sm text-zinc-600">
                        {totalVotes} votes · {question._count.answers} answers · {question._count.views} views
                    </p>
                    {voteError && <p role="alert" className="text-sm text-red-600">{voteError}</p>}
                    <div className="flex w-full min-w-0 gap-8">
                        <div className="flex flex-col items-center gap-2 p-2 text-zinc-900">
                            <button
                                type="button"
                                aria-label={`Upvote question (${question.upvotes} upvotes)`}
                                aria-pressed={question.currentVote === "up"}
                                disabled={voting}
                                onClick={() => void voteQuestion("up")}
                                className={`disabled:opacity-50 ${question.currentVote === "up" ? "font-bold text-blue-700" : ""}`}
                            >
                                +
                            </button>
                            <span>{question.aggregateVotes}</span>
                            <button
                                type="button"
                                aria-label={`Downvote question (${question.downvotes} downvotes)`}
                                aria-pressed={question.currentVote === "down"}
                                disabled={voting}
                                onClick={() => void voteQuestion("down")}
                                className={`disabled:opacity-50 ${question.currentVote === "down" ? "font-bold text-blue-700" : ""}`}
                            >
                                −
                            </button>
                        </div>
                        <div className=" min-w-0 flex-1">
                            <span className="min-w-0 flex-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-zinc-600">{question.content}</span>
                            <div className="flex justify-end items-center gap-3 text-right text-zinc-800">
                                {question.user && (
                                    <span>
                                        {question.user.firstName} {question.user.lastName}
                                    </span>
                                )}
                                <span className="text-sm text-zinc-500">
                                    {new Date(question.date).toLocaleDateString()} at {new Date(question.date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                                </span>
                            </div>
                        </div>
                    </div>
                    <AnswerForm
                        key={question.id}
                        questionId={question.id}
                        questionOwnerID={question.userID}
                    />
                </>
            ) : (
                <p className="text-2xl font-bold text-zinc-900">Question not found</p>
            )}
        </div>
    );
}
