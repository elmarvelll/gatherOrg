import GetPosts from "@/app/Components/Home/Posts/GetPosts";
import Link from "next/link";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ userID: string }>;
};

export default function MyQuestionsPage({ params }: PageProps) {
  return (
    <div className="page-panel detail-panel">
      <h1 className="text-2xl font-bold text-zinc-900">My Questions</h1>
      <div className="flex w-full justify-between gap-4">
        <span className="text-lg text-zinc-600">Questions you’ve posted</span>
        <Link
          href="/question"
          className="text-lg text-zinc-600 hover:text-zinc-900 hover:underline"
        >
          All Questions
        </Link>
      </div>
      <div className="min-h-0 flex-1 space-y-0 overflow-y-auto overscroll-contain">
        <Suspense
          fallback={
            <p className="p-4 text-sm text-zinc-600">
              Loading your questions...
            </p>
          }
        >
          <MyQuestionPosts params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function MyQuestionPosts({ params }: PageProps) {
  const { userID } = await params;
  return <GetPosts userID={userID} />;
}
