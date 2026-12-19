"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useBooleanSystem } from "@/components/BooleanContext";

interface BooleanScrambleTextProps {
  text: string;
  highlight?: string;
  className?: string;
  durationMs?: number;
}

/**
 * Scroll-triggered character decoder using the active matrix glyph pair.
 */
export default function BooleanScrambleText({
  text,
  highlight,
  className,
  durationMs = 760,
}: BooleanScrambleTextProps) {
  const { symbols, reducedMotion, symbolMode } = useBooleanSystem();
  const rootRef = useRef<HTMLSpanElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    if (!hasEntered || reducedMotion) return;

    let rafId = 0;
    const start = performance.now();
    const chars = Array.from(text);

    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const settledCount = Math.floor(progress * chars.length);

      let next = "";
      for (let i = 0; i < chars.length; i += 1) {
        const ch = chars[i];
        if (ch === " " || ch === "\n" || ch === "." || ch === "," || ch === "—") {
          next += ch;
        } else if (i < settledCount || progress >= 1) {
          next += ch;
        } else {
          const step = Math.floor(elapsed / 40 + i * 1.7);
          next += step % 2 === 0 ? symbols.on : symbols.off;
        }
      }
      setDisplayText(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [hasEntered, reducedMotion, text, durationMs, symbols.on, symbols.off, symbolMode]);

  const effectiveText = reducedMotion || !hasEntered ? text : displayText;

  const segments = useMemo(() => {
    if (!highlight) return { before: effectiveText, highlighted: "", after: "" };
    const idx = text.indexOf(highlight);
    if (idx === -1) return { before: effectiveText, highlighted: "", after: "" };
    return {
      before: effectiveText.slice(0, idx),
      highlighted: effectiveText.slice(idx, idx + highlight.length),
      after: effectiveText.slice(idx + highlight.length),
    };
  }, [effectiveText, highlight, text]);

  return (
    <span ref={rootRef} className={className} aria-label={text}>
      {segments.highlighted ? (
        <>
          {segments.before}
          <span className="boolean-highlight-box">{segments.highlighted}</span>
          {segments.after}
        </>
      ) : (
        effectiveText
      )}
    </span>
  );
}
