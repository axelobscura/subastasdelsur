"use client";

import { useActionState, useState } from "react";
import { useBrowserTimeZone } from "@/components/clock";
import { Field, FormMessage, type FormState, inputClass, SubmitButton, TextArea } from "@/components/form";
import { formatAuctionTime, wallClockToInstant } from "@/lib/time";
import { AUCTION_TIMEZONES } from "@/lib/timezones";

export type AuctionFormValues = { title: string; description: string; timezone: string; startsAt: string; endsAt: string; listed: string };

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  defaults: AuctionFormValues;
  id?: string;
  submitLabel: string;
  /** When false, the date/time fields are shown but locked (the auction already started). */
  canEditWindow?: boolean;
  canEditText?: boolean;
};

function Preview({ label, value, timeZone }: { label: string; value: string; timeZone: string }) {
  const localZone = useBrowserTimeZone();
  if (!value) return null;
  let instant: Date;
  try {
    instant = wallClockToInstant(value, timeZone);
  } catch {
    return null;
  }
  return (
    <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400" data-testid={`preview-${label}`}>
      <span className="font-medium">{label}:</span> {formatAuctionTime(instant, timeZone)}
      {localZone && localZone !== timeZone ? (
        <>
          <br />
          En tu hora local ({localZone}): {formatAuctionTime(instant, localZone)}
        </>
      ) : null}
    </p>
  );
}

export function AuctionForm({ action, defaults, id, submitLabel, canEditWindow = true, canEditText = true }: Props) {
  const [state, formAction] = useActionState(action, {} as FormState);
  const values = (state.values as AuctionFormValues | undefined) ?? defaults;
  const errors = state.fieldErrors ?? {};
  const [timezone, setTimezone] = useState(values.timezone);
  const [startsAt, setStartsAt] = useState(values.startsAt);
  const [endsAt, setEndsAt] = useState(values.endsAt);
  const zoneLabel = AUCTION_TIMEZONES.find((tz) => tz.id === timezone)?.label ?? timezone;

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      {id ? <input type="hidden" name="id" value={id} /> : null}

      <div className="grid items-start gap-6 @3xl:grid-cols-2 @3xl:gap-8">
        <fieldset disabled={!canEditText} className="flex min-w-0 flex-col gap-5 disabled:opacity-60">
          <Field label="Título" name="title" required maxLength={200} defaultValue={values.title} errors={errors.title} />
          <TextArea label="Descripción" id="field-description" name="description" rows={8} maxLength={5000} defaultValue={values.description} errors={errors.description} />
          <label className="flex items-start gap-2 text-sm">
            {/* The hidden "off" is sent when the box is unticked; a ticked box overrides it. */}
            <input type="hidden" name="listed" value="off" />
            <input type="checkbox" name="listed" value="on" defaultChecked={values.listed !== "off"} className="mt-1" />
            <span>
              Mostrar en el listado público
              <span className="block text-zinc-600 dark:text-zinc-400">Si la desmarcas, la subasta solo se puede ver con su enlace directo.</span>
            </span>
          </label>
        </fieldset>

        <fieldset disabled={!canEditWindow} className="min-w-0 rounded-xl bg-background p-4 disabled:opacity-60 sm:p-5">
          <legend className="font-display float-left mb-4 w-full text-xl">Fecha y hora</legend>
          <div className="clear-both flex flex-col gap-4">
            {!canEditWindow ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">La subasta ya empezó: las fechas ya no se pueden cambiar.</p>
            ) : null}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="field-timezone" className="text-sm font-medium">
                Zona horaria de la subasta
              </label>
              <select
                id="field-timezone"
                name="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className={inputClass}
              >
                {AUCTION_TIMEZONES.map((tz) => (
                  <option key={tz.id} value={tz.id}>
                    {tz.label}
                  </option>
                ))}
              </select>
              {errors.timezone ? <p className="text-sm text-red-700 dark:text-red-400">{errors.timezone[0]}</p> : null}
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Las horas se leen en <strong>{zoneLabel}</strong>, sin importar desde dónde captures la subasta. La subasta empieza en el mismo instante para todos los postores.
              </p>
            </div>
            <div className="grid gap-4 @md:grid-cols-2 @3xl:grid-cols-1 @5xl:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Field label="Inicio" name="startsAt" type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} errors={errors.startsAt} />
                <Preview label="Inicio" value={startsAt} timeZone={timezone} />
              </div>
              <div className="flex flex-col gap-2">
                <Field label="Cierre" name="endsAt" type="datetime-local" required value={endsAt} onChange={(e) => setEndsAt(e.target.value)} errors={errors.endsAt} />
                <Preview label="Cierre" value={endsAt} timeZone={timezone} />
              </div>
            </div>
          </div>
        </fieldset>
      </div>

      {canEditText ? (
        <div>
          <SubmitButton pendingText="Guardando…">{submitLabel}</SubmitButton>
        </div>
      ) : null}
    </form>
  );
}
