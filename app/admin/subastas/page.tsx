import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Empty, FilterTabs, PageHeader, primaryLinkClass, rowLinkClass, tableWrapClass, tdClass, thClass, trClass } from "@/components/admin-ui";
import { IconPlus } from "@/components/icons";
import { Notice, Skeleton } from "@/components/ui";
import { listAuctions } from "@/lib/admin/auctions";
import { DISPLAY_STATE_LABELS, type DisplayState, displayState } from "@/lib/auctions/rules";
import { formatAuctionTimeShort } from "@/lib/time";
import { StateBadge } from "./state-badge";

export const metadata: Metadata = { title: "Subastas" };

const TABS: Record<string, { label: string; state: DisplayState }> = {
  "en-vivo": { label: "En vivo", state: "live" },
  programadas: { label: "Programadas", state: "upcoming" },
  borradores: { label: "Borradores", state: "draft" },
  finalizadas: { label: "Finalizadas", state: "ended" },
  canceladas: { label: "Canceladas", state: "cancelled" },
};

export default function AuctionsPage({ searchParams }: PageProps<"/admin/subastas">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Subastas"
        actions={
          <Link href="/admin/subastas/nueva" className={primaryLinkClass}>
            <IconPlus aria-hidden className="size-5 shrink-0" />
            Nueva subasta
          </Link>
        }
      />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <AuctionsTable searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AuctionsTable({ searchParams }: { searchParams: PageProps<"/admin/subastas">["searchParams"] }) {
  const [{ eliminada, estado }, { auctions, now }] = await Promise.all([searchParams, listAuctions()]);
  const all = auctions.map((a) => ({ ...a, state: displayState(a, now) }));
  const tab = typeof estado === "string" && Object.hasOwn(TABS, estado) ? estado : null;
  const shown = tab ? all.filter((a) => a.state === TABS[tab].state) : all;

  return (
    <>
      {eliminada ? <Notice tone="success">Borrador eliminado.</Notice> : null}
      <FilterTabs
        label="Filtrar por estado"
        tabs={[
          { href: "/admin/subastas", text: `Todas (${all.length})`, current: tab === null },
          ...Object.entries(TABS).map(([key, t]) => ({
            href: `/admin/subastas?estado=${key}`,
            text: `${t.label} (${all.filter((a) => a.state === t.state).length})`,
            current: key === tab,
          })),
        ]}
      />
      {shown.length === 0 ? (
        <div className={tableWrapClass}>
          <Empty>{all.length === 0 ? "Todavía no hay subastas. Crea la primera con «Nueva subasta»." : "No hay subastas en este estado."}</Empty>
        </div>
      ) : (
        <div className={tableWrapClass}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className={thClass}>Subasta</th>
                <th className={thClass}>Estado</th>
                <th className={thClass}>Inicio</th>
                <th className={thClass}>Cierre</th>
                <th className={`${thClass} text-right`}>Productos</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => (
                <tr key={a.id} className={trClass}>
                  <td className={`${tdClass} min-w-56 text-base`}>
                    <Link href={`/admin/subastas/${a.id}`} className={rowLinkClass}>
                      {a.title}
                    </Link>
                  </td>
                  <td className={tdClass}>
                    <StateBadge state={a.state} label={DISPLAY_STATE_LABELS[a.state]} />
                  </td>
                  <td className={`${tdClass} whitespace-nowrap`}>{formatAuctionTimeShort(a.startsAt, a.timezone)}</td>
                  <td className={`${tdClass} whitespace-nowrap`}>{formatAuctionTimeShort(a.endsAt, a.timezone)}</td>
                  <td className={`${tdClass} text-right tabular-nums`}>{a.productCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
