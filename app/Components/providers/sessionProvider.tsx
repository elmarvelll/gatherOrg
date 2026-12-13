"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

type SessionProviderWrapperProps = {
    children: ReactNode;
};

export default function SessionProviderWrapper({ children }: SessionProviderWrapperProps) {
    return <SessionProvider>{children}</SessionProvider>;
}
