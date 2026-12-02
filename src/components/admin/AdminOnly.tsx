import { notFound } from "next/navigation";
import { LinkTabs, PageHeader, type LinkTabItem } from "@/components/ui";
import { canUseInstagram, isAdmin, requireUser } from "@/lib/session";
import { t } from "@/i18n";

/**
 * The admin header and tabs, for admins and the press officer (RR. PP.), who
 * only sees the Instagram tab; anyone else gets a 404. Every page and action
 * still checks permissions itself (requireAdmin / requireInstagram), because a
 * layout isn't re-run on every navigation.
 */
export async function AdminOnly({ sections, children }: { sections: (LinkTabItem & { pressToo?: boolean })[]; children: React.ReactNode }) {
  const user = await requireUser("/admin");
  if (!canUseInstagram(user)) notFound();
  const admin = isAdmin(user);
  return (
    <>
      <PageHeader eyebrow={admin ? t.admin.organizer : t.admin.users.press} title={t.admin.title} className="pb-4" />
      <LinkTabs items={admin ? sections : sections.filter((s) => s.pressToo)} className="mb-8" />
      {children}
    </>
  );
}
