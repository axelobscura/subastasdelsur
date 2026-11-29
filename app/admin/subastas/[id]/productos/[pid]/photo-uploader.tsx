"use client";

import { useRef, useState, useTransition } from "react";
import { IconImagePlus } from "@/components/icons";
import { uploadProductImage, type UploadResult } from "../actions";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

/** Uploads the chosen photos one at a time (each request stays under the size limit). */
export function PhotoUploader({ auctionId, productId, remaining }: { auctionId: string; productId: string; remaining: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [progress, setProgress] = useState<string | null>(null);
  const [results, setResults] = useState<UploadResult[]>([]);

  function upload(files: File[]) {
    startTransition(async () => {
      const out: UploadResult[] = [];
      const queue = files.slice(0, remaining);
      if (files.length > queue.length) out.push({ ok: false, message: `Solo caben ${remaining} fotos más; se omitieron ${files.length - queue.length}.` });
      for (const [i, file] of queue.entries()) {
        setProgress(`Subiendo ${i + 1} de ${queue.length}…`);
        if (file.size > MAX_BYTES) {
          out.push({ ok: false, message: `${file.name}: pesa más de 10 MB.` });
          continue;
        }
        const data = new FormData();
        data.set("auctionId", auctionId);
        data.set("productId", productId);
        data.set("photo", file);
        try {
          out.push(await uploadProductImage(data));
        } catch {
          out.push({ ok: false, message: `${file.name}: no se pudo subir. Inténtalo de nuevo.` });
        }
      }
      setProgress(null);
      setResults(out);
      if (input.current) input.current.value = "";
    });
  }

  if (remaining <= 0) return <p className="text-sm text-zinc-600 dark:text-zinc-400">Este producto ya tiene el máximo de fotos.</p>;

  return (
    <div className="flex flex-col gap-3">
      {/* The input covers the whole area, so photos can also be dropped on it. */}
      <div className="relative flex flex-col items-center gap-1.5 rounded-xl border-2 border-dashed border-zinc-300 px-4 py-7 text-center transition-colors hover:border-brand hover:bg-brand-soft/40 has-focus-visible:border-brand has-focus-visible:ring-3 has-focus-visible:ring-brand/20 has-disabled:opacity-60 dark:border-zinc-700">
        <IconImagePlus aria-hidden className="size-7 text-brand" strokeWidth={1.5} />
        <label htmlFor="photos" className="font-semibold">
          Agregar fotos
        </label>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">Elige o arrastra varias. JPG, PNG, WebP o AVIF, hasta 10 MB cada una. Se optimizan y se les quitan los datos de ubicación.</p>
        <input
          ref={input}
          id="photos"
          type="file"
          accept={ACCEPT}
          multiple
          disabled={pending}
          onChange={(e) => upload(Array.from(e.target.files ?? []))}
          className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-wait"
        />
      </div>
      {progress ? (
        <p role="status" className="text-sm">
          {progress}
        </p>
      ) : null}
      {results.length ? (
        <ul className="flex flex-col gap-1 text-sm" aria-live="polite" data-testid="upload-results">
          {results.map((r, i) => (
            <li key={i} className={r.ok ? "text-emerald-800 dark:text-emerald-300" : "text-red-700 dark:text-red-400"}>
              {r.message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
