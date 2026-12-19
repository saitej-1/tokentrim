import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy | Tokentrim" };

export default function Page() {
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-20">
      <h1 className="font-display text-3xl font-semibold">Privacy, in plain words</h1>
      <ul className="mt-6 list-disc space-y-3 pl-5">
        <li><strong>What you type in the form stays in your browser.</strong> We do not save it.</li>
        <li>If you ask for the AI to read a description, that text is sent once to an AI service (Google Gemini, on its free tier, or Anthropic) to fill the form. It is not stored by us. Do not type anything private: on the free tier, Google may use what it receives to improve its products. If you would rather not, skip the box and fill in the form yourself.</li>
        <li>If you ask for a report by email, we store your email, plus the company, role and spend range if you typed them, and a link to your report.</li>
        <li>We keep that for at most 12 months. You can delete it any time.</li>
        <li>Shared report links hold models and volumes only. They never hold your email or company.</li>
        <li>No accounts, no passwords, no advertising cookies.</li>
      </ul>
      <p className="mt-8"><Link className="font-semibold underline" href="/forget">Delete my data</Link> · <Link className="underline" href="/">Back to Tokentrim</Link></p>
    </main>
  );
}
