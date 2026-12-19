"use client";

import { useEffect, useRef, useState } from "react";

export interface StoryData {
  sample: string;
  fields: { label: string; value: string; guessed: boolean }[];
  range: string;
  /** Saving as a share of today's bill, 0 to 1, drawn as cubes. */
  share: number;
}

const STEPS = [
  { n: "01", t: "Describe it", d: "Type how you use LLMs, in your own words. AI turns it into a form, and marks every number it had to guess." },
  { n: "02", t: "Check the numbers", d: "Fix anything that is off. Nothing is calculated until you say so, and the calculation never calls an AI." },
  { n: "03", t: "Trim and share", d: "Get a per-line breakdown, the top three model options and a link you can send, with no email or company in it." },
];

// A pinned stage on the left changes as each step scrolls past on the right.
export function HowStory({ data }: { data: StoryData }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.getAttribute("data-i")));
      },
      { rootMargin: "-40% 0px -40% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const cubes = Math.max(1, Math.round(data.share * 20));
  const pane = (i: number) =>
    `absolute inset-0 p-5 transition-[opacity,transform] duration-500 [transition-timing-function:var(--ease-expo)] motion-reduce:transition-none ${
      active === i ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
    }`;

  return (
    <section id="how" aria-labelledby="how-h" className="mx-auto w-full max-w-6xl scroll-mt-6 px-5 py-20 sm:px-8">
      <h2 id="how-h" className="max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-5xl">
        Three steps, no spreadsheet.
      </h2>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div
            className="relative h-72 overflow-hidden rounded-2xl border border-line bg-card shadow-[6px_6px_0_rgba(29,27,23,0.08)]"
            aria-hidden="true"
          >
            <div className={pane(0)}>
              <p className="font-mono text-xs uppercase tracking-widest text-muted">You type</p>
              <p className="mt-3 text-sm leading-relaxed">
                {data.sample}
                <span className="caret ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-ink" />
              </p>
            </div>
            <div className={pane(1)}>
              <p className="font-mono text-xs uppercase tracking-widest text-muted">You check</p>
              <ul className="mt-3 space-y-2 text-sm">
                {data.fields.map((f) => (
                  <li key={f.label} className="flex items-center gap-2">
                    <span className="w-36 text-muted">{f.label}</span>
                    <span className="font-mono">{f.value}</span>
                    {f.guessed && (
                      <span className="rounded-full bg-warn-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warn">
                        guessed
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className={pane(2)}>
              <p className="font-mono text-xs uppercase tracking-widest text-muted">You get</p>
              <p className="mt-3 font-mono text-3xl font-semibold text-accent">{data.range}</p>
              <p className="text-sm text-muted">possible savings a year</p>
              <div className="mt-5 flex flex-wrap gap-[3px]">
                {Array.from({ length: 20 }, (_, i) => (
                  <span
                    key={i}
                    className={`size-3 rounded-[2px] transition-colors duration-500 ${active === 2 && i < cubes ? "bg-accent" : "bg-line"}`}
                    style={{ transitionDelay: `${i * 35}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 font-mono text-xs text-muted" aria-hidden="true">
            Step {active + 1} of {STEPS.length}
          </p>
        </div>

        <ol className="space-y-24 lg:space-y-40 lg:pb-24 lg:pt-4">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              data-i={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={`border-t-2 pt-5 transition-colors duration-500 ${active === i ? "border-accent" : "border-ink/20"}`}
            >
              <span className="font-mono text-sm text-accent">{s.n}</span>
              <h3 className="mt-2 font-display text-2xl font-semibold">{s.t}</h3>
              <p className="mt-2 text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
