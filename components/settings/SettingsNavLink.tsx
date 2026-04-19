"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, Bell, User } from "lucide-react";

const ICONS = {
  profile: User,
  notifications: Bell,
  billing: CreditCard,
};

interface SettingsNavLinkClientProps {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
  exact?: boolean;
}

export function SettingsNavLinkClient({
  href,
  label,
  icon,
  exact,
}: SettingsNavLinkClientProps) {
  const pathname = usePathname();
  const Icon = ICONS[icon];
  
  const isActive = exact
    ? pathname === href
    : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-all -mb-px
        ${
          isActive
            ? "border-primary text-primary"
            : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
        }
      `}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}
