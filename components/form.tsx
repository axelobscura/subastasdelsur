"use client";

import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Result returned by form Server Actions (used with useActionState). */
export type FormState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

/** Shared look of inputs, selects and text areas. */
export const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-surface px-3 py-2.5 text-base outline-none focus:border-brand focus:ring-3 focus:ring-brand/15 aria-invalid:border-red-600 dark:border-zinc-700 dark:bg-zinc-900";

export function TextArea({ label, id, errors, ...input }: { label: string; id: string; errors?: string[] } & ComponentProps<"textarea">) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <textarea id={id} aria-invalid={errors?.length ? true : undefined} aria-describedby={errors?.length ? `${id}-error` : undefined} className={inputClass} {...input} />
      {errors?.length ? (
        <p id={`${id}-error`} className="text-sm text-red-700 dark:text-red-400">
          {errors[0]}
        </p>
      ) : null}
    </div>
  );
}

export function Field({
  label,
  name,
  errors,
  hint,
  ...input
}: { label: string; name: string; errors?: string[]; hint?: ReactNode } & ComponentProps<"input">) {
  const id = `field-${name}`;
  const describedBy = errors?.length ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass}
        {...input}
      />
      {errors?.length ? (
        <p id={`${id}-error`} className="text-sm text-red-700 dark:text-red-400">
          {errors[0]}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-zinc-600 dark:text-zinc-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SubmitButton({ children, pendingText, variant = "primary", size = "md", ...props }: { pendingText?: string; variant?: "primary" | "danger" | "dangerQuiet" | "secondary"; size?: "sm" | "md" } & ComponentProps<"button">) {
  const { pending } = useFormStatus();
  const styles = {
    primary: "btn-brand hover:brightness-110 active:translate-y-px",
    danger: "bg-red-700 text-white hover:bg-red-600",
    dangerQuiet: "border border-line bg-surface text-red-700 hover:border-red-700 dark:text-red-400 dark:hover:border-red-400",
    secondary: "border border-line bg-surface hover:border-brand hover:text-brand-strong",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`font-semibold transition disabled:cursor-wait disabled:opacity-60 ${size === "sm" ? "rounded-md px-2.5 py-1.5 text-xs" : "rounded-lg px-4 py-2.5"} ${styles}`}
      {...props}
    >
      {pending ? (pendingText ?? "Enviando…") : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`rounded-md px-3 py-2 text-sm ${state.ok ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200"}`}
    >
      {state.message}
    </p>
  );
}
