"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** A link with aria-current="page" while the pathname is `match` or below it (only `match` itself with `exact`). */
export function ActiveLink({ href, match, exact = false, className, children }: { href: string; match: string; exact?: boolean; className: string; children: ReactNode }) {
  const pathname = usePathname();
  const current = pathname === match || (!exact && pathname.startsWith(`${match}/`));
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={className}>
      {children}
    </Link>
  );
}
