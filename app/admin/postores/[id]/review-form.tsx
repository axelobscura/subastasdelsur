"use client";

import { useActionState } from "react";
import { FormMessage, type FormState, SubmitButton, TextArea } from "@/components/form";
import type { ApprovalStatus } from "@/lib/db/schema";
import { reviewBidder } from "./actions";

export function ReviewForm({ id, status, emailVerified }: { id: string; status: ApprovalStatus; emailVerified: boolean }) {
  const [state, action] = useActionState(reviewBidder, {} as FormState);

  if (!emailVerified) {
    return <p className="text-sm text-zinc-600 dark:text-zinc-400">Podrás aprobar o rechazar a este postor cuando confirme su correo.</p>;
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormMessage state={state} />
      <input type="hidden" name="id" value={id} />
      <TextArea label="Nota (opcional; si rechazas, se incluye en el correo al postor)" id="note" name="note" rows={4} maxLength={1000} errors={state.fieldErrors?.note} />
      <div className="flex flex-wrap gap-3">
        {status !== "approved" ? (
          <SubmitButton name="decision" value="approve" pendingText="Guardando…">
            Aprobar
          </SubmitButton>
        ) : null}
        {status !== "rejected" ? (
          <SubmitButton name="decision" value="reject" variant="danger" pendingText="Guardando…">
            {status === "approved" ? "Revocar aprobación" : "Rechazar"}
          </SubmitButton>
        ) : null}
      </div>
    </form>
  );
}
