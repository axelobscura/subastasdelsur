import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { AdminCrumbs, PageHeader, secondaryLinkClass, StatBoard, tableWrapClass, tdClass, thClass } from "@/components/admin-ui";
import { IconDownload } from "@/components/icons";
import { Notice, Skeleton } from "@/components/ui";
import { getAuctionResults } from "@/lib/admin/results";
import { getDb } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { LOT_OUTCOME_LABELS, type LotOutcome } from "@/lib/settlement";
import { settleAuction } from "@/lib/settlement-db";
import { formatAuctionTimeShort } from "@/lib/time";

export const metadata: Metadata = { title: "Resultados" };

const OUTCOME_STYLE: Record<LotOutcome, string> = {
  sold: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  reserve_not_met: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  no_bids: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

type Props = PageProps<"/admin/subastas/[id]/resultados">;

export default function ResultsPage({ params }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Results params={params} />
      </Suspense>
    </div>
  );
}

async function Results({ params }: { params: Props["params"] }) {
  const { id } = await params;
  const results = await getAuctionResults(id);
  if (!results) notFound();
  const { auction, phase, lots, summary } = results;
  const ended = auction.status === "published" && phase === "ended";
  // Backup for the worker: settle (emails) right after this response if it hasn't happened yet.
  if (ended && !auction.settledAt) {
    after(() =>
      settleAuction(getDb(), auction.id).catch((error: unknown) => console.error(`[settlement] from results page failed: ${error instanceof Error ? error.message : error}`)),
    );
  }

  return (
    <>
      <AdminCrumbs section="subastas" auction={auction} current="Resultados" />
      <PageHeader
        title={`Resultados: ${auction.title}`}
        actions={
          <a href={`/admin/subastas/${auction.id}/resultados/csv`} className={secondaryLinkClass} download>
            <IconDownload aria-hidden className="size-5 shrink-0" />
            Descargar CSV
          </a>
        }
      />

      {auction.status === "cancelled" ? (
        <Notice tone="danger">Esta subasta fue cancelada: no hay ganadores.</Notice>
      ) : !ended ? (
        <Notice tone="warning" title="Resultados parciales">
          La subasta {phase === "live" ? "sigue en curso" : "todavía no empieza"}: se muestran las pujas más altas por ahora. Cierra el {formatAuctionTimeShort(auction.endsAt, auction.timezone)}.
        </Notice>
      ) : auction.settledAt ? (
        <Notice tone="success">Subasta finalizada. Avisos enviados a los postores el {formatAuctionTimeShort(auction.settledAt, auction.timezone)}.</Notice>
      ) : (
        <Notice tone="info">Subasta finalizada. Enviando los avisos a los postores…</Notice>
      )}

      <div className="@container rounded-2xl bg-board p-5 sm:p-7">
        <StatBoard
          testId="results-summary"
          stats={[
            { label: "Vendidos", value: `${summary.sold} de ${summary.lots}` },
            { label: "Total vendido", value: formatMoney(summary.totalSoldCents) },
            { label: "Reserva no alcanzada", value: summary.reserveNotMet },
            { label: "Sin pujas", value: summary.noBids },
          ]}
        />
      </div>

      <div className={tableWrapClass}>
        <table className="w-full text-left text-sm" data-testid="results-table">
          <thead>
            <tr>
              <th className={thClass}>Lote</th>
              <th className={thClass}>Resultado</th>
              <th className={thClass}>Precio final</th>
              <th className={thClass}>Pujas</th>
              <th className={thClass}>{ended ? "Ganador" : "Puja más alta"}</th>
            </tr>
          </thead>
          <tbody>
            {lots.map((lot) => (
              <tr key={lot.productId} className="border-t border-line align-top">
                <td className={tdClass}>
                  <Link href={`/admin/subastas/${auction.id}/productos/${lot.productId}`} className="text-base font-semibold hover:text-brand hover:underline">
                    {lot.lotNumber}. {lot.title}
                  </Link>
                </td>
                <td className={tdClass}>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${OUTCOME_STYLE[lot.outcome]}`}>{LOT_OUTCOME_LABELS[lot.outcome]}</span>
                </td>
                <td className={`${tdClass} tabular-nums`}>{lot.currentPriceCents === null ? "—" : formatMoney(lot.currentPriceCents)}</td>
                <td className={`${tdClass} tabular-nums`}>{lot.bidCount}</td>
                <td className={tdClass}>
                  {lot.leader ? (
                    <>
                      {lot.leader.name}
                      <span className="block text-xs text-zinc-600 dark:text-zinc-400">
                        <a href={`mailto:${lot.leader.email}`} className="underline">
                          {lot.leader.email}
                        </a>
                        {lot.leader.phone ? ` · ${lot.leader.phone}` : ""}
                      </span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
