import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { connectToDatabase } from "@/lib/mongodb";
import User, { type UserRole } from "@/models/User";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }

  interface User {
    role: UserRole;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) {
          return null;
        }

        await connectToDatabase();
        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.password) {
          return null;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return null;
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: (user.role as UserRole) ?? "USER",
        };
      },
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await connectToDatabase();
        const email = user.email.trim().toLowerCase();
        const cookieStore = await cookies();
        const wantsAdmin = cookieStore.get("pending_admin_role")?.value === "1";

        if (wantsAdmin) {
          cookieStore.delete("pending_admin_role");
        }

        let dbUser = await User.findOne({ email });

        if (!dbUser) {
          dbUser = await User.create({
            name: user.name ?? "Google User",
            email,
            role: wantsAdmin ? "ADMIN" : "USER",
          });
        } else if (wantsAdmin && dbUser.role !== "ADMIN") {
          dbUser.role = "ADMIN";
          await dbUser.save();
        }

        user.id = String(dbUser._id);
        user.role = (dbUser.role as UserRole) ?? "USER";
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      } else if (token.email) {
        await connectToDatabase();
        const dbUser = await User.findOne({
          email: token.email.toLowerCase(),
        })
          .select("_id role")
          .lean();
        if (dbUser) {
          token.id = String(dbUser._id);
          token.role = (dbUser.role as UserRole) ?? "USER";
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = (token.role as UserRole) ?? "USER";
      }
      return session;
    },
  },
});
