'use client'
import Profile from "./profile";
import { useRouter } from "next/navigation";

export default function Sidebar() {
  const router = useRouter();
  return (
    <div className="flex h-full flex-col w-full items-center gap-8 rounded-lg bg-zinc-100 shadow-md">
      <div className="text-zinc-900 flex flex-1 flex-col items-center justify-between gap-8 h-full w-full bg-zinc-100 text-md p-4 ">
        <div className="flex flex-col items-center gap-4">
          <span className="text-zinc-900 text-md hover:cursor-pointer" onClick={() => router.push('/')}>Home</span>
          <span className="text-zinc-900 text-md hover:cursor-pointer" onClick={() => router.push('/question')}>Questions</span>
        </div>
        <Profile />
      </div>
    </div>
  )
}
