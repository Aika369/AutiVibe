import { requirePlatformAdmin } from "@/lib/access";
import { translator } from "@/lib/i18n";
import { AdminTabs } from "./tabs";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePlatformAdmin();
  const tr = translator(admin.user.locale);
  return (
    <div className="page">
      <div className="page-head">
        <h1>{tr("admin.title")}</h1>
        <p className="note small">{tr("admin.privacy")}</p>
      </div>
      <AdminTabs
        tabs={[
          { href: "/admin", label: tr("admin.tab.overview") },
          { href: "/admin/verification", label: tr("admin.tab.verification") },
          { href: "/admin/safety", label: tr("admin.tab.safety") },
          { href: "/admin/community", label: tr("admin.tab.community") },
          { href: "/admin/ai", label: tr("admin.tab.ai") },
          { href: "/admin/content", label: tr("admin.tab.content") },
        ]}
      />
      {children}
    </div>
  );
}
