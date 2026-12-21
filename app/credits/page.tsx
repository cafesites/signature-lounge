import type { Metadata } from "next";
import Link from "next/link";
import credits from "@/lib/photo-credits.json";

export const metadata: Metadata = { title: "Photo credits — Signature Lounge" };

// Attribution for the openly licensed food photos (Wikimedia Commons) used on the menu.
export default function Credits() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <Link href="/" className="text-sm font-bold text-gold hover:underline">
        ← Back to menu
      </Link>
      <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">Photo credits</h1>
      <p className="mt-3 text-cream/70">
        Food photos are from Wikimedia Commons and used under their Creative Commons / public-domain licences. Thank you
        to the photographers.
      </p>
      <ul className="mt-8 space-y-3 text-sm">
        {credits.map((c) => (
          <li key={c.page} className="glass rounded-2xl p-4">
            <a href={c.page} target="_blank" rel="noopener noreferrer" className="font-bold text-gold-hi hover:underline">
              {c.title}
            </a>
            <p className="text-cream/60">
              by {c.artist} · {c.license}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
