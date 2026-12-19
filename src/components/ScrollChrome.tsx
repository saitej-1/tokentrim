"use client";

import { useEffect, useRef, useState } from "react";
import { Spotlight } from "@/components/Spotlight";

// Three small page-level touches: a reading-progress bar, a floating call to action once the hero
// has scrolled away, and the card spotlight.
export function ScrollChrome() {
  const bar = useRef<HTMLDivElement>(null);
  const [showCta, setShowCta] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.current?.style.setProperty("--p", String(max > 0 ? window.scrollY / max : 0));
        const calc = document.getElementById("calculator");
        const past = window.scrollY > window.innerHeight * 0.8;
        const inCalc = !!calc && calc.getBoundingClientRect().top < window.innerHeight * 0.6;
        setShowCta(past && !inCalc);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <Spotlight />
      <div ref={bar} className="progress-bar" aria-hidden="true" />
      <a href="#calculator" className={`float-cta ${showCta ? "float-cta-on" : ""}`} tabIndex={showCta ? 0 : -1}>
        Trim my bill
      </a>
    </>
  );
}
