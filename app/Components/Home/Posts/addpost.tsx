'use client';

import { useRouter } from "next/navigation";
export default function AddPost() {
    const router = useRouter();
    return (
                <button 
                className="flex gap-4 rounded-lg bg-zinc-100 p-2 text-sm text-zinc-900 shadow-md hover:bg-zinc-300" 
                onClick={() => router.push('/question/add')}>
                    Make a Post
                </button>
    );
}