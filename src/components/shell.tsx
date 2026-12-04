import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/actions/auth";
import type { Locale } from "@/db/schema";
import { config } from "@/lib/config";
import { translator } from "@/lib/i18n";
import type { Viewer } from "@/lib/session";
import { LocaleSwitch } from "./locale-switch";
import { NavLinks } from "./nav-links";

export function Shell({ viewer, locale, children }: { viewer: Viewer | null; locale: Locale; children: React.ReactNode }) {
  const tr = translator(locale);
  const links: { href: string; label: string }[] = [];
  if (viewer?.memberships.some((m) => m.role === "specialist")) links.push({ href: "/workspace", label: tr("nav.workspace") });
  if (viewer?.isCaregiver) links.push({ href: "/family", label: tr("nav.family") });
  if (viewer?.memberships.some((m) => m.role === "director")) links.push({ href: "/centre", label: tr("nav.centre") });
  if (viewer?.isPlatformAdmin) links.push({ href: "/admin", label: tr("nav.admin") });
  if (viewer) links.push({ href: "/community", label: tr("nav.community") });
  links.push({ href: "/guide", label: tr("nav.guide") }, { href: "/directory", label: tr("nav.directory") }, { href: "/data-promise", label: tr("nav.data") });

  return (
    <>
      <a className="skip" href="#main">{tr("nav.skip")}</a>
      {config.demoMode && <div className="demo-band">{tr("demo.banner")}</div>}
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand" aria-label="AutiVibe">
            <span className="brand-mark">Auti<span>Vibe</span></span>
          </Link>
          <NavLinks links={links} />
          <div className="topbar-tools">
            <Suspense fallback={null}>
              <LocaleSwitch current={locale} />
            </Suspense>
            {viewer ? (
              <>
                <Link href="/settings" className="btn ghost small">{viewer.user.name.split(" ")[0]}</Link>
                <form action={signOut}>
                  <button className="btn secondary small" type="submit">{tr("nav.signout")}</button>
                </form>
              </>
            ) : (
              <Link href="/login" className="btn small">{tr("nav.signin")}</Link>
            )}
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
    </>
  );
}
