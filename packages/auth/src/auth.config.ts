import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authorize } from "./credentials";

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        identifier: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      authorize,
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.phone = user.phone;
        token.emailVerified = (user as Record<string, unknown>).isEmailVerified as boolean;
      }
      // Refresh emailVerified on session update
      if (trigger === "update") {
        token.emailVerified = true;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      session.user.phone = token.phone as string;
      session.user.emailVerified = token.emailVerified as boolean;
      return session;
    },
  },
};
