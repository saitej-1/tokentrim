import type { Metadata } from "next";
import Link from "next/link";
import { ForgetForm } from "@/components/ForgetForm";

export const metadata: Metadata = { title: "Delete my data | Tokentrim", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const token = typeof t === "string" && /^[a-f0-9]{64}$/.test(t) ? t : undefined;
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-20">
      <h1 className="font-display text-3xl font-semibold">Delete my data</h1>
      <p className="mt-3 text-muted">
        {token
          ? "This removes your email and anything you typed into the sign-up form. It cannot be undone. Shared report links keep working, because they never held your details."
          : "Enter the email you used. We will send you a link that lets you delete everything we hold about it."}
      </p>
      <div className="mt-6"><ForgetForm token={token} /></div>
      <p className="mt-8 text-sm"><Link className="underline" href="/privacy">What we store</Link> · <Link className="underline" href="/">Back to Tokentrim</Link></p>
    </main>
  );
}
