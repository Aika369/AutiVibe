import Link from "next/link";
import { count, eq, gte } from "drizzle-orm";
import { getDb } from "@/db/client";
import { aiRuns, children, communityComments, communityPosts, communityProfiles, communityReports, organizations, safetyIncidents, specialistProfiles } from "@/db/schema";
import { ACTIVITIES } from "@/content/activities";
import { STAGES } from "@/content/pathway";
import { requirePlatformAdmin } from "@/lib/access";
import { config } from "@/lib/config";
import { translator } from "@/lib/i18n";

export default async function AdminOverview() {
  const admin = await requirePlatformAdmin();
  const tr = translator(admin.user.locale);
  const db = await getDb();
  const since = new Date(Date.now() - 30 * 86_400_000);
  const n = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
  const [openIncidents, pendingOrgs, pendingSpecialists, activeChildren, runs, blocked] = await Promise.all([
    n(db.select({ n: count() }).from(safetyIncidents).where(eq(safetyIncidents.status, "open"))),
    n(db.select({ n: count() }).from(organizations).where(eq(organizations.verificationStatus, "pending"))),
    n(db.select({ n: count() }).from(specialistProfiles).where(eq(specialistProfiles.verificationStatus, "pending"))),
    n(db.select({ n: count() }).from(children).where(eq(children.status, "active"))),
    n(db.select({ n: count() }).from(aiRuns).where(gte(aiRuns.createdAt, since))),
    n(db.select({ n: count() }).from(safetyIncidents).where(eq(safetyIncidents.kind, "ai_output_blocked"))),
  ]);
  const [heldPosts, heldComments, openReports, pendingMentors] = await Promise.all([
    n(db.select({ n: count() }).from(communityPosts).where(eq(communityPosts.status, "held"))),
    n(db.select({ n: count() }).from(communityComments).where(eq(communityComments.status, "held"))),
    n(db.select({ n: count() }).from(communityReports).where(eq(communityReports.status, "open"))),
    n(db.select({ n: count() }).from(communityProfiles).where(eq(communityProfiles.mentorStatus, "pending"))),
  ]);
  const modQueue = heldPosts + heldComments + openReports + pendingMentors;
  const draftContent = ACTIVITIES.filter((a) => a.review.status !== "reviewed").length + STAGES.filter((s) => s.review.status !== "reviewed").length;

  const tiles = [
    { label: tr("admin.tab.safety"), value: openIncidents, href: "/admin/safety", warn: openIncidents > 0, sub: tr("istatus.open") },
    { label: tr("admin.tab.verification"), value: pendingOrgs + pendingSpecialists, href: "/admin/verification", warn: pendingOrgs + pendingSpecialists > 0, sub: tr("ver.pending") },
    { label: tr("admin.tab.community"), value: modQueue, href: "/admin/community", warn: modQueue > 0, sub: tr("mod.queue") },
    { label: tr("admin.content.due"), value: draftContent, href: "/admin/content", warn: draftContent > 0, sub: tr("admin.tab.content") },
    { label: tr("admin.tab.ai"), value: runs, href: "/admin/ai", warn: false, sub: `30 d · ${tr("incident.ai_output_blocked")}: ${blocked}` },
    { label: tr("status.active"), value: activeChildren, href: "/admin", warn: false, sub: tr("ws.col.child") },
  ];

  return (
    <div className="stack-lg">
      <section className="stats">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="stat" style={{ textDecoration: "none", color: "inherit" }}>
            <span className="label">{t.label}</span>
            <span className="stat-value" style={{ color: t.warn ? "var(--attention)" : undefined }}>{t.value}</span>
            <span className="stat-sub">{t.sub}</span>
          </Link>
        ))}
      </section>
      <section className="panel stack">
        <h2>Configuration</h2>
        <table className="facts">
          <tbody>
            <tr><td>DATA_RESIDENCY</td><td>{config.dataResidency}</td></tr>
            <tr><td>AI_PROVIDER</td><td>{config.ai.provider}</td></tr>
            <tr><td>AI_RESIDENCY</td><td>{config.ai.residency}</td></tr>
            <tr><td>REQUIRE_REVIEWED_CONTENT</td><td>{String(config.requireReviewedContent)}</td></tr>
            <tr><td>DEMO_MODE</td><td>{String(config.demoMode)}</td></tr>
            <tr><td>Database</td><td>{config.databaseUrl ? "PostgreSQL" : "Embedded (PGlite)"}</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
