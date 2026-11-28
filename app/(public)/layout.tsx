import Link from "next/link";
import { Suspense } from "react";
import { IconDashboard, IconGavel, IconSignIn, IconSteps, IconUser, IconUserPlus } from "@/components/icons";
import { ghostButtonClass, NavLink, pillClass, pillTrayClass, primaryButtonClass } from "@/components/nav-link";
import { SiteFooter } from "@/components/site-footer";
import { SiteLogo } from "@/components/site-logo";
import { getCurrentUser } from "@/lib/dal";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
        {/* Phones: logo and account buttons on one row, the section pills on a second row. */}
        <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-2.5 px-4 py-2.5 md:flex-nowrap md:gap-x-3 md:py-3">
          <Link href="/" aria-label="Subastas del Sur, inicio" className="shrink-0 rounded-md md:mr-3">
            <SiteLogo className="h-10 w-auto sm:h-13 lg:h-14" />
          </Link>
          <div className={`${pillTrayClass} order-last w-full md:order-none md:w-auto`}>
            <NavLink href="/subastas" match="/subastas" className={`${pillClass} flex-1 text-center md:flex-none`}>
              <IconGavel aria-hidden className="size-4 shrink-0" />
              Subastas
            </NavLink>
            <NavLink href="/#como-funciona" className={`${pillClass} flex-1 text-center md:flex-none`}>
              <IconSteps aria-hidden className="size-4 shrink-0" />
              Cómo funciona
            </NavLink>
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
            {/* Reads the session, so it streams in; the rest of the header is static */}
            <Suspense fallback={<GuestLinks />}>
              <UserLinks />
            </Suspense>
          </div>
        </nav>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter />
    </div>
  );
}

function GuestLinks() {
  return (
    <>
      <NavLink href="/entrar" match="/entrar" className={ghostButtonClass}>
        <IconSignIn aria-hidden className="size-4 shrink-0" />
        <span className="sm:hidden">Entrar</span>
        <span className="hidden sm:inline">Iniciar sesión</span>
      </NavLink>
      <Link href="/registro" className={primaryButtonClass}>
        <IconUserPlus aria-hidden className="hidden size-4 shrink-0 sm:block" />
        Registrarme
      </Link>
    </>
  );
}

async function UserLinks() {
  const user = await getCurrentUser();
  if (!user) return <GuestLinks />;
  return (
    <>
      {user.role === "admin" ? (
        <NavLink href="/admin" match="/admin" className={ghostButtonClass}>
          <IconDashboard aria-hidden className="size-4 shrink-0" />
          Administración
        </NavLink>
      ) : null}
      <NavLink href="/mi-cuenta" match="/mi-cuenta" className={ghostButtonClass}>
        <IconUser aria-hidden className="size-4 shrink-0" />
        Mi cuenta
      </NavLink>
    </>
  );
}
