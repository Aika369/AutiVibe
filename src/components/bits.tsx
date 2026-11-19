import type { Locale } from "@/db/schema";
import type { ReviewRecord } from "@/content/activities";
import { config } from "@/lib/config";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

/** Shown whenever someone may be at risk. Numbers live in lib/config.ts. */
export function HelpPanel({ locale }: { locale: Locale }) {
  const tr = translator(locale);
  return (
    <section className="help-panel" role="alert" aria-labelledby="help-title">
      <h2 id="help-title">{tr("help.title")}</h2>
      <p>{tr("help.body")}</p>
      <ul>
        {config.helplines.map((h) => (
          <li key={h.number} className="row" style={{ alignItems: "baseline", flexWrap: "nowrap" }}>
            <a className="tel" href={`tel:${h.number}`}>{h.number}</a>
            <span>{tr(h.key as MessageKey)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Says where a piece of text came from. Never let AI text pass unlabelled. */
export function Provenance({ locale, origin, reason }: { locale: Locale; origin: "ai_draft" | "template" | "specialist"; reason?: string | null }) {
  const tr = translator(locale);
  if (origin === "specialist") return null;
  if (origin === "ai_draft") return <span className="chip accent">{tr("ai.label")}</span>;
  return (
    <span className="chip plain" title={reason ?? undefined}>
      {tr("ai.template")}
      {reason ? ` · ${reason}` : ""}
    </span>
  );
}

export function ReviewChip({ locale, review }: { locale: Locale; review: ReviewRecord }) {
  const tr = translator(locale);
  if (review.status === "reviewed" && review.reviewer) {
    return (
      <span className="chip good">
        {tr("reviewed.by", { name: `${review.reviewer}${review.credential ? `, ${review.credential}` : ""}`, date: fmtDate(locale, review.reviewedAt ? new Date(review.reviewedAt) : null) })}
      </span>
    );
  }
  return <span className="chip draft">{tr("draft.content")}</span>;
}

export function VerificationChip({ locale, status }: { locale: Locale; status: string }) {
  const tr = translator(locale);
  const cls = status === "verified" ? "good" : status === "pending" ? "draft" : "attention";
  return <span className={`chip ${cls}`}>{tr(`ver.${status}` as MessageKey)}</span>;
}

export function Meter({ value, target }: { value: number | null; target?: number }) {
  const v = Math.max(0, Math.min(1, value ?? 0));
  return (
    <div className="meter" role="presentation">
      <span style={{ width: `${v * 100}%` }} />
      {target !== undefined && <i style={{ left: `calc(${Math.min(1, target) * 100}% - 1px)` }} />}
    </div>
  );
}

export function contentGateActive(): boolean {
  return config.requireReviewedContent;
}
