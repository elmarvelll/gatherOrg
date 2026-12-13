"use client";

import { api } from "@/app/lib/axios";
import { useState, type FormEvent } from "react";
import Answers from "./Answers";

type AnswerFormProps = {
    questionId: string;
    questionOwnerID: string;
};

export default function AnswerForm({ questionId, questionOwnerID }: AnswerFormProps) {
    const [answerDraft, setAnswerDraft] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [refreshVersion, setRefreshVersion] = useState(0);

    async function submitAnswer(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const answer = answerDraft.trim();
        if (!answer || submitting) return;

        setSubmitting(true);
        setError(null);
        try {
            await api.post("/api/questions/answers", { questionId, answer });
            setRefreshVersion((current) => current + 1);
            setAnswerDraft("");
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Could not submit your answer.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <Answers
                questionId={questionId}
                questionOwnerID={questionOwnerID}
                refreshVersion={refreshVersion}
            />
            <form onSubmit={submitAnswer} className="flex flex-col items-start gap-2 rounded-lg bg-zinc-100 py-8">
                <p className="text-lg text-zinc-900">Know the answer? Write it down below.</p>
                <label htmlFor="answer" className="text-md text-zinc-600">Your answer</label>
                <textarea
                    id="answer"
                    value={answerDraft}
                    onChange={(event) => setAnswerDraft(event.target.value)}
                    className="h-48 w-full rounded-lg border border-zinc-300 bg-zinc-100 p-2 text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Write your answer here..."
                    required
                />
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {submitting ? "Sending..." : "Send answer"}
                </button>
            </form>
        </>
    );
}
