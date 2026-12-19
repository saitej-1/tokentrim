"use client";

import { Fragment, useRef } from "react";
import { ParticleLoader } from "./ParticleLoader";

const HEADLINE = "Find out what your LLM bill should be.".split(" ");

// The only client part of the hero is the ref the particle canvas listens on.
// The headline, copy and receipt render on the server.
export function Hero({ receipt }: { receipt: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} aria-labelledby="hero-h" className="relative mx-3 mt-3 overflow-hidden rounded-3xl bg-ink text-paper sm:mx-5 sm:mt-5">
      <ParticleLoader hostRef={ref} />
      <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-accent/30 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-6xl px-5 pb-10 pt-6 sm:px-8">
        <nav className="flex items-center justify-between text-sm">
          <span className="font-display text-lg font-semibold">Tokentrim</span>
          <a href="#how" className="rounded px-2 py-1 text-paper/70 transition-colors hover:text-paper">
            How it works
          </a>
        </nav>

        <div className="grid gap-12 py-14 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-paper/20 px-3 py-1 font-mono text-xs uppercase tracking-widest text-paper/80">
              <span className="pulse-dot size-1.5 rounded-full bg-[#3fd6a0]" aria-hidden="true" />
              Free · No login · Sourced prices
            </p>
            <h1 id="hero-h" className="mt-6 font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">
              {HEADLINE.map((word, i) => (
                <Fragment key={i}>
                  <span className="word" style={{ animationDelay: `${i * 70}ms` }}>
                    {word}
                  </span>{" "}
                </Fragment>
              ))}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-paper/75">
              Describe your AI workload in plain English. See what cheaper models, caching and batching would save you,
              in seconds, with sources.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#calculator"
                className="rounded-full bg-paper px-7 py-3 text-base font-semibold text-ink transition-colors hover:bg-[#3fd6a0]"
              >
                Trim my bill
              </a>
              <a href="#how" className="text-sm text-paper/80 underline underline-offset-4 hover:text-paper">
                See how it works
              </a>
            </div>
          </div>
          <div className="lg:justify-self-end">{receipt}</div>
        </div>

        <p className="border-t border-paper/15 pt-5 text-xs text-paper/60">
          Prices read from the official pages of Anthropic, OpenAI, Google, Mistral, DeepSeek and DeepInfra on 15
          December 2026.
        </p>
      </div>
    </section>
  );
}
