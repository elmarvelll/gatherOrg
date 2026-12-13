import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./app/lib/prisma";
import bcrypt from "bcrypt";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (
            typeof credentials?.email !== "string" ||
            typeof credentials?.password !== "string"
          ) {
            return null;
          }

          const { email, password } = credentials;
          const existingUser = await prisma.users.findUnique({
            where: {
              email,
            },
          });
          if (!existingUser) {
            throw new Error("User not found");
          }
          const isValid =
            existingUser &&
            existingUser.password &&
            (await bcrypt.compare(password, existingUser.password));
          if (!isValid) {
            throw new Error("Invalid email or password");
          }
          const user = existingUser;

          return user;
        } catch (error) {
          console.error("Login failed:", error);
          throw new Error("Login failed");
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const nameParts = (user.name ?? "").trim().split(/\s+/);
        const firstName = nameParts[0] || null;
        const lastName = nameParts.slice(1).join(" ") || null;

        await prisma.users.upsert({
          where: {
            email: user.email,
          },
          update: {
            firstName,
            lastName,
          },
          create: {
            email: user.email,
            firstName,
            lastName,
          },
        });
      }
      return true;
    },

    async jwt({ token, user }) {
      const email = user?.email ?? token.email;

      // Resolve the database identity on sign-in or once for older tokens.
      // Normal session checks use the signed JWT without opening a connection.
      if (typeof email === "string" && (user || typeof token.id !== "string")) {
        const dbUser = await prisma.users.findUnique({
          where: {
            email,
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.firstName = dbUser.firstName;
          token.lastName = dbUser.lastName;
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";

        session.user.firstName =
          typeof token.firstName === "string" ? token.firstName : null;

        session.user.lastName =
          typeof token.lastName === "string" ? token.lastName : null;
      }
      return session;
    },
  },
});
