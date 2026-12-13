"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
export default function Header() {
  const { data } = useSession();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            g.
          </span>
          Gather<span className="brand-light">0rg</span>
        </Link>
        <span className="header-caption">
          Good questions bring us together.
        </span>
        <nav aria-label="Account" className="header-actions">
          <Link href="/question">Explore questions</Link>
          {data?.user ? (
            <Link
              className="avatar"
              aria-label="My questions"
              href={`/question/user/${data.user.id}`}
            >
              {(data.user.firstName || "G").slice(0, 1)}
            </Link>
          ) : (
            <Link className="button secondary" href="/login">
              Log in
            </Link>
          )}
          <Link className="button primary" href="/question/add">
            Ask a question <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
