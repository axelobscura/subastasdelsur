import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NoPhoto } from "@/components/auction-card";
import { AuctionHero } from "@/components/auction-hero";
import { IconGavel } from "@/components/icons";
import { LotTag, Notice } from "@/components/ui";
import { getAuctionLiveSummary } from "@/lib/bids-db";
import { getCatalogProducts } from "@/lib/catalog";
import { getPublicAuctionMeta, getVisibleAuction } from "@/lib/catalog-access";
import { getDb } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { requestTime } from "@/lib/request-time";
import { mediaUrl } from "@/lib/storage";

type Props = PageProps<"/subastas/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const meta = await getPublicAuctionMeta((await params).slug);
  return meta ? { title: meta.title, description: meta.description, openGraph: { title: meta.title, description: meta.description } } : {};
}

export default function AuctionPage({ params }: Props) {
  return (
    <main className="flex flex-col">
      <Suspense fallback={<div aria-hidden className="h-[38rem] bg-board" />}>
        <AuctionView params={params} />
      </Suspense>
    </main>
  );
}

async function AuctionView({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const visible = await getVisibleAuction(slug);
  if (!visible) notFound();
  const { auction, preview } = visible;
  const serverNow = (await requestTime()).getTime();
  const [products, live] = await Promise.all([getCatalogProducts(auction.id), getAuctionLiveSummary(getDb(), auction.id)]);

  return (
    <>
      {preview || auction.status === "cancelled" ? (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6">
          {preview ? (
            <Notice tone="warning" title="Vista previa">
              Esta subasta es un borrador: solo tú (administrador) puedes verla. <Link href={`/admin/subastas/${auction.id}`} className="underline">Volver a editarla</Link>
            </Notice>
          ) : null}
          {auction.status === "cancelled" ? <Notice tone="danger" title="Subasta cancelada">Esta subasta fue cancelada y no recibirá pujas.</Notice> : null}
        </div>
      ) : null}

      <AuctionHero auction={auction} serverNow={serverNow} />

      <section aria-labelledby="lotes" className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-10">
        <h2 id="lotes" className="font-display border-b border-line pb-3 text-3xl sm:text-4xl">
          Lotes <span className="text-zinc-500">({products.length})</span>
        </h2>
        {products.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
            {products.map((p, i) => {
              const fit = lotCardFit(i, products.length);
              return (
                <li key={p.id} className={fit.item}>
                  <Link
                    href={`/subastas/${auction.slug}/${p.lotNumber}`}
                    className={`group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-brand ${fit.card}`}
                  >
                    <div className={`relative aspect-square bg-zinc-100 dark:bg-zinc-900 ${fit.photo}`}>
                      {p.images[0] ? (
                        <Image src={mediaUrl(p.images[0].key)} alt={p.images[0].alt || p.title} fill sizes={fit.sizes} className="object-cover" />
                      ) : (
                        <NoPhoto />
                      )}
                      <LotTag number={p.lotNumber} className="absolute top-3 left-3" />
                    </div>
                    <div className={`flex flex-1 flex-col gap-3 p-4 ${fit.body}`}>
                      <h3 className="text-lg leading-snug font-semibold group-hover:text-brand">{p.title}</h3>
                      <LotPrice
                        startingPriceCents={p.startingPriceCents}
                        currentPriceCents={live.get(p.id)?.currentPriceCents ?? null}
                        bidCount={live.get(p.id)?.bidCount ?? 0}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-zinc-600 dark:text-zinc-400">Esta subasta todavía no tiene lotes.</p>
        )}
      </section>
    </>
  );
}

/**
 * Stretches the cards of an incomplete last row so it fills the grid (2 columns on tablets, 3 on desktop = 6 tracks).
 * Two left over: half the row each. One left over: the whole row, with the photo beside the text so it isn't cropped to a strip.
 */
function lotCardFit(index: number, count: number) {
  const isLast = index === count - 1;
  const wideTablet = isLast && count % 2 === 1;
  const wideDesktop = isLast && count % 3 === 1;
  const halfDesktop = count % 3 === 2 && index >= count - 2;
  return {
    item: `${wideTablet ? "sm:max-lg:col-span-2" : ""} ${wideDesktop ? "lg:col-span-6" : halfDesktop ? "lg:col-span-3" : "lg:col-span-2"}`,
    card: `${wideTablet ? "sm:max-lg:flex-row" : ""} ${wideDesktop ? "lg:flex-row" : ""}`,
    photo: `${wideTablet ? "sm:max-lg:w-1/2" : ""} ${wideDesktop ? "lg:aspect-3/2 lg:w-1/2" : halfDesktop ? "lg:aspect-3/2" : ""}`,
    body: `${wideTablet ? "sm:max-lg:justify-center sm:max-lg:p-6 sm:max-lg:*:mt-0" : ""} ${wideDesktop ? "lg:justify-center lg:p-8 lg:*:mt-0" : ""}`,
    sizes: `(min-width: 1024px) ${wideDesktop || halfDesktop ? 560 : 360}px, (min-width: 640px) 50vw, 100vw`,
  };
}

function LotPrice({ startingPriceCents, currentPriceCents, bidCount }: { startingPriceCents: number; currentPriceCents: number | null; bidCount: number }) {
  const hasBids = bidCount > 0 && currentPriceCents !== null;
  return (
    <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
      <p>
        <span className="block text-xs text-zinc-500">{hasBids ? "Puja actual" : "Precio de salida"}</span>{" "}
        <span className="font-display block text-2xl leading-tight tabular-nums">{formatMoney(hasBids ? currentPriceCents! : startingPriceCents)}</span>
      </p>
      <p className="inline-flex items-center gap-1 pb-1 text-xs text-zinc-500">
        <IconGavel aria-hidden className="size-3.5 shrink-0" />
        {bidCount === 0 ? "Sin pujas" : bidCount === 1 ? "1 puja" : `${bidCount} pujas`}
      </p>
    </div>
  );
}
