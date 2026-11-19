import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { demoSignIn, requestCode, verifyCode } from "@/actions/auth";
import { DEMO_IDS } from "@/db/seed";
import { config } from "@/lib/config";
import { translator, type MessageKey } from "@/lib/i18n";
import { getLocale, getViewer, homeFor } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

const PERSONAS: { id: string; key: MessageKey; name: string }[] = [
  { id: DEMO_IDS.specialist, key: "persona.specialist", name: "Мадина Касымова" },
  { id: DEMO_IDS.parent, key: "persona.parent", name: "Сауле Бекова" },
  { id: DEMO_IDS.parent2, key: "persona.parent2", name: "Бауыржан Беков" },
  { id: DEMO_IDS.director, key: "persona.director", name: "Гульнара Ахметова" },
  { id: DEMO_IDS.admin, key: "persona.admin", name: "Дана Сейтқали" },
  { id: DEMO_IDS.psychologist, key: "persona.psychologist", name: "Жанар Омарова" },
];

type Search = Promise<Record<string, string | undefined>>;

export default async function LoginPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(sp.next?.startsWith("/") ? sp.next : homeFor(viewer));
  const tr = translator(await getLocale());
  const next = sp.next?.startsWith("/") ? sp.next : "";

  if (sp.step === "code" && sp.to) {
    return (
      <div className="page narrow stack">
        <h1>{tr("login.title")}</h1>
        <p className="lede">{tr("login.sent", { to: sp.to })}</p>
        {config.codeDelivery === "console" && <p className="note draft small">{tr("login.console")}</p>}
        {sp.error && <p className="note attention" role="alert">{tr("login.bad_code")}</p>}
        <form action={verifyCode} className="panel stack">
          <input type="hidden" name="identifier" value={sp.to} />
          <input type="hidden" name="next" value={next} />
          <label className="field">
            {tr("login.code")}
            <input type="text" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus />
          </label>
          {sp.new && (
            <label className="field">
              {tr("login.name")}
              <input type="text" name="name" autoComplete="name" maxLength={80} required />
            </label>
          )}
          <div className="form-actions">
            <button className="btn" type="submit">{tr("login.verify")}</button>
            <a className="btn ghost" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{tr("common.back")}</a>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="page narrow stack-lg">
      <div className="stack">
        <h1>{tr("login.title")}</h1>
        {sp.error === "identifier" && <p className="note attention" role="alert">{tr("login.bad_identifier")}</p>}
        <form action={requestCode} className="panel stack">
          <input type="hidden" name="next" value={next} />
          <label className="field">
            {tr("login.identifier")}
            <input type="text" name="identifier" autoComplete="username" placeholder="+7 701 000 00 00" required />
          </label>
          <div className="form-actions">
            <button className="btn" type="submit">{tr("login.send")}</button>
          </div>
        </form>
      </div>

      {config.demoMode && (
        <section className="stack">
          <h2>{tr("login.demo.title")}</h2>
          <p className="muted">{tr("login.demo.body")}</p>
          <form action={demoSignIn} className="persona-grid">
            {PERSONAS.map((p) => (
              <button key={p.id} className="btn secondary" type="submit" name="persona" value={p.id}>
                {tr(p.key)}
                <span>{p.name}</span>
              </button>
            ))}
          </form>
        </section>
      )}
    </div>
  );
}
