import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    firstName: string | null;
    lastName: string | null;
  }

  interface Session {
    user: {
      id: string;
      firstName: string | null;
      lastName: string | null;
      email:string
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id:string;
    email:string;
    firstName: string | null;
    lastName: string | null;
  }
}