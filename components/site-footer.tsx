import Link from "next/link";
import { IconForklift, IconGavel, IconLaptop, IconPackage, IconTruck, IconUserPlus } from "@/components/icons";
import { SiteLogo } from "@/components/site-logo";
import { CATEGORIES, CONTACT } from "@/lib/site";
import { DEFAULT_AUCTION_TIMEZONE } from "@/lib/time";
import { timeZoneLabel } from "@/lib/timezones";

const CATEGORY_ICONS: Record<(typeof CATEGORIES)[number], typeof IconTruck> = {
  Vehículos: IconTruck,
  "Maquinaria y equipo": IconForklift,
  "Equipo electrónico": IconLaptop,
  "Materiales diversos": IconPackage,
};

/** The public footer: what we auction, then contact and the main actions, then the small print. */
export function SiteFooter() {
  return (
    <footer className="mt-16 bg-board text-zinc-300">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-12 pb-8 lg:gap-16 lg:pt-16">
        <div className="flex flex-col gap-5">
          <h2 className="text-lg font-medium text-white">Qué subastamos</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c];
              return (
                <li key={c} className="flex flex-col gap-3 border-t-2 border-board-line pt-4">
                  <Icon aria-hidden className="size-7 shrink-0 text-zinc-400" strokeWidth={1.5} />
                  <span className="font-display text-xl leading-tight text-white sm:text-2xl">{c}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="flex min-w-0 flex-col items-start gap-3">
            <h2 className="text-lg font-medium text-white">Contacto</h2>
            <a
              href={CONTACT.phoneHref}
              className="font-display text-4xl leading-none sm:text-5xl whitespace-nowrap text-white tabular-nums transition-colors hover:text-signal focus-visible:outline-signal"
            >
              {CONTACT.phone}
            </a>
            <a
              href={`mailto:${CONTACT.email}`}
              className="text-lg font-medium text-zinc-300 underline decoration-zinc-500 decoration-1 underline-offset-4 transition-colors hover:text-white hover:decoration-signal focus-visible:outline-signal sm:text-xl"
            >
              {CONTACT.email}
            </a>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/registro"
              className="btn-signal font-nav inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-lg whitespace-nowrap transition hover:brightness-105 focus-visible:outline-white active:translate-y-px"
            >
              <IconUserPlus aria-hidden className="size-5 shrink-0" />
              Crear cuenta para pujar
            </Link>
            <Link
              href="/subastas"
              className="font-nav inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-lg whitespace-nowrap text-white transition hover:border-white/60 hover:bg-white/5 focus-visible:outline-white"
            >
              <IconGavel aria-hidden className="size-5 shrink-0" />
              Ver subastas
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-5 text-xs leading-relaxed text-zinc-400 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
          <div className="flex shrink-0 items-center gap-4">
            <SiteLogo tone="dark" className="h-11 w-auto" />
            <p>
              <span className="sr-only">Subastas del Sur. </span>Subastas en línea en México.
            </p>
          </div>
          <p className="max-w-[62ch] sm:text-right">
            Los horarios se muestran en la hora de cada subasta, normalmente {timeZoneLabel(DEFAULT_AUCTION_TIMEZONE)}, y en tu hora local. Todas las subastas empiezan y terminan en el mismo
            instante para todos los postores.
          </p>
        </div>
      </div>
    </footer>
  );
}
