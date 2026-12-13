'use client'
import { signOut, useSession } from "next-auth/react";

export default function Profile() {
    const { data: session } = useSession();
    console.log(session?.user?.firstName, session?.user?.lastName);
    return (
        <div className="text-sm flex w-full justify-between items-center gap-4">
            <p className="text-zinc-900 text-md hover:cursor-pointer">{session?.user?.firstName} {session?.user?.lastName}</p>
            <button className="hover:cursor-pointer" onClick={() => signOut()}>Logout</button>
        </div>
    )
}    