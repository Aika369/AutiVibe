"use client";

import { useActionState } from "react";
import { prepareQuestionsAction, sendQuestionsToSpecialist, type QuestionState } from "@/actions/family";

export function QuestionForm({
  childId,
  canSend,
  help,
  labels,
}: {
  childId: string;
  canSend: boolean;
  help: React.ReactNode;
  labels: Record<"worry" | "submit" | "result" | "send" | "copy" | "redirected" | "ai" | "template", string>;
}) {
  const [state, action, pending] = useActionState<QuestionState, FormData>(prepareQuestionsAction, { status: "idle" });
  return (
    <div className="stack">
      {state.status === "escalated" && <div ref={(el) => el?.scrollIntoView({ block: "start" })}>{help}</div>}
      <form action={action} className="panel stack">
        <input type="hidden" name="childId" value={childId} />
        <label className="field">
          {labels.worry}
          <textarea name="worry" defaultValue={state.worry} maxLength={1500} required rows={4} />
        </label>
        <div className="form-actions">
          <button className="btn" type="submit" disabled={pending}>{labels.submit}</button>
        </div>
      </form>

      {state.status === "redirected" && <p className="note draft" role="status">{labels.redirected}</p>}
      {state.status === "ok" && state.questions && (
        <section className="panel stack" aria-live="polite">
          <div className="spread">
            <h3>{labels.result}</h3>
            <span className={`chip ${state.origin === "ai_draft" ? "accent" : "plain"}`} title={state.reason}>
              {state.origin === "ai_draft" ? labels.ai : labels.template}
            </span>
          </div>
          <ol style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 8 }}>
            {state.questions.map((q, i) => <li key={i}>{q}</li>)}
          </ol>
          <p className="small muted">{labels.copy}</p>
          {canSend && (
            <form action={sendQuestionsToSpecialist}>
              <input type="hidden" name="childId" value={childId} />
              {state.questions.map((q, i) => <input key={i} type="hidden" name="q" value={q} />)}
              <button className="btn secondary" type="submit">{labels.send}</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
