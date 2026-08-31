"use client";

import type { ReactNode } from "react";
import { useAuth } from "../../auth-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();

  return (
    <div className="dash-root">
      {/* Sidebar */}
      <aside className="dash-sidebar" aria-label="Sidebar navigation">
        <div className="dash-sidebar-top">
          <a href="/" className="dash-logo" aria-label="EviChain home">
            <span className="brand-mark" aria-hidden="true">E</span>
            <span className="dash-logo-name">EviChain</span>
          </a>

          <nav className="dash-nav" aria-label="Main navigation">
            {[
              { href: "/",            icon: "⊞", label: "Dashboard" },
              { href: "/evidence",    icon: "◈", label: "Evidence" },
              { href: "/cases",       icon: "▣", label: "Cases" },
              { href: "/audit",       icon: "≡", label: "Audit logs" },
              { href: "/reports",     icon: "↗", label: "Reports" },
              { href: "/verify",      icon: "✓", label: "Verify" },
              { href: "/notifications", icon: "◉", label: "Notifications" },
            ].map(({ href, icon, label }) => (
              <a key={href} href={href} className="dash-nav-item" aria-label={label}>
                <span className="dash-nav-icon" aria-hidden="true">{icon}</span>
                <span className="dash-nav-label">{label}</span>
              </a>
            ))}

            {user?.role === "Administrator" && (
              <a href="/admin" className="dash-nav-item" aria-label="Admin">
                <span className="dash-nav-icon" aria-hidden="true">⚙</span>
                <span className="dash-nav-label">Admin</span>
              </a>
            )}
          </nav>
        </div>

        {/* User footer with profile link */}
        {user && (
          <div className="dash-sidebar-footer">
            <a
              href="/profile"
              className="dash-user-link"
              aria-label={`Go to profile — ${user.name}`}
            >
              <div className="dash-user-avatar" aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="dash-user-info">
                <span className="dash-user-name">{user.name}</span>
                <span className="dash-user-role">{user.role}</span>
              </div>
              <span className="dash-user-arrow" aria-hidden="true">→</span>
            </a>
            <button
              className="dash-signout"
              onClick={signOut}
              aria-label="Sign out"
              title="Sign out"
            >
              ⏻
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="dash-content">
        {children}
      </main>
    </div>
  );
}
