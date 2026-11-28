"use client";

/**
 * The auction's window drawn to scale: start on the left, close on the right, "now" in between.
 * Ticks from the server's time, like every clock on the site. Each segment is one unit of the
 * countdown, measured back from the close, so "7 días" left is seven segments to the right of now.
 */
import type { ReactNode } from "react";
import { auctionPhase } from "@/lib/time";
import { useServerNow } from "./clock";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

type Props = {
  startsAt: number;
  endsAt: number;
  serverNow: number;
  status: "draft" | "published" | "cancelled";
  /** Server-rendered dates (see AuctionHero). */
  start: ReactNode;
  end: ReactNode;
};

/** Segment boundaries as fractions of the window: days, or hours for a one-day auction. Too many to read: none. */
function marks(startsAt: number, endsAt: number): number[] {
  const length = endsAt - startsAt;
  const unit = length > DAY ? DAY : HOUR;
  if (length / unit > 31) return [];
  const out: number[] = [];
  for (let t = endsAt - unit; t > startsAt; t -= unit) out.push((t - startsAt) / length);
  return out;
}

export function AuctionTimeline({ startsAt, endsAt, serverNow, status, start, end }: Props) {
  const now = useServerNow(serverNow);
  const phase = auctionPhase(new Date(startsAt), new Date(endsAt), new Date(now));
  const running = status !== "cancelled" && phase === "live";
  const progress = status === "cancelled" ? 0 : Math.min(1, Math.max(0, (now - startsAt) / (endsAt - startsAt)));

  return (
    <div className="flex flex-col gap-5" data-testid="auction-times">
      <div className="relative h-2" aria-hidden>
        <div className="absolute inset-0 overflow-hidden rounded-full bg-white/15">
          <div className="h-full bg-signal" style={{ width: `${progress * 100}%` }} />
          {marks(startsAt, endsAt).map((at) => (
            <span key={at} className="absolute inset-y-0 w-1 -translate-x-1/2 bg-board" style={{ left: `${at * 100}%` }} />
          ))}
        </div>
        {running ? (
          <span
            className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-board bg-signal ring-2 ring-signal"
            style={{ left: `clamp(0.75rem, ${progress * 100}%, calc(100% - 0.75rem))` }}
          />
        ) : null}
      </div>
      <dl className="grid gap-5 text-sm sm:grid-cols-2 sm:gap-10">
        <div>{start}</div>
        <div className="sm:text-right">{end}</div>
      </dl>
    </div>
  );
}
