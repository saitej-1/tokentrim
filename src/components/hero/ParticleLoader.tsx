"use client";

import dynamic from "next/dynamic";

// Loaded after the page is interactive, so the particles never delay the headline.
export const ParticleLoader = dynamic(() => import("./ParticleField"), { ssr: false });
