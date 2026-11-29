import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Columns, Empty, mutedClass, PageHeader, Panel, primaryLinkClass, type Stat, StatBoard } from "@/components/admin-ui";
import { AuditList } from "@/components/audit-list";
import { AuctionClock } from "@/components/clock";
import { IconPlus } from "@/components/icons";
import { Skeleton } from "@/components/ui";
import { auctionCounts, listAuctions } from "@/lib/admin/auctions";
import { listAuditLog } from "@/lib/admin/audit";
import { bidderCounts, listBidders } from "@/lib/admin/bidders";
import { displayState } from "@/lib/auctions/rules";
import { DEFAULT_AUCTION_TIMEZONE, formatAuctionTimeShort } from "@/lib/time";

export const metadata: Metadata = { title: "Panel de administración" };

const textLinkClass = "text-sm font-semibold text-brand hover:underline";

export default function AdminHome() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Panel de administración"
        actions={
          <Link href="/admin/subastas/nueva" className={primaryLinkClass}>
            <IconPlus aria-hidden className="size-5 shrink-0" />
            Nueva subasta
          </Link>
        }
      />
      <div className="grid gap-8 rounded-2xl bg-board p-5 text-white sm:p-7 xl:grid-cols-2 xl:gap-12">
        <Suspense fallback={<div aria-hidden className="h-28" />}>
          <AuctionSummary />
        </Suspense>
        <Suspense fallback={<div aria-hidden className="h-28" />}>
          <BidderSummary />
        </Suspense>
      </div>
      <Columns
        side={
          <Panel
            id="por-aprobar"
            title="Por aprobar"
            flush
            action={
              <Link href="/admin/postores" className={textLinkClass}>
                Ver postores
              </Link>
            }
          >
            <Suspense fallback={<Skeleton className="m-5 h-24" />}>
              <PendingBidders />
            </Suspense>
          </Panel>
        }
      >
        <Panel
          id="en-curso"
          title="En vivo y próximas"
          flush
          action={
            <Link href="/admin/subastas" className={textLinkClass}>
              Ver todas las subastas
            </Link>
          }
        >
          <Suspense fallback={<Skeleton className="m-5 h-24" />}>
            <CurrentAuctions />
          </Suspense>
        </Panel>
      </Columns>
      <Panel
        id="reciente"
        title="Actividad reciente"
        flush
        action={
          <Link href="/admin/actividad" className={textLinkClass}>
            Ver toda
          </Link>
        }
      >
        <Suspense fallback={<Skeleton className="m-5 h-48" />}>
          <RecentActivity />
        </Suspense>
      </Panel>
    </div>
  );
}

function Summary({ id, title, stats }: { id: string; title: string; stats: Stat[] }) {
  return (
    <section aria-labelledby={id} className="@container flex flex-col gap-5">
      <h2 id={id} className="text-lg font-medium">
        {title}
      </h2>
      <StatBoard stats={stats} compact />
    </section>
  );
}

async function AuctionSummary() {
  const counts = await auctionCounts();
  return (
    <Summary
      id="subastas-title"
      title="Subastas"
      stats={[
        { label: "En vivo", value: counts.live, href: "/admin/subastas?estado=en-vivo", highlight: counts.live > 0 },
        { label: "Programadas", value: counts.upcoming, href: "/admin/subastas?estado=programadas" },
        { label: "Borradores", value: counts.draft, href: "/admin/subastas?estado=borradores" },
        { label: "Finalizadas", value: counts.ended, href: "/admin/subastas?estado=finalizadas" },
      ]}
    />
  );
}

async function BidderSummary() {
  const counts = await bidderCounts();
  return (
    <Summary
      id="postores-title"
      title="Postores"
      stats={[
        { label: "Por aprobar", value: counts.pending, href: "/admin/postores?estado=pendientes", highlight: counts.pending > 0 },
        { label: "Aprobados", value: counts.approved, href: "/admin/postores?estado=aprobados" },
        { label: "Rechazados", value: counts.rejected, href: "/admin/postores?estado=rechazados" },
        { label: "Sin confirmar correo", value: counts.unverified, href: "/admin/postores?estado=sin-confirmar" },
      ]}
    />
  );
}

/** Live auctions first (the one closing soonest on top), then upcoming ones by start. */
async function CurrentAuctions() {
  const { auctions, now } = await listAuctions();
  const inState = (state: "live" | "upcoming") => auctions.filter((a) => displayState(a, now) === state);
  const current = [
    ...inState("live").sort((a, b) => a.endsAt.getTime() - b.endsAt.getTime()),
    ...inState("upcoming").sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()),
  ].slice(0, 6);
  if (!current.length) return <Empty>No hay subastas en vivo ni programadas.</Empty>;
  return (
    <ul className="divide-y divide-line">
      {current.map((a) => (
        <li key={a.id} className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-brand-soft/50 sm:px-6">
          <div className="flex min-w-0 flex-col gap-0.5">
            <Link href={`/admin/subastas/${a.id}`} className="text-lg leading-snug font-semibold wrap-break-word after:absolute after:inset-0 hover:text-brand">
              {a.title}
            </Link>
            <p className={`text-sm ${mutedClass}`}>
              {a.productCount} {a.productCount === 1 ? "lote" : "lotes"}. Cierra el {formatAuctionTimeShort(a.endsAt, a.timezone)}
            </p>
          </div>
          <AuctionClock startsAt={a.startsAt.getTime()} endsAt={a.endsAt.getTime()} serverNow={now.getTime()} status={a.status} />
        </li>
      ))}
    </ul>
  );
}

async function PendingBidders() {
  const pending = await listBidders("pendientes");
  if (!pending.length) return <Empty>No hay postores esperando revisión.</Empty>;
  return (
    <>
      <ul className="divide-y divide-line">
        {pending.slice(0, 5).map((b) => (
          <li key={b.id} className="relative flex flex-col gap-0.5 px-5 py-3.5 transition-colors hover:bg-brand-soft/50 sm:px-6">
            <Link href={`/admin/postores/${b.id}`} className="font-semibold wrap-break-word after:absolute after:inset-0 hover:text-brand">
              {b.name}
            </Link>
            <span className={`text-sm wrap-break-word ${mutedClass}`}>{b.email}</span>
            <span className={`text-xs ${mutedClass}`}>Registro: {formatAuctionTimeShort(b.createdAt, DEFAULT_AUCTION_TIMEZONE)}</span>
          </li>
        ))}
      </ul>
      {pending.length > 5 ? <p className={`border-t border-line px-5 py-3 text-sm sm:px-6 ${mutedClass}`}>Y {pending.length - 5} más.</p> : null}
    </>
  );
}

async function RecentActivity() {
  return <AuditList entries={await listAuditLog(8)} />;
}
