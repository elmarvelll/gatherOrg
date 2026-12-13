"use client";
import { api } from "@/app/lib/axios";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function PostForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState({
    topic: "",
    content: "",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await api.post("/api/questions/add", {
        topic: data.topic,
        content: data.content,
      });
      console.log("Question published:", response.data);
      router.push("/");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not publish your question.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-900">
        Topic
        <input
          name="topic"
          type="text"
          required
          maxLength={200}
          value={data.topic}
          onChange={(event) => setData({ ...data, topic: event.target.value })}
          placeholder="What is your question about?"
          className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-900">
        Question details
        <textarea
          name="content"
          required
          rows={10}
          value={data.content}
          onChange={(event) =>
            setData({ ...data, content: event.target.value })
          }
          placeholder="Add the details and context for your question..."
          className="w-full resize-y rounded-lg border border-zinc-300 bg-white p-3 text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        disabled={submitting}
        type="submit"
        className="self-start rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        {submitting ? "Publishing…" : "Publish question"}
      </button>
    </form>
  );
}
