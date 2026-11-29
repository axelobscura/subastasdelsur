/**
 * The admin area's building blocks: page header, panels, the navy board for key numbers, filter
 * tabs and table classes. Pages use the full width in two columns (<Columns>): the work on the
 * left, status and actions on the right.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { IconDashboard, IconGavel, IconPackage, IconUsers } from "./icons";
import { pillClass, pillTrayClass } from "./nav-link";

export const primaryLinkClass =
  "btn-brand font-nav inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[1.05rem] whitespace-nowrap transition hover:brightness-110 active:translate-y-px";

export const secondaryLinkClass =
  "font-nav inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-[1.05rem] whitespace-nowrap transition-colors hover:border-brand hover:text-brand-strong";

/** Secondary text that stays readable in light and dark. */
export const mutedClass = "text-zinc-600 dark:text-zinc-400";

/** Breadcrumbs of an admin page below one of the sections. */
export function AdminCrumbs({ section, auction, current, lot }: { section: "subastas" | "postores"; auction?: { id: string; title: string }; current: ReactNode; lot?: boolean }) {
  const trail: Crumb[] = [
    { label: "Panel", href: "/admin", icon: IconDashboard },
    section === "subastas" ? { label: "Subastas", href: "/admin/subastas", icon: IconGavel } : { label: "Postores", href: "/admin/postores", icon: IconUsers },
  ];
  if (auction) trail.push({ label: auction.title, href: `/admin/subastas/${auction.id}`, icon: IconPackage });
  return <Breadcrumbs trail={trail} current={current} lot={lot} />;
}

export function PageHeader({ title, badge, description, actions }: { title: ReactNode; badge?: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="font-display text-4xl leading-none wrap-break-word sm:text-5xl">{title}</h1>
          {badge}
        </div>
        {description ? <p className={`max-w-[65ch] ${mutedClass}`}>{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}

/**
 * Two columns on desktop. The side column comes first on phones: that's where status and actions
 * are. A child of `side` with `order-last` goes to the end there instead (only if it has no controls).
 */
export function Columns({ side, children }: { side: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="contents min-w-0 flex-col gap-6 xl:col-start-2 xl:row-start-1 xl:flex">{side}</div>
      <div className="flex min-w-0 flex-col gap-6 xl:col-start-1 xl:row-start-1">{children}</div>
    </div>
  );
}

export function Panel({ id, title, action, flush = false, children }: { id: string; title: ReactNode; action?: ReactNode; /** No padding around the content (tables, lists). */ flush?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="@container min-w-0 overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <h2 id={id} className="font-display text-2xl leading-tight">
          {title}
        </h2>
        {action}
      </div>
      <div className={flush ? "border-t border-line" : "flex flex-col gap-4 px-5 pb-6 sm:px-6"}>{children}</div>
    </section>
  );
}

/** Text for a panel with nothing in it yet. */
export function Empty({ children }: { children: ReactNode }) {
  return <p className={`px-5 py-8 text-center text-sm sm:px-6 ${mutedClass}`}>{children}</p>;
}

export type Stat = { label: string; value: ReactNode; href?: string; /** Needs attention: shown in yellow. */ highlight?: boolean };

/** Key numbers on the navy board. */
export function StatBoard({ stats, testId, compact = false }: { stats: Stat[]; testId?: string; /** Short numbers: four in a row sooner. */ compact?: boolean }) {
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-6 ${compact ? "@md:grid-cols-4" : "@3xl:grid-cols-4"}`} data-testid={testId}>
      {stats.map((s) => (
        <div key={s.label} className="group relative flex min-w-0 flex-col-reverse justify-end gap-1.5">
          <dt className="text-sm text-zinc-300">
            {s.href ? (
              <Link href={s.href} className="after:absolute after:inset-0 group-hover:text-white group-hover:underline focus-visible:outline-signal">
                {s.label}
              </Link>
            ) : (
              s.label
            )}
          </dt>
          <dd className={`font-display text-3xl leading-none wrap-anywhere tabular-nums @sm:text-4xl @3xl:text-5xl ${s.highlight ? "text-signal" : "text-white"}`}>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FilterTabs({ label, tabs }: { label: string; tabs: { href: string; text: string; current: boolean }[] }) {
  return (
    <nav aria-label={label} className={`${pillTrayClass} max-w-full self-start overflow-x-auto`}>
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.current ? "page" : undefined} className={pillClass}>
          {t.text}
        </Link>
      ))}
    </nav>
  );
}

/** Tables: wrap in `tableWrapClass`; each row highlights on hover. */
export const tableWrapClass = "overflow-x-auto rounded-2xl border border-line bg-surface";
export const thClass = "px-4 py-3 text-xs font-semibold whitespace-nowrap text-zinc-600 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6 dark:text-zinc-400";
export const tdClass = "px-4 py-3.5 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6";
export const trClass = "relative border-t border-line transition-colors hover:bg-brand-soft/50";
/** A link in a row that makes the whole row clickable (the row is `relative`). */
export const rowLinkClass = "font-semibold after:absolute after:inset-0 hover:text-brand";
