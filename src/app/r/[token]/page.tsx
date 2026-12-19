import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/ResultsView";
import { analyseWorkload, formatUsd, formatUsdRange } from "@/lib/report";
import { decodeWorkload } from "@/lib/share";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const lines = decodeWorkload(token);
  if (!lines) return { title: "Report not found" };
  const r = analyseWorkload(lines);
  const title =
    r.savingsHigh >= 1
      ? `Could save ${formatUsdRange(r.savingsLow * 12, r.savingsHigh * 12)} a year on AI costs`
      : "An AI cost report: already efficient";
  const description = `From ${formatUsd(r.currentMonthly)} to ${formatUsd(r.currentMonthly - r.savingsHigh)} a month at best. See what changes and why, with sources.`;
  return {
    title,
    description,
    // Shared reports are private-ish pages, not something to index.
    robots: { index: false },
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description, images: [`/r/${token}/opengraph-image`] },
  };
}

export default async function SharedReport({ params }: Props) {
  const { token } = await params;
  const lines = decodeWorkload(token);
  if (!lines) notFound();
  const report = analyseWorkload(lines);

  return (
    <main id="main" className="mx-auto w-full max-w-5xl px-5 py-10">
      <p className="font-display text-lg font-semibold">
        <Link href="/">Tokentrim</Link>
      </p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">An AI cost report</h1>
      <p className="mt-2 text-sm text-muted">
        Shared publicly. It shows models, volumes and savings only: no email, no company name.
      </p>
      <h2 className="sr-only">Results</h2>
      <div className="mt-8">
        <ResultsView report={report} />
      </div>
      <div className="mt-10 rounded-2xl border border-accent bg-accent-soft p-6">
        <p className="font-display text-xl font-semibold">Is your bill next?</p>
        <p className="mt-1 text-sm">Describe your own workload and get a report like this in a minute. It is free.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white">
          Trim my bill
        </Link>
      </div>
    </main>
  );
}
