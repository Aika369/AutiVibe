import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { joinCommunity } from "@/actions/community";
import { requireViewer } from "@/lib/access";
import { isProfessional } from "@/lib/community";
import { getProfile } from "@/lib/community-queries";
import { translator } from "@/lib/i18n";
import { RulesList } from "../rules-text";

export default async function JoinCommunity({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireViewer();
  const db = await getDb();
  if (await getProfile(db, viewer.user.id)) redirect("/community");
  const professional = await isProfessional(db, viewer.user.id);
  const tr = translator(viewer.user.locale);
  return (
    <div className="page narrow stack">
      <h1>{tr("c.join.title")}</h1>
      <p className="lede">{tr("c.join.lede")}</p>
      <section className="panel stack">
        <h2 style={{ fontSize: 19 }}>{tr("c.rules.title")}</h2>
        <RulesList locale={viewer.user.locale} />
      </section>
      {sp.error && <p className="note attention" role="alert">{tr("c.join.need_rules")}</p>}
      <form action={joinCommunity} className="panel stack">
        <label className="field">
          {tr("c.profile.name")}
          <span className="field-hint">{professional ? tr("c.profile.name_specialist") : tr("c.profile.name_hint")}</span>
          <input type="text" name="displayName" maxLength={40} defaultValue={viewer.user.name.split(" ")[0]} />
        </label>
        <label className="field">
          {tr("c.profile.city")}
          <input type="text" name="city" maxLength={60} />
        </label>
        <label className="field">
          {tr("c.profile.bio")}
          <span className="field-hint">{tr("c.profile.bio_hint")}</span>
          <textarea name="bio" maxLength={300} rows={3} />
        </label>
        {!professional && (
          <label className="row small" style={{ gap: 8 }}>
            <input type="checkbox" name="acceptsMessages" defaultChecked /> {tr("c.profile.accepts")}
          </label>
        )}
        <label className="row small" style={{ gap: 8, fontWeight: 500 }}>
          <input type="checkbox" name="rules" required /> {tr("c.join.accept_rules")}
        </label>
        <div className="form-actions"><button className="btn" type="submit">{tr("c.join.submit")}</button></div>
      </form>
    </div>
  );
}
