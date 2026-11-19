import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { acceptInvitation } from "@/actions/family";
import { translator, type MessageKey } from "@/lib/i18n";
import { getLocale, getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Join" };

const RELATIONS = ["mother", "father", "guardian", "grandparent", "nanny", "other"] as const;

export default async function JoinPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(`/join${sp.code ? `?code=${sp.code}` : ""}`)}`);
  const tr = translator(await getLocale());
  return (
    <div className="page narrow stack">
      <h1>{tr("join.title")}</h1>
      <p className="lede">{tr("join.body")}</p>
      {sp.error && <p className="note attention" role="alert">{tr("join.invalid")}</p>}
      <form action={acceptInvitation} className="panel stack">
        <label className="field">
          {tr("join.code")}
          <input type="text" name="code" defaultValue={sp.code ?? ""} autoCapitalize="characters" autoComplete="off" required style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.08em" }} />
        </label>
        <label className="field">
          {tr("join.relation")}
          <select name="relation" defaultValue="mother">
            {RELATIONS.map((r) => <option key={r} value={r}>{tr(`relation.${r}` as MessageKey)}</option>)}
          </select>
        </label>
        <div className="form-actions"><button className="btn" type="submit">{tr("join.submit")}</button></div>
      </form>
    </div>
  );
}
