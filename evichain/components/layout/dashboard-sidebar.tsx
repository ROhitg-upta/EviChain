"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Logo } from "@/components/layout/logo";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Control center", icon: "◧" },
  { href: "/cases", label: "Case intelligence", icon: "▤" },
  { href: "/verify", label: "Public verify", icon: "◎" },
];

const secondary = [
  { href: "/", label: "Marketing site" },
  { href: "/about", label: "About" },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3 lg:hidden">
        <Logo tagline="Control center" />
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Toggle dashboard navigation"
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-300 text-slate-700"
        >
          <span aria-hidden>{open ? "✕" : "☰"}</span>
        </button>
      </div>

      <aside
        className={cn(
          "shrink-0 border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-r",
          open ? "block border-b" : "hidden lg:block",
        )}
      >
        <div className="hidden px-5 py-6 lg:block">
          <Logo tagline="Control center" />
        </div>

        <nav className="flex flex-col gap-1 px-3 py-4">
          {nav.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700",
                )}
              >
                <span aria-hidden className="text-base">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-2 border-t border-slate-200 px-3 py-4">
          {secondary.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-slate-500 transition hover:text-emerald-700"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="px-5 py-4 lg:absolute lg:bottom-0 lg:w-64">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">
              {user?.name ?? "Current operator"}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role ?? "Demo session"}
            </p>
            {user && (
              <button
                type="button"
                onClick={signOut}
                className="mt-3 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
