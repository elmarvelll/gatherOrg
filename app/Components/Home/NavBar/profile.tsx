"use client";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
export default function Profile() {
  const { data } = useSession();
  return (
    <div className="sidebar-profile">
      {data?.user ? (
        <>
          <span className="avatar">
            {(data.user.firstName || "G").slice(0, 1)}
          </span>
          <div>
            <strong>
              {data.user.firstName} {data.user.lastName}
            </strong>
            <button onClick={() => signOut({ callbackUrl: "/" })}>
              Log out ↗
            </button>
          </div>
        </>
      ) : (
        <Link href="/signup" className="button secondary">
          Join the community →
        </Link>
      )}
    </div>
  );
}
