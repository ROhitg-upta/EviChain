"use client";

import { useEffect, useMemo, useState } from "react";

const SAMPLE_HASH =
  "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";

const HEX = "0123456789abcdef";

const timeline = [
  { action: "Registered", actor: "A. Sharma", note: "Fingerprint recorded" },
  { action: "Transferred", actor: "R. Gupta", note: "Secure review vault" },
  { action: "Verified", actor: "Auditor", note: "SHA-256 match" },
];

function scramble(target: string, revealed: number) {
  let out = "";

  for (let index = 0; index < target.length; index += 1) {
    out +=
      index < revealed
        ? target[index]
        : HEX[Math.floor(Math.random() * HEX.length)];
  }

  return out;
}

/**
 * Hero visual: streams a file into a SHA-256 digest and then into a custody
 * timeline, so the value proposition is visible before any copy is read.
 */
export function HashDemo() {
  const [revealed, setRevealed] = useState(0);
  const [steps, setSteps] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      const frame = window.requestAnimationFrame(() => {
        setRevealed(SAMPLE_HASH.length);
        setSteps(timeline.length);
      });

      return () => window.cancelAnimationFrame(frame);
    }

    const interval = window.setInterval(() => {
      setRevealed((value) =>
        value >= SAMPLE_HASH.length ? value : value + 2,
      );
    }, 55);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (revealed < SAMPLE_HASH.length) return;

    const timers = timeline.map((_, index) =>
      window.setTimeout(() => setSteps(index + 1), 320 * (index + 1)),
    );

    return () => timers.forEach(window.clearTimeout);
  }, [revealed]);

  const done = revealed >= SAMPLE_HASH.length;
  const digest = useMemo(
    () => (done ? SAMPLE_HASH : scramble(SAMPLE_HASH, revealed)),
    [done, revealed],
  );

  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-6 rounded-[2.5rem] bg-emerald-400/20 blur-3xl"
      />

      <div className="relative rounded-3xl border border-white/15 bg-slate-900/70 p-6 shadow-2xl shadow-emerald-950/40 backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[0.2em] text-emerald-300 uppercase">
            Live integrity check
          </span>
          <span className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            in your browser
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-lg text-emerald-300">
            ▶
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              incident-video-042.mp4
            </p>
            <p className="text-xs text-slate-400">Video · 284 MB · EV-2048</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4">
          <p className="text-[11px] font-bold tracking-[0.2em] text-slate-400 uppercase">
            SHA-256 fingerprint
          </p>
          <code className="mt-2 block font-mono text-[12px] leading-5 break-all text-emerald-300">
            {digest}
          </code>
        </div>

        <ol className="mt-4 space-y-2">
          {timeline.map((event, index) => (
            <li
              key={event.action}
              className={`flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition duration-500 ${
                index < steps
                  ? "translate-y-0 opacity-100"
                  : "translate-y-2 opacity-0"
              }`}
            >
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/20 text-[11px] text-emerald-300">
                ✓
              </span>
              <div>
                <p className="text-sm font-semibold text-white">
                  {event.action}
                </p>
                <p className="text-xs text-slate-400">
                  {event.actor} · {event.note}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
