import Image from "next/image";
import Link from "next/link";
import { Empty, Panel, primaryLinkClass } from "@/components/admin-ui";
import { NoPhoto } from "@/components/auction-card";
import { IconPlus } from "@/components/icons";
import { listProducts } from "@/lib/admin/products";
import { formatMoney } from "@/lib/money";
import { mediaUrl } from "@/lib/storage";

export async function ProductsSection({ auctionId, canEditProducts }: { auctionId: string; canEditProducts: boolean }) {
  const products = await listProducts(auctionId);
  return (
    <Panel
      id="productos"
      title={`Productos (${products.length})`}
      flush
      action={
        canEditProducts ? (
          <Link href={`/admin/subastas/${auctionId}/productos/nuevo`} className={primaryLinkClass}>
            <IconPlus aria-hidden className="size-5 shrink-0" />
            Agregar producto
          </Link>
        ) : null
      }
    >
      {products.length === 0 ? (
        <Empty>Todavía no hay productos. Agrega al menos uno, con fotos, para poder publicar.</Empty>
      ) : (
        <ul className="divide-y divide-line">
          {products.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/subastas/${auctionId}/productos/${p.id}`} className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-brand-soft/50 sm:px-6">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
                  {p.coverKey ? <Image src={mediaUrl(p.coverKey)} alt="" fill sizes="64px" className="object-cover" /> : <NoPhoto />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-lg leading-snug font-semibold group-hover:text-brand">
                    Lote {p.lotNumber}: {p.title}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Salida {formatMoney(p.startingPriceCents)} · incremento {formatMoney(p.minIncrementCents)}
                    {p.reservePriceCents != null ? ` · reserva ${formatMoney(p.reservePriceCents)}` : ""}
                    {p.bidCount > 0 && p.currentPriceCents != null ? ` · puja actual ${formatMoney(p.currentPriceCents)} (${p.bidCount})` : ""}
                  </p>
                </div>
                <span className={`text-sm whitespace-nowrap ${p.imageCount ? "text-zinc-600 dark:text-zinc-400" : "font-medium text-amber-700 dark:text-amber-400"}`}>
                  {p.imageCount ? `${p.imageCount} foto${p.imageCount === 1 ? "" : "s"}` : "Sin fotos"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
