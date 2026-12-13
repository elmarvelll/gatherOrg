"use client";

import { useEffect, useState } from "react";
import PostLayout from "./post";
import { api } from "@/app/lib/axios";

type Post = {
  id: string;
  userID: string;
  date: string;
  topic: string;
  content: string;
  votes: number;
  user: { firstName: string | null; lastName: string | null };
  isCorrect: boolean;
  _count: {
    answers: number;
    views: number;
  };
};

type GetPostsProps = {
  id?: string;
  userID?: string;
};

export default function GetPosts({ id, userID }: GetPostsProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    async function loadPosts() {
      try {
        const questionId = id ?? "";
        const endpoint = questionId
          ? `/api/questions/get/${encodeURIComponent(questionId)}`
          : userID
            ? `/api/questions/get?userID=${encodeURIComponent(userID)}`
            : "/api/questions/get";
        const response = await api.get(endpoint);
        const result = response.data;
        if (isCurrent) setPosts(result.posts);
      } catch (loadError) {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load posts.",
          );
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    }

    void loadPosts();

    return () => {
      isCurrent = false;
    };
  }, [id, userID]);

  if (loading)
    return <p className="p-4 text-sm text-zinc-600">Loading posts...</p>;
  if (error) return <p className="p-4 text-sm text-red-600">{error}</p>;
  if (posts.length === 0)
    return <p className="p-4 text-sm text-zinc-600">No posts yet.</p>;

  return (
    <>
      {posts.map((post) => (
        <PostLayout
          key={post.id}
          id={post.id}
          userID={post.userID}
          voters={post.votes}
          answers={post._count.answers}
          views={post._count.views}
          question={post.topic}
          subtext={post.content}
          isCorrect={post.isCorrect}
          firstName={post.user.firstName}
          lastName={post.user.lastName}
          date={post.date}
          onDeleted={(deletedID) =>
            setPosts((current) =>
              current.filter((item) => item.id !== deletedID),
            )
          }
        />
      ))}
    </>
  );
}
