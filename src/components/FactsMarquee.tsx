import { MODELS } from "@/data/models";

// A slow ticker of facts that are all true of this repository, not marketing claims. The list is
// rendered twice so the loop is seamless; the second copy is hidden from screen readers.
const PROVIDERS = new Set(MODELS.map((m) => m.provider)).size;
const RATED = MODELS.filter((m) => m.tier !== undefined).length;
const FACTS = [
  `${MODELS.length} priced models`,
  `${PROVIDERS} provider groups`,
  `${RATED} with a sourced quality tier`,
  "Prices read 15 December 2026",
  "The calculation never calls an AI",
  "Your prompts stay in your browser",
  "Savings shown as a range",
  "Every number shows its working",
];

export function FactsMarquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {FACTS.map((f) => (
        <li key={f} className="flex items-center gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-widest text-muted">
          {f}
          <span className="size-1 rounded-full bg-accent" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden border-y border-line bg-card/50 py-4" role="region" aria-label="Facts about Tokentrim">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
