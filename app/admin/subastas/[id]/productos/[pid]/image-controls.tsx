"use client";

import { useActionState } from "react";
import { type FormState, SubmitButton } from "@/components/form";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { changeImage } from "../actions";

type Props = { auctionId: string; productId: string; imageId: string; isFirst: boolean; isLast: boolean };

export function ImageControls({ auctionId, productId, imageId, isFirst, isLast }: Props) {
  const [state, action] = useActionState(changeImage, {} as FormState);
  return (
    <form action={action} className="flex flex-col gap-1">
      <input type="hidden" name="auctionId" value={auctionId} />
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="imageId" value={imageId} />
      <div className="flex flex-wrap gap-1.5">
        {!isFirst ? (
          <>
            <SubmitButton name="intent" value="cover" variant="secondary" size="sm" pendingText="…">
              Portada
            </SubmitButton>
            <SubmitButton name="intent" value="up" variant="secondary" size="sm" pendingText="…" aria-label="Mover antes">
              <IconChevronLeft aria-hidden className="size-4" />
            </SubmitButton>
          </>
        ) : null}
        {!isLast ? (
          <SubmitButton name="intent" value="down" variant="secondary" size="sm" pendingText="…" aria-label="Mover después">
            <IconChevronRight aria-hidden className="size-4" />
          </SubmitButton>
        ) : null}
        <SubmitButton name="intent" value="delete" variant="dangerQuiet" size="sm" pendingText="…">
          Eliminar
        </SubmitButton>
      </div>
      {state.message ? (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
