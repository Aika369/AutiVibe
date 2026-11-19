"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function FamilyTabs({ tabs }: { tabs: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="tabs no-print" aria-label="Sections">
      {tabs.map((t, i) => (
        <Link key={t.href} href={t.href} aria-current={(i === 0 ? path === t.href : path.startsWith(t.href)) ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
