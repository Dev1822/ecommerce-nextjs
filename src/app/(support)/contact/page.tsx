import ContactActions from "@/components/ContactActions";
import Navbar from "@/components/Navbar";

export default function ContactPage() {
  return (
    <div className="flex flex-1 flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
        <div className="rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-3xl font-bold tracking-tight">Contact Us</h1>
          <p className="mt-2 text-slate-600">
            Have questions about an order or product? Reach out to our support
            team.
          </p>
          <div className="mt-6">
            <ContactActions />
          </div>
        </div>
      </main>
    </div>
  );
}
