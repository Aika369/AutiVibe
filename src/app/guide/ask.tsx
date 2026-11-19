"use client";

import Link from "next/link";
import { useActionState } from "react";
import { askNavigatorAction, type NavigatorState } from "@/actions/public";

export function AskGuide({
  help,
  questionsHref,
  labels,
}: {
  help: React.ReactNode;
  questionsHref: string;
  labels: Record<"title" | "placeholder" | "submit" | "note" | "none" | "redirect" | "sources" | "questions", string>;
}) {
  const [state, action, pending] = useActionState<NavigatorState, FormData>(askNavigatorAction, { status: "idle" });
  return (
    <section className="panel stack" aria-labelledby="ask-title">
      <h2 id="ask-title">{labels.title}</h2>
      <form action={action} className="row" style={{ alignItems: "stretch" }}>
        <label className="visually-hidden" htmlFor="q">{labels.title}</label>
        <input id="q" type="text" name="question" defaultValue={state.question} placeholder={labels.placeholder} maxLength={500} required style={{ flex: 1, minWidth: 220 }} />
        <button className="btn" type="submit" disabled={pending}>{labels.submit}</button>
      </form>
      <p className="small muted">{labels.note}</p>
      <div aria-live="polite" className="stack">
        {state.status === "escalated" && <div ref={(el) => el?.scrollIntoView({ block: "center" })}>{help}</div>}
        {state.status === "ok" && (
          <div className="note">
            <p>{state.answer}</p>
            {state.sources && state.sources.length > 0 && (
              <p className="small" style={{ marginTop: 8 }}>
                {labels.sources}{" "}
                {state.sources.map((s, i) => (
                  <span key={s.slug}>{i > 0 && ", "}<Link href={`/guide/${s.slug}`}>{s.title}</Link></span>
                ))}
              </p>
            )}
          </div>
        )}
        {(state.status === "none" || state.status === "redirected") && (
          <div className="note draft">
            <p>{state.status === "none" ? labels.none : labels.redirect}</p>
            <p className="small" style={{ marginTop: 8 }}><Link href={questionsHref}>{labels.questions} →</Link></p>
          </div>
        )}
      </div>
    </section>
  );
}
