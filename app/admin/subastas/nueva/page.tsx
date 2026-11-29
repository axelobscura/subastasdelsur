import type { Metadata } from "next";
import { AdminCrumbs, PageHeader } from "@/components/admin-ui";
import { DEFAULT_AUCTION_TIMEZONE } from "@/lib/time";
import { isAllowedAuctionTimeZone } from "@/lib/timezones";
import { createAuction } from "../actions";
import { AuctionForm } from "../auction-form";

export const metadata: Metadata = { title: "Nueva subasta" };

const defaultZone = process.env.AUCTION_TIMEZONE && isAllowedAuctionTimeZone(process.env.AUCTION_TIMEZONE) ? process.env.AUCTION_TIMEZONE : DEFAULT_AUCTION_TIMEZONE;

// The admin check happens in the layout gate and again in the createAuction action.
export default function NewAuctionPage() {
  return (
    <div className="flex flex-col gap-6">
      <AdminCrumbs section="subastas" current="Nueva subasta" />
      <PageHeader title="Nueva subasta" description="Se guarda como borrador. Después agregas los productos y la publicas." />
      <div className="@container rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <AuctionForm
          action={createAuction}
          submitLabel="Crear borrador"
          defaults={{ title: "", description: "", timezone: defaultZone, startsAt: "", endsAt: "", listed: "on" }}
        />
      </div>
    </div>
  );
}
