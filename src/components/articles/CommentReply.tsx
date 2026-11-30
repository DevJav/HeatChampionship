"use client";

import { useCallback, useState } from "react";
import { Reply } from "lucide-react";
import type { MentionCandidate } from "@/lib/articles";
import type { FormAction } from "@/lib/forms";
import { Button } from "@/components/ui";
import { CommentForm } from "./CommentForm";
import { t } from "@/i18n";

type CommentReplyProps = {
  action: FormAction;
  drivers: MentionCandidate[];
  /** The comment answered */
  parentId: string;
  /** Username of whoever is being answered, mentioned at the start of the reply */
  mention: string | null;
  /** Admins: offer to reply as the organization */
  asOrganization?: boolean;
};

/** "Reply" link that opens a reply box below the comment. */
export function CommentReply({ action, drivers, parentId, mention, asOrganization }: CommentReplyProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (!open) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className="h-7 self-start px-2 text-xs">
        <Reply /> {t.articles.commentList.reply}
      </Button>
    );
  }
  return (
    <div className="pt-1">
      <CommentForm
        action={action}
        drivers={drivers}
        parentId={parentId}
        asOrganization={asOrganization}
        initialText={mention ? `@${mention} ` : undefined}
        autoFocus
        onPosted={close}
        onCancel={close}
      />
    </div>
  );
}
