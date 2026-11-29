import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Empty, FilterTabs, mutedClass, PageHeader, rowLinkClass, tableWrapClass, tdClass, thClass, trClass } from "@/components/admin-ui";
import { Skeleton } from "@/components/ui";
import { bidderTabs, listBidders, parseBidderTab, type BidderTab } from "@/lib/admin/bidders";
import { DEFAULT_AUCTION_TIMEZONE, formatAuctionTimeShort } from "@/lib/time";

export const metadata: Metadata = { title: "Postores" };

export default function BiddersPage({ searchParams }: PageProps<"/admin/postores">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Postores" />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <BiddersTabs searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BiddersTabs({ searchParams }: { searchParams: PageProps<"/admin/postores">["searchParams"] }) {
  const tab = parseBidderTab((await searchParams).estado);
  const bidders = await listBidders(tab);
  return (
    <>
      <FilterTabs
        label="Filtrar por estado"
        tabs={(Object.keys(bidderTabs) as BidderTab[]).map((key) => ({ href: `/admin/postores?estado=${key}`, text: bidderTabs[key].label, current: key === tab }))}
      />
      <div className={tableWrapClass}>
        {bidders.length === 0 ? (
          <Empty>No hay postores en esta lista.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className={thClass}>Nombre</th>
                <th className={thClass}>Correo</th>
                <th className={thClass}>Teléfono</th>
                <th className={thClass}>Registro</th>
              </tr>
            </thead>
            <tbody>
              {bidders.map((b) => (
                <tr key={b.id} className={trClass}>
                  <td className={`${tdClass} text-base`}>
                    <Link href={`/admin/postores/${b.id}`} className={rowLinkClass}>
                      {b.name}
                    </Link>
                  </td>
                  <td className={tdClass}>{b.email}</td>
                  <td className={`${tdClass} whitespace-nowrap`}>{b.phone}</td>
                  <td className={`${tdClass} whitespace-nowrap ${mutedClass}`}>{formatAuctionTimeShort(b.createdAt, DEFAULT_AUCTION_TIMEZONE)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
