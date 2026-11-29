/**
 * The trail to the current page: interlocking segments that get stronger the deeper they go and
 * end in an auction lot tag, punched hole included. Long names are cut and open on hover or focus.
 * On phones the first steps shrink to their icon; the parent and the current page keep their names.
 */
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { IconGavel } from "./icons";

export type Crumb = { label: string; href: string; icon: typeof IconGavel };

type Props = {
  /** From the top down to the parent. */
  trail: Crumb[];
  current: ReactNode;
  /** "board": on the navy board. */
  tone?: "page" | "board";
  /** The current page is a lot: its tag is yellow, like every lot tag. */
  lot?: boolean;
};

/** Background of each step, from the top: tinted further towards the brand at every level. */
const DEPTH = {
  page: ["bg-[color-mix(in_srgb,var(--brand)_10%,var(--background))]", "bg-[color-mix(in_srgb,var(--brand)_18%,var(--background))]", "bg-[color-mix(in_srgb,var(--brand)_27%,var(--background))]"],
  board: ["bg-[color-mix(in_srgb,white_9%,var(--board))]", "bg-[color-mix(in_srgb,white_16%,var(--board))]", "bg-[color-mix(in_srgb,white_23%,var(--board))]"],
};
const LINK = {
  page: "text-brand-strong hover:bg-brand hover:text-(--on-brand) focus-visible:bg-brand focus-visible:text-(--on-brand)",
  board: "text-white hover:bg-white hover:text-board focus-visible:bg-white focus-visible:text-board",
};
const CURRENT = { page: "bg-brand text-(--on-brand)", board: "bg-white text-board" };

/** Chevrons that slot into each other: a point on the right, a notch on the left; the tag has a straight end. */
const SHAPE = {
  first: "polygon(0 0, calc(100% - 0.8rem) 0, 100% 50%, calc(100% - 0.8rem) 100%, 0 100%)",
  middle: "polygon(0 0, calc(100% - 0.8rem) 0, 100% 50%, calc(100% - 0.8rem) 100%, 0 100%, 0.8rem 50%)",
  tag: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 0.8rem 50%)",
};
const OVERLAP = "-ml-[calc(0.8rem-3px)]";
/** On load each step slides out from under the one before it. */
const STEP = "transition-[opacity,translate] duration-500 ease-out starting:-translate-x-6 starting:opacity-0 motion-reduce:transition-none";
const delay = (i: number): CSSProperties => ({ transitionDelay: `${i * 70}ms` });

export function Breadcrumbs({ trail, current, tone = "page", lot = false }: Props) {
  return (
    <nav aria-label="Ruta de navegación" className="min-w-0 max-w-full self-start">
      <ol className="font-nav flex min-w-0 text-[0.95rem] leading-none">
        {trail.map((step, i) => {
          const parent = i === trail.length - 1;
          return (
            <li key={step.href} className={`${STEP} ${i > 0 ? OVERLAP : ""} ${parent ? "min-w-0" : "shrink-0"}`} style={delay(i)}>
              <Link
                href={step.href}
                style={{ clipPath: i === 0 ? SHAPE.first : SHAPE.middle }}
                className={`group flex h-10 items-center gap-2 pr-6 outline-none transition-colors ${i === 0 ? "rounded-l-lg pl-3.5" : "pl-7"} ${DEPTH[tone][Math.min(i, 2)]} ${LINK[tone]}`}
              >
                <step.icon aria-hidden className={`size-4 shrink-0 ${parent ? "hidden sm:block" : ""}`} />
                <span
                  className={`overflow-hidden leading-tight text-ellipsis whitespace-nowrap transition-[max-width] duration-300 ease-out motion-reduce:transition-none ${parent ? "max-w-[20ch]" : "sr-only sm:not-sr-only"} sm:max-w-[22ch] sm:group-hover:max-w-[60ch] sm:group-focus-visible:max-w-[60ch]`}
                >
                  {step.label}
                </span>
              </Link>
            </li>
          );
        })}
        <li className={`${STEP} ${OVERLAP} max-w-[55%] min-w-0 shrink-0 sm:max-w-none sm:shrink`} style={delay(trail.length)}>
          <span aria-current="page" style={{ clipPath: SHAPE.tag }} className={`flex h-10 items-center gap-3 rounded-r-lg pr-3.5 pl-7 ${lot ? "bg-signal text-board" : CURRENT[tone]}`}>
            <span className="overflow-hidden leading-tight font-bold text-ellipsis whitespace-nowrap sm:max-w-[32ch]">{current}</span>
            {/* The punched hole of the tag */}
            <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${tone === "board" ? "bg-board" : "bg-background"}`} />
          </span>
        </li>
      </ol>
    </nav>
  );
}
