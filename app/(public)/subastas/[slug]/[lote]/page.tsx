import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuctionTimes } from "@/components/auction-times";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Gallery } from "@/components/gallery";
import { IconGavel, IconHome, IconPackage } from "@/components/icons";
import { LotRail, LotSteps } from "@/components/lot-rail";
import { LiveLot, type Viewer } from "@/components/live-lot";
import { LotTag, Notice, Skeleton } from "@/components/ui";
import { getAuctionBySlug, getCatalogProduct, getCatalogProducts } from "@/lib/catalog";
import { getVisibleAuction } from "@/lib/catalog-access";
import { getLotState } from "@/lib/bids-db";
import { getCurrentUser } from "@/lib/dal";
import { getDb } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { mediaUrl } from "@/lib/storage";

type Props = PageProps<"/subastas/[slug]/[lote]">;

function parseLot(value: string): number | null {
  return /^\d{1,4}$/.test(value) ? Number(value) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lote } = await params;
  const auction = await getAuctionBySlug(slug);
  const lot = parseLot(lote);
  if (!auction || auction.status === "draft" || lot === null) return {};
  const found = await getCatalogProduct(auction.id, lot);
  if (!found) return {};
  const title = `Lote ${found.lotNumber}: ${found.title} · ${auction.title}`;
  const description = `${found.description.trim().replace(/\s+/g, " ").slice(0, 150) || found.title}. Precio de salida ${formatMoney(found.startingPriceCents)}.`;
  return { title, description, openGraph: { title, description } };
}

export default function LotPage({ params }: Props) {
  return (
    <main className="flex flex-col">
      <Suspense fallback={<div aria-hidden className="h-[38rem]" />}>
        <LotView params={params} />
      </Suspense>
    </main>
  );
}

async function LotView({ params }: { params: Props["params"] }) {
  const { slug, lote } = await params;
  const lot = parseLot(lote);
  const visible = lot === null ? null : await getVisibleAuction(slug);
  if (!visible || lot === null) notFound();
  const { auction, preview } = visible;
  const lots = await getCatalogProducts(auction.id);
  const at = lots.findIndex((l) => l.lotNumber === lot);
  if (at < 0) notFound();
  const item = lots[at];

  return (
    <>
      <div className="bg-board text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-5 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Breadcrumbs
              tone="board"
              trail={[
                { label: "Inicio", href: "/", icon: IconHome },
                { label: "Subastas", href: "/subastas", icon: IconGavel },
                { label: auction.title, href: `/subastas/${auction.slug}`, icon: IconPackage },
              ]}
              current={`Lote ${item.lotNumber}`}
              lot
            />
            <LotSteps slug={auction.slug} previous={lots[at - 1]?.lotNumber} next={lots[at + 1]?.lotNumber} />
          </div>
          <LotRail slug={auction.slug} lots={lots} current={item.lotNumber} />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
        {preview ? (
          <Notice tone="warning" title="Vista previa">
            Esta subasta es un borrador: solo tú (administrador) puedes verla.
          </Notice>
        ) : null}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Gallery
            title={item.title}
            images={item.images.map((image, i) => ({ src: mediaUrl(image.key), width: image.width, height: image.height, alt: image.alt || `${item.title}, foto ${i + 1}` }))}
          />
          <div className="flex flex-col gap-5">
            <div className="flex flex-col items-start gap-3">
              <LotTag number={item.lotNumber} className="text-sm" />
              <h1 className="font-display text-4xl leading-[1.05]">{item.title}</h1>
            </div>

            <Suspense fallback={<Skeleton className="h-64" />}>
              <LiveLotSection productId={item.id} slug={auction.slug} lot={item.lotNumber} auctionTimeZone={auction.timezone} />
            </Suspense>

            {item.description ? (
              <div className="flex flex-col gap-2 border-t border-line pt-5">
                <h2 className="font-semibold">Descripción</h2>
                <p className="whitespace-pre-line leading-relaxed text-zinc-700 dark:text-zinc-300">{item.description}</p>
              </div>
            ) : null}
          </div>
        </div>

        <AuctionTimes auction={auction} />
      </div>
    </>
  );
}

/** Live price, bids and the bid form. Reads the session and live data, so it streams in. */
async function LiveLotSection({ productId, slug, lot, auctionTimeZone }: { productId: string; slug: string; lot: number; auctionTimeZone: string }) {
  const user = await getCurrentUser();
  const state = await getLotState(getDb(), productId, user?.id ?? null);
  if (!state) notFound();
  const viewer: Viewer = !user ? "guest" : user.role === "admin" ? "admin" : user.approvalStatus === "approved" ? "approved" : user.approvalStatus;
  return <LiveLot initial={state} viewer={viewer} loginHref={`/entrar?next=${encodeURIComponent(`/subastas/${slug}/${lot}`)}`} auctionTimeZone={auctionTimeZone} />;
}
