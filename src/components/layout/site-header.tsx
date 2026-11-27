import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { DivisionIcon } from "@/components/brand/division-icon";
import { Logo } from "@/components/brand/logo";
import { HeaderSwitch } from "@/components/layout/header-switch";
import { NavLinks } from "@/components/layout/nav-links";
import { ProductDisclosure } from "@/components/layout/product-disclosure";
import { SectionNav, type NavItem } from "@/components/layout/section-nav";
import { getSessionUser } from "@/server/auth";
import { logoutAction } from "@/server/actions/auth";
import { getDivisions } from "@/server/catalogue";

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/production", label: "Production" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/templates", label: "Templates" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/users", label: "Users" },
];

/**
 * Top bar on every page. Storefront pages show customer links; /admin routes show the
 * dedicated admin navbar without customer navigation links.
 */
export function SiteHeader() {
  return <HeaderSwitch storefront={<StorefrontHeader />} admin={<AdminHeader />} />;
}

function StorefrontHeader() {
  return (
    <header className="bg-card/85 border-border/70 sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="group/header mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-2 px-3 sm:gap-4 md:grid md:grid-cols-[1fr_auto_1fr] md:px-8 lg:px-12">
        <div className="shrink-0 md:justify-self-start">
          <Logo />
        </div>

        <nav
          aria-label="Catalogue"
          className="flex items-center gap-0.5 md:justify-self-center lg:gap-1"
        >
          <ProductsMenu />
          <NavLinks />
        </nav>

        <div className="hidden shrink-0 items-center justify-end md:flex md:justify-self-end">
          <Suspense
            fallback={
              <div
                className="bg-muted h-8 w-28 rounded-lg motion-safe:animate-pulse"
                aria-hidden="true"
              />
            }
          >
            <AccountNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

function StorefrontLink({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link
      href="/"
      className={
        mobile
          ? "border-border bg-card text-foreground hover:bg-muted inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors"
          : "text-secondary-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-normal transition-all duration-200"
      }
    >
      Storefront
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </Link>
  );
}

function AdminHeader() {
  return (
    <header className="bg-card/85 border-border/70 sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="group/header mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-3 px-3 sm:px-6 lg:gap-4 lg:px-8">
        <div className="flex shrink-0 items-center gap-2">
          <Logo href="/admin" label="INKVOLT admin" />
          <span
            data-admin-link
            className="bg-secondary text-secondary-foreground inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium"
          >
            <span className="bg-primary size-1.5 rounded-full" aria-hidden="true" />
            Admin
          </span>
        </div>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <SectionNav items={ADMIN_NAV} label="Admin sections" variant="header" />
        </div>

        <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
          <StorefrontLink />
          <Suspense
            fallback={
              <div
                className="bg-muted h-8 w-20 rounded-lg motion-safe:animate-pulse"
                aria-hidden="true"
              />
            }
          >
            <AdminLogout />
          </Suspense>
        </div>

        <div className="lg:hidden">
          <ProductDisclosure mobileOnly mobileLabel="Admin menu" testId="admin-menu-toggle">
            <SectionNav items={ADMIN_NAV} label="Admin sections" variant="drawer" />
            <div className="mt-2 grid grid-cols-2 gap-2 border-t pt-3">
              <StorefrontLink mobile />
              <Suspense fallback={null}>
                <AdminLogout fullWidth />
              </Suspense>
            </div>
          </ProductDisclosure>
        </div>
      </div>
    </header>
  );
}

function LogoutForm({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <form action={logoutAction} className={fullWidth ? "w-full" : undefined}>
      <button
        type="submit"
        className={`border-foreground/20 bg-card text-secondary-foreground hover:border-destructive/45 hover:bg-destructive/10 hover:text-destructive inline-flex cursor-pointer items-center justify-center rounded-lg border px-3.5 text-sm font-normal shadow-2xs transition-all duration-200 hover:-translate-y-px hover:shadow-xs active:translate-y-0 active:scale-[0.98] ${
          fullWidth ? "min-h-10 w-full font-medium" : "h-9"
        }`}
      >
        Log out
      </button>
    </form>
  );
}

async function AdminLogout({ fullWidth = false }: { fullWidth?: boolean }) {
  const user = await getSessionUser();
  if (!user) return null;
  return <LogoutForm fullWidth={fullWidth} />;
}

/** Products menu built with <details>, so it works without JavaScript and on touch. */
async function ProductsMenu() {
  const divisions = await getDivisions();
  return (
    <ProductDisclosure>
      {/* Desktop mega-menu */}
      <div className="hidden md:block">
        <p className="spec-label text-muted-foreground mb-2 px-2">Print divisions</p>
        <ul className="grid gap-1 sm:grid-cols-2">
          {divisions.map((division) => (
            <li key={division.id}>
              <Link
                href={`/d/${division.slug}`}
                className="hover:bg-muted/80 group/item flex items-start gap-2.5 rounded-lg p-2.5 transition-all duration-200 hover:translate-x-0.5"
              >
                <span className="bg-secondary text-primary group-hover/item:bg-primary group-hover/item:text-primary-foreground mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg transition-all duration-200 group-hover/item:scale-105">
                  <DivisionIcon slug={division.slug} className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-foreground group-hover/item:text-primary flex items-center justify-between gap-1 text-sm leading-tight font-semibold transition-colors">
                    {division.name}
                    <ArrowUpRight
                      className="text-primary size-3.5 -translate-x-1 translate-y-1 opacity-0 transition-all duration-200 group-hover/item:translate-x-0 group-hover/item:translate-y-0 group-hover/item:opacity-100"
                      aria-hidden="true"
                    />
                  </span>
                  {division.tagline ? (
                    <span className="text-muted-foreground mt-0.5 block truncate text-xs">
                      {division.tagline}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile navigation drawer: collapsible Products dropdown, site links, and guest auth */}
      <div className="grid gap-1 md:hidden">
        <details className="group/products rounded-lg">
          <summary className="hover:bg-muted text-foreground flex min-h-11 cursor-pointer list-none items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold select-none [&::-webkit-details-marker]:hidden">
            <span>Products</span>
            <ChevronDown
              className="text-muted-foreground size-4 transition-transform duration-200 group-open/products:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="border-border/70 mt-1 mb-2 ml-3 grid gap-1 border-l pl-2.5">
            {divisions.map((division) => (
              <li key={division.id}>
                <Link
                  href={`/d/${division.slug}`}
                  className="hover:bg-muted/80 flex items-center gap-2.5 rounded-lg p-2 transition-colors"
                >
                  <span className="bg-secondary text-primary grid size-7 shrink-0 place-items-center rounded-md">
                    <DivisionIcon slug={division.slug} className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-foreground block text-sm leading-tight font-medium">
                      {division.name}
                    </span>
                    {division.tagline ? (
                      <span className="text-muted-foreground mt-0.5 block truncate text-xs">
                        {division.tagline}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </details>

        <Link
          href="/gallery"
          className="hover:bg-muted text-foreground flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium"
        >
          Gallery
        </Link>
        <Link
          href="/how-it-works"
          className="hover:bg-muted text-foreground flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium"
        >
          How it works
        </Link>
        <Link
          href="/artwork-guide"
          className="hover:bg-muted text-foreground flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium"
        >
          Artwork guide
        </Link>
        <Link
          href="/about"
          className="hover:bg-muted text-foreground flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium"
        >
          About INKVOLT
        </Link>

        <Suspense fallback={null}>
          <MobileAccountSection />
        </Suspense>
      </div>
    </ProductDisclosure>
  );
}

async function MobileAccountSection() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <div className="mt-2 grid grid-cols-2 gap-2 border-t pt-3">
        <Link
          href="/login"
          className="border-border bg-card text-foreground hover:bg-muted inline-flex min-h-10 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex min-h-10 items-center justify-center rounded-lg px-3 text-sm font-medium shadow-xs transition-colors"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-2 grid gap-2 border-t pt-3">
      <div className="flex flex-wrap gap-2">
        {user.profile.role === "admin" ? (
          <Link
            href="/admin"
            data-admin-link
            className="bg-secondary text-secondary-foreground hover:bg-secondary/80 inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors"
          >
            <span className="bg-primary size-1.5 rounded-full" aria-hidden="true" />
            Admin
          </Link>
        ) : null}
        <Link
          href="/account"
          className="border-border bg-card text-foreground hover:bg-muted inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors"
        >
          My account
        </Link>
      </div>
      <LogoutForm fullWidth />
    </div>
  );
}

async function AccountNav() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <nav aria-label="Account" className="flex items-center gap-1.5">
        <Link
          href="/login"
          className="text-secondary-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center rounded-lg px-3.5 text-base font-normal transition-all duration-200 hover:-translate-y-px active:scale-[0.98]"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center rounded-lg px-4 text-base font-normal shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]"
        >
          Sign up
        </Link>
      </nav>
    );
  }

  return (
    <nav aria-label="Account" className="flex items-center gap-1.5">
      {user.profile.role === "admin" ? (
        <Link
          href="/admin"
          data-admin-link
          className="bg-secondary/80 text-secondary-foreground hover:bg-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-base font-normal transition-all duration-200 hover:-translate-y-px active:scale-[0.98]"
        >
          <span className="bg-primary size-1.5 rounded-full" aria-hidden="true" />
          Admin
        </Link>
      ) : null}
      <Link
        href="/account"
        className="text-secondary-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center rounded-lg px-3 text-base font-normal transition-all duration-200 hover:-translate-y-px active:scale-[0.98]"
      >
        My account
      </Link>
      <LogoutForm />
    </nav>
  );
}
