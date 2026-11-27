"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/gallery", label: "Gallery", visibility: "hidden md:inline-flex" },
  { href: "/how-it-works", label: "How it works", visibility: "hidden md:inline-flex" },
  { href: "/artwork-guide", label: "Artwork guide", visibility: "hidden lg:inline-flex" },
  { href: "/about", label: "About", visibility: "hidden lg:inline-flex" },
] as const;

function NavLinksMarkup({ pathname }: { pathname: string | null }) {
  return (
    <>
      {LINKS.map(({ href, label, visibility }) => {
        const active =
          pathname !== null && (pathname === href || pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              visibility,
              "relative h-9 items-center rounded-lg px-3 text-base font-normal tracking-[-0.01em] whitespace-nowrap transition-all duration-200 ease-out",
              active
                ? "bg-primary/10 text-primary shadow-2xs"
                : "text-secondary-foreground hover:bg-muted/80 hover:text-foreground hover:-translate-y-px",
            )}
          >
            {label}
          </Link>
        );
      })}
    </>
  );
}

function ActiveNavLinks() {
  const pathname = usePathname();
  return <NavLinksMarkup pathname={pathname} />;
}

/** Desktop navigation links with subtle active indicator and crisp hover state. */
export function NavLinks() {
  return (
    <Suspense fallback={<NavLinksMarkup pathname={null} />}>
      <ActiveNavLinks />
    </Suspense>
  );
}
