import { getDb } from "@/db/client";
import { HelpPanel } from "@/components/bits";
import { caregiverChild, requireViewer } from "@/lib/access";
import { translator } from "@/lib/i18n";
import { QuestionForm } from "./question-form";

export default async function QuestionsPage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const viewer = await requireViewer();
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  const locale = viewer.user.locale;
  const tr = translator(locale);
  return (
    <div className="stack">
      <h2>{tr("questions.title")}</h2>
      <p className="muted">{tr("questions.lede")}</p>
      <QuestionForm
        childId={child.id}
        canSend={child.status === "active"}
        help={<HelpPanel locale={locale} />}
        labels={{
          worry: tr("questions.worry"),
          submit: tr("questions.submit"),
          result: tr("questions.result"),
          send: tr("questions.send"),
          copy: tr("questions.copy"),
          redirected: tr("questions.redirected"),
          ai: tr("ai.label"),
          template: tr("ai.template"),
        }}
      />
    </div>
  );
}
