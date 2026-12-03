"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { Send } from "lucide-react";
import { COMMENT_MAX, type MentionCandidate } from "@/lib/articles";
import type { FormAction } from "@/lib/forms";
import { ORGANIZATION } from "@/lib/organization";
import { Alert, Button, Checkbox, SubmitButton } from "@/components/ui";
import { MentionTextarea } from "@/components/forms/MentionTextarea";
import { t } from "@/i18n";

type CommentFormProps = {
  action: FormAction;
  drivers: MentionCandidate[];
  /** Replying: the comment answered (its thread gets the reply) */
  parentId?: string;
  /** Starting text, e.g. "@ana " when replying to Ana */
  initialText?: string;
  /** Focus the box with the cursor at the end (reply boxes open on demand) */
  autoFocus?: boolean;
  /** Admins: show the "Post as Comité Organizador" switch */
  asOrganization?: boolean;
  onPosted?: () => void;
  onCancel?: () => void;
};

/** Comment or reply box; it empties itself after posting. */
export function CommentForm({
  action,
  drivers,
  parentId,
  initialText,
  autoFocus,
  asOrganization,
  onPosted,
  onCancel,
}: CommentFormProps) {
  const organizationId = useId();
  const [state, formAction] = useActionState(action, {});
  const textarea = useRef<HTMLTextAreaElement>(null);
  const error = state.fieldErrors?.body;

  useEffect(() => {
    const box = textarea.current;
    if (!autoFocus || !box) return;
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  }, [autoFocus]);

  useEffect(() => {
    if (state.message) onPosted?.();
  }, [state, onPosted]);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <MentionTextarea
        ref={textarea}
        drivers={drivers}
        name="body"
        rows={parentId ? 2 : 3}
        required
        maxLength={COMMENT_MAX}
        aria-label={parentId ? t.articles.commentList.replyLabel : t.articles.commentList.commentLabel}
        aria-invalid={error ? true : undefined}
        placeholder={parentId ? t.articles.commentList.replyPlaceholder : t.articles.commentList.commentPlaceholder}
        defaultValue={state.values?.body ?? initialText}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {error ? (
          <p className="text-xs text-danger" role="alert">
            {error}
          </p>
        ) : (
          <p className="text-xs text-fg-subtle">{t.articles.commentList.formattingHint}</p>
        )}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
          {asOrganization && (
            <Checkbox
              id={organizationId}
              name="asOrganization"
              label={t.articles.commentList.asOrganization(ORGANIZATION.name)}
              className="mr-2 text-xs"
            />
          )}
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              {t.articles.commentList.cancel}
            </Button>
          )}
          <SubmitButton size="sm">
            <Send /> {parentId ? t.articles.commentList.reply : t.articles.commentList.comment}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
