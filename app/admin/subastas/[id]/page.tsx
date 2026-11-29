import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminCrumbs, Columns, mutedClass, PageHeader, Panel, secondaryLinkClass } from "@/components/admin-ui";
import { AuctionTimeline } from "@/components/auction-timeline";
import { AuditList } from "@/components/audit-list";
import { IconTrophy } from "@/components/icons";
import { Notice, Skeleton } from "@/components/ui";
import { getAuctionForAdmin } from "@/lib/admin/auctions";
import { auctionAuditLog } from "@/lib/admin/audit";
import { DISPLAY_STATE_LABELS, displayState, permissions, publishProblems } from "@/lib/auctions/rules";
import { formatAuctionTime, instantToWallClock } from "@/lib/time";
import { timeZoneLabel } from "@/lib/timezones";
import { updateAuction } from "../actions";
import { AuctionForm } from "../auction-form";
import { StateBadge } from "../state-badge";
import { ProductsSection } from "./products-section";
import { StatusActions } from "./status-actions";

export const metadata: Metadata = { title: "Editar subasta" };

export default function AuctionAdminPage({ params, searchParams }: PageProps<"/admin/subastas/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <AuctionAdmin params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AuctionAdmin({
  params,
  searchParams,
}: {
  params: PageProps<"/admin/subastas/[id]">["params"];
  searchParams: PageProps<"/admin/subastas/[id]">["searchParams"];
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const result = await getAuctionForAdmin(id);
  if (!result) notFound();
  const { auction, now } = result;
  const state = displayState(auction, now);
  const can = permissions(auction, now);
  const problems = can.publish ? publishProblems(auction, now) : [];

  return (
    <>
      <AdminCrumbs section="subastas" current={auction.title} />
      <PageHeader title={auction.title} badge={<StateBadge state={state} label={DISPLAY_STATE_LABELS[state]} />} />
      {query.creada ? <Notice tone="success">Borrador creado. Ahora agrega los productos y publícala cuando esté lista.</Notice> : null}
      {query["producto-eliminado"] ? <Notice tone="success">Producto eliminado.</Notice> : null}

      <div className="flex flex-col gap-6 rounded-2xl bg-board p-5 text-white sm:p-7" data-testid="auction-summary">
        <AuctionTimeline
          startsAt={auction.startsAt.getTime()}
          endsAt={auction.endsAt.getTime()}
          serverNow={now.getTime()}
          status={auction.status}
          start={<SummaryDate label="Inicio" value={formatAuctionTime(auction.startsAt, auction.timezone)} />}
          end={<SummaryDate label="Cierre" value={formatAuctionTime(auction.endsAt, auction.timezone)} />}
        />
        <dl className="grid gap-x-8 gap-y-4 border-t border-board-line pt-5 text-sm sm:grid-cols-2 xl:grid-cols-[auto_auto_minmax(0,1fr)_auto]">
          <SummaryItem label="Zona horaria">{timeZoneLabel(auction.timezone)}</SummaryItem>
          <SummaryItem label="UTC">
            <span className="text-xs tabular-nums">
              <span className="whitespace-nowrap">{auction.startsAt.toISOString()} →</span> <span className="whitespace-nowrap">{auction.endsAt.toISOString()}</span>
            </span>
          </SummaryItem>
          <SummaryItem label="Página pública">
            <Link href={`/subastas/${auction.slug}`} className="underline underline-offset-2 wrap-anywhere hover:text-signal focus-visible:outline-signal">
              /subastas/{auction.slug}
            </Link>
            {state === "draft" ? <span className="block text-xs text-zinc-300">Vista previa: solo tú la ves.</span> : null}
            {!auction.listed ? <span className="block text-xs text-zinc-300">No listada: solo con el enlace.</span> : null}
          </SummaryItem>
          {auction.createdByName ? <SummaryItem label="Creada por">{auction.createdByName}</SummaryItem> : null}
        </dl>
      </div>

      <Columns
        side={
          <>
            <Panel id="estado" title="Estado">
              {state === "cancelled" ? (
                <p className={`text-sm ${mutedClass}`}>Esta subasta fue cancelada.</p>
              ) : state === "ended" ? (
                <p className={`text-sm ${mutedClass}`}>Esta subasta ya terminó.</p>
              ) : null}
              {state === "live" || state === "ended" ? (
                <Link href={`/admin/subastas/${auction.id}/resultados`} className={secondaryLinkClass}>
                  <IconTrophy aria-hidden className="size-5 shrink-0" />
                  {state === "ended" ? "Ver resultados" : "Ver resultados parciales"}
                </Link>
              ) : null}
              <StatusActions id={auction.id} can={can} publishProblems={problems} />
            </Panel>
            <div className="order-last min-w-0">
              <Panel id="historial" title="Historial" flush>
                <Suspense fallback={<Skeleton className="m-5 h-24" />}>
                  <AuctionHistory auctionId={auction.id} />
                </Suspense>
              </Panel>
            </div>
          </>
        }
      >
        <Suspense fallback={<Skeleton className="h-32" />}>
          <ProductsSection auctionId={auction.id} canEditProducts={can.editProducts} />
        </Suspense>

        <Panel id="datos" title="Datos de la subasta">
          <AuctionForm
            action={updateAuction}
            id={auction.id}
            submitLabel="Guardar cambios"
            canEditText={can.editText}
            canEditWindow={can.editWindow}
            defaults={{
              title: auction.title,
              description: auction.description,
              timezone: auction.timezone,
              startsAt: instantToWallClock(auction.startsAt, auction.timezone),
              endsAt: instantToWallClock(auction.endsAt, auction.timezone),
              listed: auction.listed ? "on" : "off",
            }}
          />
        </Panel>
      </Columns>
    </>
  );
}

async function AuctionHistory({ auctionId }: { auctionId: string }) {
  return (
    <div role="region" aria-label="Cambios" tabIndex={0} className="max-h-[36rem] overflow-y-auto focus-visible:outline-offset-[-2px]">
      <AuditList entries={await auctionAuditLog(auctionId)} />
    </div>
  );
}

function SummaryDate({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-zinc-300">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold first-letter:uppercase">{value}</dd>
    </>
  );
}

function SummaryItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-zinc-300">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  );
}
