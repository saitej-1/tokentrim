import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Email confirmation", robots: { index: false } };

export default async function Verified({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const ok = (await searchParams).status === "ok";
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-24">
      <h1 className="font-display text-3xl font-semibold">{ok ? "Email confirmed" : "That link did not work"}</h1>
      <p className="mt-3 text-muted">
        {ok
          ? "Thanks. You are on the list, and we will use this address only for what you signed up for."
          : "It may have expired or already been used. If you still want updates, submit the form again."}
      </p>
      <Link href="/" className="mt-6 inline-block underline">
        Back to Tokentrim
      </Link>
    </main>
  );
}
