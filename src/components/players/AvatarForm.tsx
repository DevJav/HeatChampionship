"use client";

import { useActionState, useEffect, useState } from "react";
import { ImagePlus } from "lucide-react";
import { uploadAvatar } from "@/actions/profile";
import { Alert, Input, SubmitButton } from "@/components/ui";
import { t } from "@/i18n";
import { AvatarCropper } from "./AvatarCropper";

/** Upload a new profile picture, after picking the square to keep. */
export function AvatarForm() {
  const [state, action] = useActionState(uploadAvatar, {});
  const [picked, setPicked] = useState<string | null>(null);

  // Submitting resets the form, file input included, so drop the cropper with it
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    setPicked(null);
  }

  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked);
  }, [picked]);

  return (
    <form action={action} className="flex flex-col gap-3">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.message && <Alert tone="success">{state.message}</Alert>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="file"
          name="avatar"
          accept="image/*"
          required
          aria-label={t.profile.photoLabel}
          onChange={(e) => {
            const file = e.target.files?.[0];
            setPicked(file ? URL.createObjectURL(file) : null);
          }}
          className="h-auto py-1.5 file:mr-3 file:border-0 file:bg-border file:px-3 file:py-1 file:text-sm file:font-semibold sm:flex-1"
        />
        <SubmitButton variant="secondary">
          <ImagePlus /> {t.profile.uploadPhoto}
        </SubmitButton>
      </div>
      {picked && <AvatarCropper key={picked} src={picked} />}
    </form>
  );
}
