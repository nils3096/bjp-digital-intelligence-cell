import { useEffect } from "react";
import { useDesk } from "./deskStore";

/** Scroll-driven progress + reveal-on-scroll (Apple-style polish, no heavy 3D). */
export function DeskEffects() {
  const { pg, introBlocking, session } = useDesk();

  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".desk-scroll-progress");
    if (!bar) return;

    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const p = Math.min(1, Math.max(0, doc.scrollTop / max));
      bar.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pg]);

  useEffect(() => {
    if (introBlocking) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.querySelector(".desk-app-wrap");
    if (!root) return;

    const markVisible = (el: Element) => el.classList.add("is-in");

    if (reduce) {
      root.querySelectorAll(".desk-reveal").forEach(markVisible);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) markVisible(e.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    const wire = () => {
      root.querySelectorAll(".desk-reveal:not(.is-in)").forEach((el) => {
        obs.observe(el);
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
          markVisible(el);
        }
      });
    };
    wire();
    const t = window.setTimeout(wire, 80);
    const tLate = window.setTimeout(wire, 320);

    return () => {
      window.clearTimeout(t);
      window.clearTimeout(tLate);
      obs.disconnect();
    };
  }, [introBlocking, pg, session]);

  return null;
}