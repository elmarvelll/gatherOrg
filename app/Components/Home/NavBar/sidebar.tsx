"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Profile from "./profile";
export default function Sidebar() {
  const path = usePathname();
  const { data } = useSession();
  const links = [
    { href: "/", label: "Home", icon: "⌂" },
    { href: "/question", label: "Questions", icon: "☷" },
    ...(data?.user
      ? [
          {
            href: `/question/user/${data.user.id}`,
            label: "My questions",
            icon: "▤",
          },
        ]
      : []),
  ];
  return (
    <aside className="sidebar">
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        {links.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            className={`nav-item ${path === href || (href === "/question" && path.startsWith("/question/") && !path.includes("/user/")) ? "active" : ""}`}
          >
            <span aria-hidden="true">{icon}</span>
            {label}
          </Link>
        ))}
      </nav>
      <Profile />
    </aside>
  );
}
