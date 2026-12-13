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
            setDeleteError(cause instanceof Error ? cause.message : "Could not delete this question.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className="relative w-full min-w-0 shrink-0 border-b border-b-gray-900 bg-zinc-100 hover:bg-zinc-300">
            <Link href={`/question/${id}`} className="grid w-full min-w-0 grid-cols-[1fr_4fr] gap-1 p-4">
                <div className="flex h-full w-full flex-col gap-1 rounded-lg p-3">
                    <span className="text-sm text-zinc-900">{voters} votes</span>
                    <span className="text-sm text-zinc-900">{answers} answers</span>
                    <span className="text-sm text-zinc-900">{views} views</span>
                    <div>
                        {isCorrect && <span className="text-sm text-green-700">Correct answer</span>}
                    </div>
                </div>
                <div className="flex h-full w-full min-w-0 flex-col gap-1 rounded-lg p-3">
                    <span className="min-w-0 break-words [overflow-wrap:anywhere] text-md font-bold text-zinc-900">{question}</span>
                    <span className="min-w-0 break-words [overflow-wrap:anywhere] text-sm text-zinc-600">{subtext}</span>
                    <div className="flex justify-end items-center gap-3 text-right text-zinc-800">
                        <span>
                            {firstName} {lastName}
                        </span>
                        <span className="text-sm text-zinc-500">
                            {new Date(date).toLocaleDateString()} at {new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                        </span>
                    </div>
                </div>
            </Link>
            {isOwner && (
                <button
                    type="button"
                    onClick={() => void deleteQuestion()}
                    disabled={deleting}
                    className="absolute right-3 top-3 z-10 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                    {deleting ? "Deleting..." : "Delete"}
                </button>
            )}
            {deleteError && <p role="alert" className="absolute right-3 top-14 z-10 rounded bg-white p-2 text-sm text-red-600">{deleteError}</p>}
        </div>
    );
}
