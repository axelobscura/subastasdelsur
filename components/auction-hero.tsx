import { AuctionTimeline } from "@/components/auction-timeline";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AuctionClock, LocalTime } from "@/components/clock";
import { CountdownBoard } from "@/components/countdown-board";
import { IconGavel, IconHome } from "@/components/icons";
import type { CatalogAuction } from "@/lib/catalog";
import { formatAuctionTime } from "@/lib/time";
import { timeZoneLabel } from "@/lib/timezones";

/** The top of an auction's page: title, countdown and the window as a timeline, on the full-width navy board. */
export function AuctionHero({ auction, serverNow }: { auction: CatalogAuction; serverNow: number }) {
  const clock = { startsAt: auction.startsAt.getTime(), endsAt: auction.endsAt.getTime(), serverNow, status: auction.status };
  // Long titles step down so they stay around two or three lines.
  const titleSize = auction.title.length > 70 ? "text-3xl sm:text-5xl" : "text-[2.75rem] sm:text-6xl lg:text-7xl";

  return (
    <header className="bg-board text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-6 pb-8 sm:gap-10 lg:pt-10 lg:pb-12">
        <div className="flex flex-col gap-5 sm:gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              tone="board"
              trail={[
                { label: "Inicio", href: "/", icon: IconHome },
                { label: "Subastas", href: "/subastas", icon: IconGavel },
              ]}
              current={auction.title}
            />
            <AuctionClock {...clock} showCountdown={false} />
          </div>
          <h1 className={`font-display leading-[0.95] wrap-break-word ${titleSize}`}>{auction.title}</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
          <CountdownBoard {...clock} size="lg" />
          {auction.description ? <p className="max-w-[60ch] leading-relaxed whitespace-pre-line text-zinc-300">{auction.description}</p> : null}
        </div>

        <div className="flex flex-col gap-5">
          <AuctionTimeline
            {...clock}
            start={<TimelineDate label="Inicio" instant={auction.startsAt} timezone={auction.timezone} />}
            end={<TimelineDate label="Cierre" instant={auction.endsAt} timezone={auction.timezone} />}
          />
          <p className="text-xs text-zinc-400">
            Horario de {timeZoneLabel(auction.timezone)}. La subasta empieza y termina en el mismo instante para todos.
          </p>
        </div>
      </div>
    </header>
  );
}

function TimelineDate({ label, instant, timezone }: { label: string; instant: Date; timezone: string }) {
  return (
    <>
      <dt className="text-zinc-400">{label}</dt>
      <dd className="mt-0.5 text-base font-semibold first-letter:uppercase">
        {formatAuctionTime(instant, timezone)}
        <LocalTime instant={instant.getTime()} auctionTimeZone={timezone} className="text-zinc-400" />
      </dd>
    </>
  );
}
