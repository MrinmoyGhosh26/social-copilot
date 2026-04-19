"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Zap, Shield } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    exact: true,
  },
  {
    href: "/dashboard/calendar",
    label: "Calendar",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },

  {
    href: "/dashboard/media",
    label: "Media Library",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
      </svg>
    ),
  },
  {
    href: "/dashboard/auto-reply",
    label: "Auto-Reply",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    href: "/dashboard/accounts",
    label: "Accounts",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>
      </svg>
    ),
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
      </svg>
    ),
  },
];

const PLAN_BADGE: Record<string, { label: string; className: string }> = {
  free: {
    label: "Free",
    className: "bg-muted text-muted-foreground",
  },
  pro: {
    label: "Pro",
    className: "bg-violet-500/15 text-violet-400 border border-violet-500/30",
  },
  business: {
    label: "Business",
    className: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  },
};

export function Sidebar({
  connectedCount,
  plan = "free",
}: {
  connectedCount: number;
  plan?: string;
}) {
  const pathname = usePathname();
  const planBadge = PLAN_BADGE[plan] ?? PLAN_BADGE.free;

  return (
    <aside className="w-56 h-screen bg-card border-r border-border flex flex-col fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="px-5 py-5 pb-2">
        <span className="text-primary font-bold text-xl tracking-tight">Social Copilot</span>
      </div>

      {/* New Post Button */}
      <div className="px-5 py-4">
        <Link
          href="/dashboard/compose"
          className="flex items-center gap-2 w-full justify-center bg-primary hover:opacity-90 text-white py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-primary/10 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Post
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const isAccounts = item.href === "/dashboard/accounts";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative ${
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              }`}
            >
              <span className={isActive ? "text-primary" : "text-muted-foreground"}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>

              {isAccounts && connectedCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary border border-primary/20">
                  {connectedCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Plan / Upgrade Section */}
      <div className="px-4 mt-auto mb-2">
        <Link
          href="/dashboard/settings/billing"
          className="group block relative"
        >
          {plan === "free" ? (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-violet-500/5 to-transparent border border-primary/20 p-4 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
                  <Zap className="h-3.5 w-3.5 fill-current" />
                </div>
                <span className="text-xs font-bold text-foreground">Unlock Pro</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed mb-3">
                Get AI captions, unlimited rules, and more.
              </p>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary group-hover:gap-2 transition-all">
                Upgrade Now
                <span className="text-sm">→</span>
              </div>
              
              {/* Decorative sparkles */}
              <div className="absolute -right-1 -bottom-1 opacity-20 group-hover:opacity-40 transition-opacity">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3L13.5 8.5L19 10L13.5 11.5L12 17L10.5 11.5L5 10L10.5 8.5L12 3Z" fill="currentColor" className="text-primary" />
                </svg>
              </div>
            </div>
          ) : (
            <div className={`flex items-center gap-3 rounded-2xl border px-3 py-3 transition-all hover:bg-accent/50 ${planBadge.className}`}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-background/50 backdrop-blur-sm border border-current/10">
                <Shield className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase font-black tracking-tight opacity-70">Membership</p>
                <p className="text-xs font-bold truncate">{planBadge.label} Plan</p>
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* User Section */}
      <div className="px-4 py-4 border-t border-border flex items-center gap-3">
        <UserButton />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground truncate italic">Connected via Clerk</p>
        </div>
      </div>
    </aside>
  );
}
