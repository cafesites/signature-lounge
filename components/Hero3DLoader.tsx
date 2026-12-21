"use client";

import dynamic from "next/dynamic";

// three.js is heavy — load it only in the browser, after the page is interactive.
const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });

export function Hero3DLoader() {
  return <Hero3D />;
}
