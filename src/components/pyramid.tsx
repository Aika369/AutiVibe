import Link from "next/link";
import type { Locale, PyramidLevelId } from "@/db/schema";
import { PYRAMID, PYRAMID_BASE, PYRAMID_CREDIT } from "@/content/pyramid";
import { translator } from "@/lib/i18n";

/**
 * The Pyramid of Learning as stacked rows: a trapezoid segment on the left
 * (together they form the pyramid) and readable HTML text on the right, so
 * it works at phone width. Levels with activities in the plan are filled.
 */
export function PyramidView({
  locale,
  counts,
  detailed = false,
  showCredit = true,
  linkToPage = true,
}: {
  locale: Locale;
  counts?: Partial<Record<PyramidLevelId, number>>;
  detailed?: boolean;
  showCredit?: boolean;
  linkToPage?: boolean;
}) {
  const tr = translator(locale);
  const top = [...PYRAMID].sort((a, b) => b.order - a.order);
  const rows = top.length + 1; // + base
  const seg = (i: number) => {
    const wt = i / rows;
    const wb = (i + 1) / rows;
    return `${50 - wt * 50},0 ${50 + wt * 50},0 ${50 + wb * 50},100 ${50 - wb * 50},100`;
  };
  return (
    <figure className={`pyramid${detailed ? " detailed" : ""}`} aria-label={tr("pyramid.title")}>
      <ol className="pyramid-rows">
        {top.map((level, i) => {
          const n = counts?.[level.id] ?? 0;
          const active = n > 0;
          return (
            <li key={level.id} className={`pyramid-row${active ? " active" : ""}`}>
              <svg className="pyramid-seg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polygon points={seg(i)} />
              </svg>
              <div className="pyramid-text">
                <div className="spread" style={{ alignItems: "baseline", gap: 8 }}>
                  <span className="pyramid-title">{level.title[locale]}</span>
                  {counts && (level.homeActivities ? (
                    active ? <span className="chip accent">{tr("pyramid.count", { n })}</span> : null
                  ) : (
                    <span className="chip plain">{tr("pyramid.specialist_only")}</span>
                  ))}
                </div>
                {detailed && (
                  <>
                    <p className="small">{level.about[locale]}</p>
                    <p className="small muted">{level.parts[locale].join(" · ")}</p>
                  </>
                )}
              </div>
            </li>
          );
        })}
        <li className="pyramid-row base">
          <svg className="pyramid-seg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={seg(rows - 1)} />
          </svg>
          <div className="pyramid-text"><span className="pyramid-title muted">{PYRAMID_BASE[locale]}</span></div>
        </li>
      </ol>
      {showCredit && (
        <figcaption className="small muted">
          {PYRAMID_CREDIT[locale]}{linkToPage && <> <Link href="/guide/pyramid">{tr("pyramid.learn_more")}</Link></>}
        </figcaption>
      )}
    </figure>
  );
}
