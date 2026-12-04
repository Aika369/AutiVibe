import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { applyAsMentor, updateCommunityProfile } from "@/actions/community";
import { CommunityNav } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { isProfessional } from "@/lib/community";
import { getProfile, pendingRequests } from "@/lib/community-queries";
import { translator, type MessageKey } from "@/lib/i18n";

export default async function CommunityProfile({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireViewer();
  const db = await getDb();
  const profile = await getProfile(db, viewer.user.id);
  if (!profile) redirect("/community/join");
  const professional = await isProfessional(db, viewer.user.id);
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const requests = await pendingRequests(db, viewer.user.id);
  return (
    <div className="page narrow stack">
      <h1>{tr("c.nav.profile")}</h1>
      <CommunityNav locale={locale} current="profile" requests={requests} />
      {sp.saved && <p className="note good small" role="status">{tr("settings.saved")}</p>}
      <form action={updateCommunityProfile} className="panel stack">
        <label className="field">
          {tr("c.profile.name")}
          <span className="field-hint">{professional ? tr("c.profile.name_specialist") : tr("c.profile.name_hint")}</span>
          <input type="text" name="displayName" maxLength={40} defaultValue={profile.displayName} />
        </label>
        <label className="field">{tr("c.profile.city")}<input type="text" name="city" maxLength={60} defaultValue={profile.city ?? ""} /></label>
        <label className="field">{tr("c.profile.bio")}<textarea name="bio" maxLength={300} rows={3} defaultValue={profile.bio ?? ""} /></label>
        {!professional && (
          <label className="row small" style={{ gap: 8 }}>
            <input type="checkbox" name="acceptsMessages" defaultChecked={profile.acceptsMessages} /> {tr("c.profile.accepts")}
          </label>
        )}
        <div className="form-actions"><button className="btn" type="submit">{tr("common.save")}</button></div>
      </form>

      {!professional && (
        <section className="panel stack">
          <h2 style={{ fontSize: 19 }}>{tr("c.mentor.title")}</h2>
          <p className="small">{tr("c.mentor.about")}</p>
          <span className={`chip ${profile.mentorStatus === "approved" ? "good" : profile.mentorStatus === "pending" ? "draft" : "plain"}`}>{tr(`c.mentor.status.${profile.mentorStatus}` as MessageKey)}</span>
          {sp.mentorApplied && <p className="note good small" role="status">{tr("c.mentor.applied")}</p>}
          {sp.mentorError && <p className="note attention small">{tr("c.mentor.too_short")}</p>}
          {(profile.mentorStatus === "none" || profile.mentorStatus === "declined") && (
            <form action={applyAsMentor} className="stack">
              <label className="field">
                {tr("c.mentor.note")}
                <textarea name="mentorNote" rows={4} maxLength={600} required minLength={20} />
              </label>
              <button className="btn secondary" type="submit">{tr("c.mentor.apply")}</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
