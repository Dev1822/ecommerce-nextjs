import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { auth } from "@/auth";
import CartSyncManager from "@/components/CartSyncManager";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NovaMart",
  description: "Modern E-commerce Web App",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        {!isAdmin && <CartSyncManager isAuthenticated={Boolean(session?.user)} />}
        <Navbar user={session?.user ?? null} />
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer isAdmin={isAdmin} />
      </body>
    </html>
  );
}
