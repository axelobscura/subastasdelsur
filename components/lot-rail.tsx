import Image from "next/image";
import Link from "next/link";
import { NoPhoto } from "@/components/auction-card";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import type { CatalogProduct } from "@/lib/catalog";
import { mediaUrl } from "@/lib/storage";

const MAX_MARKS = 24;

const stepClass =
  "font-nav inline-flex h-10 items-center gap-1 rounded-lg border border-white/25 text-[0.95rem] whitespace-nowrap text-white transition-colors hover:border-white hover:bg-white hover:text-board focus-visible:outline-signal";

/** Previous and next lot. */
export function LotSteps({ slug, previous, next }: { slug: string; previous?: number; next?: number }) {
  if (previous === undefined && next === undefined) return null;
  return (
    <div className="flex gap-2">
      {previous !== undefined ? (
        <Link href={`/subastas/${slug}/${previous}`} className={`${stepClass} pr-3.5 pl-2`}>
          <IconChevronLeft aria-hidden className="size-4 shrink-0" />
          <span className="sr-only">Anterior: </span>Lote {previous}
        </Link>
      ) : null}
      {next !== undefined ? (
        <Link href={`/subastas/${slug}/${next}`} className={`${stepClass} pr-2 pl-3.5`}>
          <span className="sr-only">Siguiente: </span>Lote {next}
          <IconChevronRight aria-hidden className="size-4 shrink-0" />
        </Link>
      ) : null}
    </div>
  );
}

/** Every lot of the auction as a rail, like the auction's timeline: the current one is lit, the others show their photo on hover or focus. */
export function LotRail({ slug, lots, current }: { slug: string; lots: CatalogProduct[]; current: number }) {
  const at = lots.findIndex((l) => l.lotNumber === current);
  if (at < 0 || lots.length < 2) return null;
  // Big auctions: the marks around the current lot.
  const from = Math.max(0, Math.min(at - MAX_MARKS / 2, lots.length - MAX_MARKS));
  const shown = lots.slice(from, from + MAX_MARKS);

  return (
    <nav aria-label="Lotes de la subasta" className={shown.length > 10 ? "hidden sm:block" : undefined}>
      <ol className="flex gap-1">
        {shown.map((l, i) => {
          const isCurrent = l.lotNumber === current;
          // The preview opens towards the middle, so it never leaves the screen.
          const side = i < shown.length / 3 ? "left-0" : i >= (shown.length * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2";
          return (
            <li key={l.id} className="relative min-w-0 flex-1">
              <Link
                href={`/subastas/${slug}/${l.lotNumber}`}
                aria-current={isCurrent ? "page" : undefined}
                className="group flex h-6 items-center rounded-sm focus-visible:outline-signal"
              >
                <span className="sr-only">
                  Lote {l.lotNumber}: {l.title}
                </span>
                <span
                  aria-hidden
                  className={`block w-full rounded-full transition-[height,background-color] duration-200 ${isCurrent ? "h-2.5 bg-signal" : "h-1.5 bg-white/25 group-hover:h-2.5 group-hover:bg-white group-focus-visible:h-2.5 group-focus-visible:bg-white"}`}
                />
                {isCurrent ? null : (
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute top-full z-20 mt-1 hidden w-48 overflow-hidden rounded-xl bg-surface text-foreground shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55)] ring-1 ring-line sm:group-hover:block sm:group-focus-visible:block ${side}`}
                  >
                    <span className="relative block aspect-[4/3] bg-zinc-100 dark:bg-zinc-900">
                      {l.images[0] ? <Image src={mediaUrl(l.images[0].key)} alt="" fill sizes="192px" className="object-cover" /> : <NoPhoto />}
                      <span className="absolute top-2 left-2 rounded-md bg-signal px-2 py-1 text-xs font-bold text-board">Lote {l.lotNumber}</span>
                    </span>
                    <span className="line-clamp-2 block px-3 pt-2.5 pb-3 text-sm leading-snug font-semibold">{l.title}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
