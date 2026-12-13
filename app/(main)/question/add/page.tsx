import PostForm from "@/app/Components/Home/Posts/PostForm";

export default function AddQuestionPage() {
  return (
    <div className="page-panel detail-panel">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Ask a question</h1>
        <p className="mt-2 text-zinc-600">
          Share a clear topic and the details of what you want to know.
        </p>
      </div>
      <PostForm />
    </div>
  );
}
