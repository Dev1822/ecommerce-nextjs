"use client";

import { useRouter } from "next/navigation";

export default function ContactActions() {
  const router = useRouter();

  function handleSendInquiry() {
    // Simulated contact action followed by programmatic navigation
    router.push("/");
  }

  return (
    <button
      type="button"
      onClick={handleSendInquiry}
      className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
    >
      Send Inquiry &amp; Return Home
    </button>
  );
}
