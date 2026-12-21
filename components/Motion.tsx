"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Page-wide GSAP choreography: hero intro, scroll reveals, scroll-velocity marquee, magnetic buttons.
// Elements opt in with data attributes (data-hero, data-char, data-reveal, data-marquee, data-magnetic).
export function Motion() {
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // content simply stays visible and static

    // Only hide reveal targets once JS is running, so no-JS visitors still see everything.
    document.documentElement.classList.add("js-motion");

    const ctx = gsap.context(() => {
      // hero intro
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-char]", { yPercent: 115, rotate: 6, duration: 1, stagger: 0.035 })
        .from("[data-hero]", { y: 36, opacity: 0, duration: 0.9, stagger: 0.1 }, "-=0.6");

      // scroll reveals (batched so 90+ cards stay cheap). Only elements present NOW are "armed";
      // anything rendered later (search results, re-mounted sections) is simply visible.
      document.querySelectorAll("[data-reveal]").forEach((e) => e.setAttribute("data-armed", ""));
      ScrollTrigger.batch("[data-armed]", {
        start: "top 90%",
        once: true,
        onEnter: (els) => {
          gsap.fromTo(
            els,
            { y: 40, opacity: 0, scale: 0.96 },
            { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity" },
          );
          els.forEach((e) => e.removeAttribute("data-armed"));
        },
      });

      // marquee that speeds up with scroll velocity
      const track = document.querySelector("[data-marquee]");
      if (track) {
        const loop = gsap.to(track, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          onUpdate: (self) => {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6);
            gsap.to(loop, { timeScale: boost, duration: 0.2, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: "auto" });
          },
        });
      }

      // big section emoji drift (subtle parallax)
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((n) =>
        gsap.fromTo(n, { y: 20 }, { y: -20, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: true } }),
      );

      // magnetic CTA buttons (fine pointers only)
      if (window.matchMedia("(pointer: fine)").matches) {
        gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((b) => {
          const xTo = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" });
          const yTo = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
          b.addEventListener("pointermove", (e) => {
            const r = b.getBoundingClientRect();
            xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
            yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
          });
          b.addEventListener("pointerleave", () => {
            xTo(0);
            yTo(0);
          });
        });
      }
    });

    return () => {
      ctx.revert();
      document.documentElement.classList.remove("js-motion");
    };
  }, []);

  return null;
}
