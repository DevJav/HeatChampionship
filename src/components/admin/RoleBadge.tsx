import { Badge } from "@/components/ui";
import { ROLES, toRole } from "@/lib/roles";
import { t } from "@/i18n";

/** A user's role: admin, press officer (RR. PP.) or driver. */
export function RoleBadge({ role, plainDriver = false }: { role: string | null | undefined; plainDriver?: boolean }) {
  switch (toRole(role)) {
    case ROLES.admin:
      return <Badge tone="primary">{t.admin.users.admin}</Badge>;
    case ROLES.press:
      return <Badge tone="accent">{t.admin.users.press}</Badge>;
    default:
      return plainDriver ? <Badge>{t.admin.users.driver}</Badge> : <Badge tone="bar">{t.admin.users.driver}</Badge>;
  }
}
