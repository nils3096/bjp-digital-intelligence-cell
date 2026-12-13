import { useEffect, useState, type SVGTextElementAttributes } from "react";

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

export function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduce;
}

/** 0 → 1 ease progress for bar fills and similar. */
export function useBarFillProgress(
  enabled = true,
  options?: { durationMs?: number; delayMs?: number; resetKey?: string },
) {
  const durationMs = options?.durationMs ?? 900;
  const delayMs = options?.delayMs ?? 0;
  const resetKey = options?.resetKey ?? "default";
  const reduceMotion = usePrefersReducedMotion();
  const [t, setT] = useState(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!enabled) {
      setT(0);
      return;
    }
    if (reduceMotion) {
      setT(1);
      return;
    }
    setT(0);
    let raf = 0;
    const t0 = performance.now() + delayMs;
    const frame = (now: number) => {
      if (now < t0) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const p = Math.min(1, (now - t0) / durationMs);
      setT(easeOutCubic(p));
      if (p < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [enabled, durationMs, delayMs, reduceMotion, resetKey]);

  return t;
}

export function useTypewriterText(
  text: string,
  options?: { charMs?: number; delayMs?: number; enabled?: boolean },
) {
  const charMs = options?.charMs ?? 30;
  const delayMs = options?.delayMs ?? 0;
  const enabled = options?.enabled !== false;
  const reduceMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reduceMotion ? text : "");

  useEffect(() => {
    if (!enabled) {
      setVisible("");
      return;
    }
    if (reduceMotion) {
      setVisible(text);
      return;
    }
    setVisible("");
    let interval = 0;
    const startTimer = window.setTimeout(() => {
      let i = 0;
      interval = window.setInterval(() => {
        i += 1;
        setVisible(text.slice(0, i));
        if (i >= text.length) window.clearInterval(interval);
      }, charMs);
    }, delayMs);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(interval);
    };
  }, [text, charMs, delayMs, enabled, reduceMotion]);

  return visible;
}

type TypewriterProps = {
  text: string;
  charMs?: number;
  delayMs?: number;
  enabled?: boolean;
  className?: string;
};

export function TypewriterText({ text, charMs, delayMs, enabled, className }: TypewriterProps) {
  const visible = useTypewriterText(text, { charMs, delayMs, enabled });
  return (
    <span className={className} aria-label={text}>
      {visible}
    </span>
  );
}

type SvgProps = TypewriterProps &
  Omit<SVGTextElementAttributes<SVGTextElement>, "children">;

export function TypewriterSvgText({
  text,
  charMs,
  delayMs,
  enabled,
  className,
  ...rest
}: SvgProps) {
  const visible = useTypewriterText(text, { charMs, delayMs, enabled });
  return (
    <text className={className} aria-label={text} {...rest}>
      {visible}
    </text>
  );
}