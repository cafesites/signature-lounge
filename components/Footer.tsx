import Image from "next/image";
import { RESTAURANT } from "@/lib/config";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-white/10 bg-coal pb-32 pt-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="font-display text-4xl font-extrabold leading-none sm:text-6xl">
          Hungry yet? <span className="text-gold-grad">Same.</span>
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div className="glass rounded-3xl p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold/80">Order line</p>
            <a
              href={`https://wa.me/${RESTAURANT.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block font-display text-2xl font-extrabold hover:text-gold-hi"
            >
              {RESTAURANT.displayPhone}
            </a>
            <p className="mt-1 text-sm text-cream/70">Tap to chat on WhatsApp</p>
          </div>
          <div className="glass rounded-3xl p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold/80">Good to know</p>
            <p className="mt-2 text-lg font-bold">Parcel charges extra</p>
            <p className="mt-1 text-sm text-cream/70">We confirm the final total with you on WhatsApp.</p>
          </div>
          <div className="glass rounded-3xl p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold/80">Thank you</p>
            <p className="mt-2 font-display text-lg font-bold italic text-gold-hi">
              Your presence makes us happy, and your satisfaction inspires us to serve you better every day.
            </p>
          </div>
        </div>
        <Image src="/logo.png" alt={`${RESTAURANT.name} — ${RESTAURANT.tagline}`} width={660} height={221} className="mt-12 h-auto w-64 sm:w-80" />
        <p className="mt-6 text-sm text-cream/60">
          © {new Date().getFullYear()} {RESTAURANT.name} · {RESTAURANT.tagline} ·{" "}
          <a href="/credits" className="inline-block py-2 underline underline-offset-4 hover:text-cream/70">
            Photo credits
          </a>
        </p>
      </div>
    </footer>
  );
}
