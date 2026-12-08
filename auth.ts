import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcrypt-ts";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { db } from "@/src/prisma/db";

const CART_SESSION_COOKIE = "sessionCartId";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (typeof credentials?.email !== "string" || typeof credentials.password !== "string") {
          return null;
        }

        const user = await db.orm.public.User.where({ email: credentials.email }).first();

        if (!user?.password || !(await compare(credentials.password, user.password))) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    authorized({ request, auth }) {

      // Array of regex patterns of paths we want to protect:

      const protectedPaths = [
        /\/shipping-address/,
        /\/payment-method/,
        /\/place-order/,
        /\/profile/,
        /\/user\/(.*)/,
        /\/order\/(.*)/,
        /\/admin/,
      ];

      // Get pathname fromt he request url object:

      const { pathname } = request.nextUrl;

      // Check if user is not authenticated and accessing a protected path:

      if (protectedPaths.some((p) => p.test(pathname)) && !auth?.user) {
        return false;
      }

      if (request.cookies.has(CART_SESSION_COOKIE)) {
        return true;
      }

      const response = NextResponse.next();

      response.cookies.set(CART_SESSION_COOKIE, crypto.randomUUID(), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return response;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      if (trigger === "update" && typeof session?.name === "string") {
        token.name = session.name;
      }

      if ((trigger === "signIn" || trigger === "signUp") && user?.id) {
        const sessionCartId = (await cookies()).get(CART_SESSION_COOKIE)?.value;

        if (sessionCartId) {
          await db.orm.public.Cart.where({
            sessionCartId,
            userId: null,
          }).update({ userId: user.id });
        }
      }

      return token;
    },
    session({ session, token }) {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
        session.user.role = typeof token.role === "string" ? token.role : undefined;
      }

      return session;
    },
  },
});
