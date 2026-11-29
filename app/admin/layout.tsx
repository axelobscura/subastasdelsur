import Link from "next/link";
import { Suspense } from "react";
import { IconActivity, IconDashboard, IconExternal, IconGavel, IconSignOut, IconUsers } from "@/components/icons";
import { NavLink } from "@/components/nav-link";
import { SiteLogo } from "@/components/site-logo";
import { Skeleton } from "@/components/ui";
import { requireAdmin } from "@/lib/dal";
import { signOut } from "@/lib/sign-out";

const sectionClass =
  "font-nav flex flex-1 items-center justify-center gap-2.5 rounded-lg px-2 py-2 text-[0.95rem] whitespace-nowrap text-zinc-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-signal " +
  "aria-[current=page]:bg-white aria-[current=page]:text-board sm:px-3 lg:flex-none lg:justify-start lg:py-2.5 lg:text-[1.05rem]";
const footerActionClass =
  "font-nav flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[0.95rem] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-signal lg:text-base";

// The gate here is for UX only. Every admin page and action checks requireAdmin() itself,
// because layouts don't re-render on client-side navigation.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      {/* Phones: a bar on top. Desktop: a sidebar that stays in place. */}
      <header className="bg-board text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <nav aria-label="Administración" className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3 lg:h-full lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-8 lg:px-4 lg:py-6">
          <Link href="/admin" aria-label="Subastas del Sur Admin" className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-signal lg:px-2">
            <SiteLogo tone="dark" className="h-9 w-auto lg:h-12" />
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-xs font-semibold" aria-hidden>
              Admin
            </span>
          </Link>
          <div className="order-last flex w-full gap-1 lg:order-none lg:flex-col">
            <NavLink href="/admin" match="/admin" exact className={sectionClass}>
              <IconDashboard aria-hidden className="hidden size-4 shrink-0 sm:block lg:size-5" />
              Panel
            </NavLink>
            <NavLink href="/admin/subastas" match="/admin/subastas" className={sectionClass}>
              <IconGavel aria-hidden className="hidden size-4 shrink-0 sm:block lg:size-5" />
              Subastas
            </NavLink>
            <NavLink href="/admin/postores" match="/admin/postores" className={sectionClass}>
              <IconUsers aria-hidden className="hidden size-4 shrink-0 sm:block lg:size-5" />
              Postores
            </NavLink>
            <NavLink href="/admin/actividad" match="/admin/actividad" className={sectionClass}>
              <IconActivity aria-hidden className="hidden size-4 shrink-0 sm:block lg:size-5" />
              Actividad
            </NavLink>
          </div>
          <div className="ml-auto flex items-center gap-1 lg:mt-auto lg:ml-0 lg:flex-col lg:items-stretch lg:border-t lg:border-board-line lg:pt-4">
            <Link href="/" className={footerActionClass}>
              <IconExternal aria-hidden className="size-4 shrink-0" />
              <span className="sr-only sm:not-sr-only">Ver sitio</span>
            </Link>
            <form action={signOut}>
              <button type="submit" className={footerActionClass}>
                <IconSignOut aria-hidden className="size-4 shrink-0" />
                <span className="sr-only sm:not-sr-only">Cerrar sesión</span>
              </button>
            </form>
          </div>
        </nav>
      </header>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-7xl">
          <Suspense fallback={<Skeleton className="h-64" />}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
