import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  tagline = "Evidence integrity network",
  tone = "light",
}: {
  href?: string;
  tagline?: string;
  tone?: "light" | "dark";
}) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-lg font-black text-white">
        E
      </span>
      <span className="leading-tight">
        <strong
          className={cn(
            "block text-base font-extrabold tracking-tight",
            tone === "dark" ? "text-white" : "text-slate-900",
          )}
        >
          EviChain
        </strong>
        <small
          className={cn(
            "block text-xs",
            tone === "dark" ? "text-slate-300" : "text-slate-500",
          )}
        >
          {tagline}
        </small>
      </span>
    </Link>
  );
}
