import { CalculatorLoader } from "@/components/CalculatorLoader";
import { EXAMPLE_LINES } from "@/data/example";
import { analyseWorkload, formatUsd, formatUsdRange } from "@/lib/report";
import { ProofCards } from "@/components/ProofCards";
import { Hero } from "@/components/hero/Hero";
import { CalculatorSection, Faq, Glossary, SiteFooter } from "@/components/Sections";
import { FactsMarquee } from "@/components/FactsMarquee";
import { HowStory, type StoryData } from "@/components/HowStory";
import { RevealRoot } from "@/components/RevealRoot";
import { ScrollChrome } from "@/components/ScrollChrome";

// The receipt in the hero is computed by the real engine from the example workload, not typed in.
const example = analyseWorkload(EXAMPLE_LINES.map((e) => e.line));

// The scroll story shows the same example: its text, the first line's fields, and the real range.
const first = EXAMPLE_LINES[0].line;
const story: StoryData = {
  sample: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
  fields: [
    { label: "Model today", value: first.modelId, guessed: false },
    { label: "Requests a month", value: first.requestsPerMonth.toLocaleString("en-US"), guessed: false },
    { label: "Input tokens", value: first.inputTokens.toLocaleString("en-US"), guessed: true },
    { label: "Output tokens", value: first.outputTokens.toLocaleString("en-US"), guessed: true },
    { label: "Input that repeats", value: `${Math.round(first.cachedPrefixShare * 100)}%`, guessed: true },
  ],
  range: formatUsdRange(example.savingsLow * 12, example.savingsHigh * 12),
  share: example.savingsHigh / example.currentMonthly,
};

export default function Home() {
  const receipt = (
    <aside
      aria-label="Example report"
      className="rise w-full max-w-sm -rotate-1 rounded-sm border border-line bg-card p-6 text-ink shadow-[6px_6px_0_rgba(244,239,228,0.18)]"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-muted">Example workload</p>
      <p className="mt-1 text-sm text-muted">A support bot and a nightly tagging job, both on GPT-4o.</p>
      <div className="mt-4 flex items-end text-sm">
        <span>Today</span>
        <span className="leader" />
        <span className="font-mono">{formatUsd(example.currentMonthly)}/mo</span>
      </div>
      <div className="flex items-end text-sm">
        <span>Trimmed</span>
        <span className="leader" />
        <span className="font-mono">{formatUsd(example.currentMonthly - example.savingsHigh)}/mo</span>
      </div>
      <div className="mt-3 border-t-2 border-ink pt-3">
        <p className="text-sm text-muted">Saved in a year</p>
        <p className="font-mono text-3xl font-semibold text-accent sm:text-4xl">{formatUsdRange(example.savingsLow * 12, example.savingsHigh * 12)}</p>
      </div>
    </aside>
  );

  return (
    <>
      <RevealRoot />
      <ScrollChrome />
      <Hero receipt={receipt} />
      <FactsMarquee />
      <main id="main">
        <HowStory data={story} />
        <ProofCards report={example} />
        <CalculatorSection>
          <CalculatorLoader />
        </CalculatorSection>
        <Glossary />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
