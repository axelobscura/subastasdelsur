import { LiveDot } from "@/components/clock";
import type { DisplayState } from "@/lib/auctions/rules";

/** Same colors as the public phase badges (components/clock.tsx). */
const STYLES: Record<DisplayState, string> = {
  draft: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  upcoming: "bg-brand-soft text-brand-strong",
  live: "bg-red-50 text-red-800 ring-1 ring-red-200 dark:bg-red-950 dark:text-red-100 dark:ring-red-900",
  ended: "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100",
  cancelled: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
};

export function StateBadge({ state, label }: { state: DisplayState; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STYLES[state]}`}>
      {state === "live" ? <LiveDot /> : null}
      {label}
    </span>
  );
}
