import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminCrumbs, Empty, PageHeader, Panel, tdClass, thClass } from "@/components/admin-ui";
import { Notice, Skeleton } from "@/components/ui";
import { getAuctionForAdmin } from "@/lib/admin/auctions";
import { getProductBids, getProductForAdmin } from "@/lib/admin/products";
import { permissions } from "@/lib/auctions/rules";
import { CURRENCY, centsToInput, formatMoney } from "@/lib/money";
import { MAX_IMAGES_PER_PRODUCT } from "@/lib/products/rules";
import { mediaUrl } from "@/lib/storage";
import { formatAuctionTimeShort } from "@/lib/time";
import { updateProduct } from "../actions";
import { ProductForm } from "../product-form";
import { DeleteProduct } from "./delete-product";
import { ImageControls } from "./image-controls";
import { PhotoUploader } from "./photo-uploader";

export const metadata: Metadata = { title: "Editar producto" };

type Props = PageProps<"/admin/subastas/[id]/productos/[pid]">;

export default function ProductAdminPage({ params, searchParams }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <ProductAdmin params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProductAdmin({ params, searchParams }: { params: Props["params"]; searchParams: Props["searchParams"] }) {
  const [{ id, pid }, { creado }] = await Promise.all([params, searchParams]);
  const [auctionResult, productResult] = await Promise.all([getAuctionForAdmin(id), getProductForAdmin(id, pid)]);
  if (!auctionResult || !productResult) notFound();
  const { auction, now } = auctionResult;
  const { product, images } = productResult;
  const can = permissions(auction, now);

  return (
    <>
      <AdminCrumbs section="subastas" auction={auction} current={`Lote ${product.lotNumber}`} lot />
      <PageHeader title={`Lote ${product.lotNumber}: ${product.title}`} />
      {creado ? <Notice tone="success">Producto creado. Ahora sube sus fotos: la primera es la portada.</Notice> : null}

      {/* Photos and bids on the left; the form stays in reach on the right. */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel id="fotos" title={`Fotos (${images.length}/${MAX_IMAGES_PER_PRODUCT})`}>
            {images.length === 0 ? <Notice tone="warning">Este producto todavía no tiene fotos. Necesita al menos una para publicar la subasta.</Notice> : null}
            {images.length ? (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-6 @xl:grid-cols-3 @4xl:grid-cols-4" data-testid="photo-grid">
                {images.map((image, index) => (
                  <li key={image.id} className="flex flex-col gap-2">
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                      <Image
                        src={mediaUrl(image.storageKey)}
                        alt={image.alt || `Foto ${index + 1} de ${product.title}`}
                        fill
                        sizes="(min-width: 1024px) 220px, 45vw"
                        className="object-contain"
                      />
                      {index === 0 ? <span className="absolute top-2 left-2 rounded-md bg-signal px-2 py-1 text-xs font-bold text-board">Portada</span> : null}
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {image.width}×{image.height}
                    </p>
                    {can.editProductContent ? (
                      <ImageControls auctionId={id} productId={pid} imageId={image.id} isFirst={index === 0} isLast={index === images.length - 1} />
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {can.editProductContent ? <PhotoUploader auctionId={id} productId={pid} remaining={MAX_IMAGES_PER_PRODUCT - images.length} /> : null}
          </Panel>
          <Suspense fallback={<Skeleton className="h-24" />}>
            <BidsSection productId={pid} timezone={auction.timezone} />
          </Suspense>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <Panel id="datos" title="Datos del producto">
            <ProductForm
              action={updateProduct}
              auctionId={id}
              productId={pid}
              submitLabel="Guardar producto"
              canEditPricing={can.editProducts}
              canEditContent={can.editProductContent}
              currency={CURRENCY}
              defaults={{
                lotNumber: String(product.lotNumber),
                title: product.title,
                description: product.description,
                startingPrice: centsToInput(product.startingPriceCents),
                minIncrement: centsToInput(product.minIncrementCents),
                reservePrice: centsToInput(product.reservePriceCents),
              }}
            />
          </Panel>
          {can.editProducts ? (
            <Panel id="eliminar" title="Eliminar lote">
              <DeleteProduct auctionId={id} productId={pid} />
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}

async function BidsSection({ productId, timezone }: { productId: string; timezone: string }) {
  const bids = await getProductBids(productId);
  return (
    <Panel id="pujas" title={`Pujas (${bids.length})`} flush>
      {bids.length === 0 ? (
        <Empty>Todavía no hay pujas.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" data-testid="admin-bids">
            <thead>
              <tr>
                <th className={thClass}>Monto</th>
                <th className={thClass}>Postor</th>
                <th className={thClass}>Hora</th>
              </tr>
            </thead>
            <tbody>
              {bids.map((b) => (
                <tr key={b.id} className="border-t border-line">
                  <td className={`${tdClass} text-base font-semibold whitespace-nowrap tabular-nums`}>
                    {formatMoney(b.amountCents)}
                    {b.leading ? <span className="ml-2 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">Más alta</span> : null}
                  </td>
                  <td className={tdClass}>
                    {b.bidderName}
                    <a href={`mailto:${b.bidderEmail}`} className="block text-xs text-zinc-600 hover:underline dark:text-zinc-400">
                      {b.bidderEmail}
                    </a>
                  </td>
                  <td className={`${tdClass} whitespace-nowrap`}>{formatAuctionTimeShort(b.createdAt, timezone)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
