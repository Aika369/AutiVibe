"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminTabs({ tabs }: { tabs: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Platform sections">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={(t.href === "/admin" ? path === t.href : path.startsWith(t.href)) ? "page" : undefined}>{t.label}</Link>
      ))}
    </nav>
  );
}
