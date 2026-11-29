import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminCrumbs, PageHeader } from "@/components/admin-ui";
import { Notice, Skeleton } from "@/components/ui";
import { getAuctionForAdmin } from "@/lib/admin/auctions";
import { lotNumbersInUse } from "@/lib/admin/products";
import { permissions } from "@/lib/auctions/rules";
import { CURRENCY } from "@/lib/money";
import { nextLotNumber } from "@/lib/products/rules";
import { createProduct } from "../actions";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Nuevo producto" };

export default function NewProductPage({ params }: PageProps<"/admin/subastas/[id]/productos/nuevo">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <NewProduct params={params} />
      </Suspense>
    </div>
  );
}

async function NewProduct({ params }: { params: PageProps<"/admin/subastas/[id]/productos/nuevo">["params"] }) {
  const { id } = await params;
  const [result, lots] = await Promise.all([getAuctionForAdmin(id), lotNumbersInUse(id)]);
  if (!result) notFound();
  const can = permissions(result.auction, result.now);
  return (
    <>
      <AdminCrumbs section="subastas" auction={result.auction} current="Nuevo producto" />
      <PageHeader title="Nuevo producto" description={can.editProducts ? "Después de guardarlo podrás subir sus fotos." : undefined} />
      {can.editProducts ? (
        <div className="@container rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <ProductForm
            action={createProduct}
            auctionId={id}
            submitLabel="Crear producto"
            canEditPricing
            canEditContent
            currency={CURRENCY}
            defaults={{ lotNumber: String(nextLotNumber(lots)), title: "", description: "", startingPrice: "", minIncrement: "", reservePrice: "" }}
          />
        </div>
      ) : (
        <Notice tone="warning">La subasta ya empezó o está cancelada: ya no se pueden agregar productos.</Notice>
      )}
    </>
  );
}
