"use client";

import dynamic from "next/dynamic";

// Loaded after the page is interactive, so the cubes never delay the headline.
export const ParticleLoader = dynamic(() => import("./CubeField"), { ssr: false });
