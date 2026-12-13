"use client";

import { api } from "@/app/lib/axios";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import AnswerComponent from "./Answer";

export type Answer = {
    id: string;
    userID: string;
    answer: string;
    iscorrect: boolean;
    questionId: string;
    user: { firstName: string | null; lastName: string | null };
    upvotes: number;
    downvotes: number;
    totalVotes: number;
    aggregateVotes: number;
    date: string;
};

type AnswersProps = {
    questionId: string;
    questionOwnerID: string;
    refreshVersion: number;
};

export default function Answers({ questionId, questionOwnerID, refreshVersion }: AnswersProps) {
    const { data: session } = useSession();
    const isQuestionOwner = session?.user?.id === questionOwnerID;
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [voteError, setVoteError] = useState<string | null>(null);
    const [votingAnswerId, setVotingAnswerId] = useState<string | null>(null);
    const [markingAnswerId, setMarkingAnswerId] = useState<string | null>(null);
    const [markError, setMarkError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        async function loadAnswers() {
            setLoading(true);
            setError(null);
            try {
                const response = await api.get("/api/questions/answers", {
                    params: { questionId },
                    signal: controller.signal,
                });
                setAnswers(response.data.answers ?? []);
            } catch (cause) {
                if (!controller.signal.aborted) {
                    setError(cause instanceof Error ? cause.message : "Could not load answers.");
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        void loadAnswers();
        return () => controller.abort();
    }, [questionId, refreshVersion]);

    async function vote(answerId: string, direction: "up" | "down") {
        if (votingAnswerId) return;

        setVotingAnswerId(answerId);
        setVoteError(null);
        try {
            const response = await api.patch("/api/questions/answers", {
                votingID: answerId,
                type: "answers",
                direction,
            });
            setAnswers((current) => current.map((item) => item.id === answerId
                ? {
                    ...item,
                    totalVotes: response.data.answer.totalVotes,
                    aggregateVotes: response.data.answer.aggregateVotes,
                }
                : item));
        } catch (cause) {
            setVoteError(cause instanceof Error ? cause.message : "Could not save your vote.");
        } finally {
            setVotingAnswerId(null);
        }
    }

    async function markAsCorrect(answerId: string) {
        if (!isQuestionOwner || markingAnswerId) return;

        setMarkingAnswerId(answerId);
        setMarkError(null);
        try {
            const response = await api.patch("/api/questions/marking", { answerId });
            const correctAnswerID = response.data.answer.id as string;
            setAnswers((current) => current.map((item) => ({
                ...item,
                iscorrect: item.id === correctAnswerID,
            })));
        } catch (cause) {
            setMarkError(cause instanceof Error ? cause.message : "Could not mark this answer as correct.");
        } finally {
            setMarkingAnswerId(null);
        }
    }

    function removeAnswer(answerId: string) {
        setAnswers((current) => current.filter((item) => item.id !== answerId));
    }

    return (
        <section className="flex flex-col gap-8 rounded-lg bg-zinc-100">
            <h2 className="text-lg font-bold text-zinc-900">{answers.length} Answers</h2>
            {voteError && <p role="alert" className="text-sm text-red-600">{voteError}</p>}
            {markError && <p role="alert" className="text-sm text-red-600">{markError}</p>}
            {loading ? (
                <p className="text-zinc-600">Loading answers...</p>
            ) : error ? (
                <p role="alert" className="text-sm text-red-600">{error}</p>
            ) : answers.length === 0 ? (
                <p className="text-zinc-600">No answers yet.</p>
            ) : answers.map((item) => (
                <AnswerComponent
                    key={item.id}
                    answer={item}
                    isQuestionOwner={isQuestionOwner}
                    isVoting={votingAnswerId !== null}
                    isMarking={markingAnswerId !== null}
                    onVote={(answerId, direction) => void vote(answerId, direction)}
                    onMarkAsCorrect={(answerId) => void markAsCorrect(answerId)}
                    onDelete={removeAnswer}
                />
            ))}  
        </section>
    );
}
