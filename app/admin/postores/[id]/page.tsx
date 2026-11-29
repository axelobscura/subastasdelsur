import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminCrumbs, mutedClass, PageHeader, Panel } from "@/components/admin-ui";
import { Notice, Skeleton } from "@/components/ui";
import { getBidder } from "@/lib/admin/bidders";
import { DEFAULT_AUCTION_TIMEZONE, formatAuctionTime } from "@/lib/time";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Revisar postor" };

const STATUS = {
  pending: { label: "Pendiente de aprobación", tone: "warning" },
  approved: { label: "Aprobado", tone: "success" },
  rejected: { label: "Rechazado", tone: "danger" },
} as const;

export default function BidderPage({ params }: PageProps<"/admin/postores/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-72" />}>
        <Bidder params={params} />
      </Suspense>
    </div>
  );
}

async function Bidder({ params }: { params: PageProps<"/admin/postores/[id]">["params"] }) {
  const { id } = await params;
  const bidder = await getBidder(id);
  if (!bidder) notFound();
  const tz = DEFAULT_AUCTION_TIMEZONE;
  const status = STATUS[bidder.approvalStatus];

  return (
    <>
      <AdminCrumbs section="postores" current={bidder.name} />
      <PageHeader title={bidder.name} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel id="datos" title="Datos del postor">
          <dl className="divide-y divide-line">
            {[
              [
                "Correo",
                <a key="correo" href={`mailto:${bidder.email}`} className="font-medium text-brand wrap-anywhere hover:underline">
                  {bidder.email}
                </a>,
              ],
              [
                "Teléfono",
                <a key="telefono" href={`tel:${bidder.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-brand hover:underline">
                  {bidder.phone}
                </a>,
              ],
              ["Registro", formatAuctionTime(bidder.createdAt, tz)],
            ].map(([label, value]) => (
              <div key={label as string} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                <dt className={`text-sm ${mutedClass}`}>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel id="revision" title="Revisión">
          <Notice tone={bidder.emailVerified ? status.tone : "info"} title={bidder.emailVerified ? status.label : "Correo sin confirmar"}>
            {bidder.reviewedAt ? (
              <>
                Revisado el {formatAuctionTime(bidder.reviewedAt, tz)}
                {bidder.reviewerName ? ` por ${bidder.reviewerName}` : ""}.{bidder.reviewNote ? ` Nota: ${bidder.reviewNote}` : ""}
              </>
            ) : bidder.emailVerified ? (
              "Confirmó su correo y espera tu revisión."
            ) : (
              "Todavía no abre el enlace de confirmación que le enviamos."
            )}
          </Notice>
          <ReviewForm id={bidder.id} status={bidder.approvalStatus} emailVerified={bidder.emailVerified} />
        </Panel>
      </div>
    </>
  );
}
