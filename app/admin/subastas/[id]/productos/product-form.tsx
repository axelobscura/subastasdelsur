"use client";

import { useActionState } from "react";
import { Field, FormMessage, type FormState, SubmitButton, TextArea } from "@/components/form";

export type ProductFormValues = {
  lotNumber: string;
  title: string;
  description: string;
  startingPrice: string;
  minIncrement: string;
  reservePrice: string;
};

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  auctionId: string;
  productId?: string;
  defaults: ProductFormValues;
  submitLabel: string;
  canEditPricing: boolean;
  canEditContent: boolean;
  currency: string;
};

export function ProductForm({ action, auctionId, productId, defaults, submitLabel, canEditPricing, canEditContent, currency }: Props) {
  const [state, formAction] = useActionState(action, {} as FormState);
  const values = (state.values as ProductFormValues | undefined) ?? defaults;
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="auctionId" value={auctionId} />
      {productId ? <input type="hidden" name="productId" value={productId} /> : null}

      <div className="grid items-start gap-6 @3xl:grid-cols-2 @3xl:gap-8">
        <fieldset disabled={!canEditContent} className="flex min-w-0 flex-col gap-5 disabled:opacity-60">
          <Field label="Nombre del producto" name="title" required maxLength={200} defaultValue={values.title} errors={errors.title} />
          <TextArea label="Descripción" id="field-description" name="description" rows={7} maxLength={5000} defaultValue={values.description} errors={errors.description} />
        </fieldset>

        <fieldset disabled={!canEditPricing} className="min-w-0 rounded-xl bg-background p-4 disabled:opacity-60 sm:p-5">
          <legend className="font-display float-left mb-4 w-full text-xl">Lote y precios ({currency})</legend>
          <div className="clear-both grid gap-4 @md:grid-cols-2">
            {!canEditPricing ? (
              <p className="text-sm text-zinc-600 @md:col-span-2 dark:text-zinc-400">La subasta ya empezó: el lote y los precios ya no se pueden cambiar.</p>
            ) : null}
            <Field label="Número de lote" name="lotNumber" inputMode="numeric" required defaultValue={values.lotNumber} errors={errors.lotNumber} />
            <Field label="Precio de salida" name="startingPrice" inputMode="decimal" required defaultValue={values.startingPrice} errors={errors.startingPrice} hint="Por ejemplo 1500 o 1,500.50" />
            <Field label="Incremento mínimo por puja" name="minIncrement" inputMode="decimal" required defaultValue={values.minIncrement} errors={errors.minIncrement} />
            <Field
              label="Precio de reserva (opcional)"
              name="reservePrice"
              inputMode="decimal"
              defaultValue={values.reservePrice}
              errors={errors.reservePrice}
              hint="Si la puja más alta no lo alcanza, el producto no se vende."
            />
          </div>
        </fieldset>
      </div>

      {canEditContent ? (
        <div>
          <SubmitButton pendingText="Guardando…">{submitLabel}</SubmitButton>
        </div>
      ) : null}
    </form>
  );
}
