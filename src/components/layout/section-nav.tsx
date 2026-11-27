"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; exact?: boolean };

type NavVariant = "underline" | "header" | "drawer";

function SectionNavMarkup({
  items,
  label,
  pathname,
  variant,
}: {
  items: NavItem[];
  label: string;
  pathname: string | null;
  variant: NavVariant;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "min-w-0",
        variant !== "drawer" && "overflow-x-auto",
        variant === "underline" && "-mx-4 px-4",
      )}
    >
      <ul
        className={cn(
          "flex text-sm",
          variant === "underline"
            ? "gap-1 border-b"
            : variant === "header"
              ? "items-center gap-0.5 lg:gap-1"
              : "flex-col gap-1",
        )}
      >
        {items.map((item) => {
          const active =
            pathname !== null &&
            (item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                tabIndex={0}
                aria-current={active ? "page" : undefined}
                onFocus={(event) =>
                  event.currentTarget.scrollIntoView({
                    behavior: "instant",
                    block: "nearest",
                    inline: "nearest",
                  })
                }
                className={cn(
                  "inline-flex min-h-11 items-center px-3 py-2 whitespace-nowrap transition-colors focus-visible:-outline-offset-2",
                  variant === "drawer" && "w-full",
                  variant === "underline"
                    ? cn(
                        "border-b-2",
                        active
                          ? "border-primary text-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground border-transparent font-medium",
                      )
                    : cn(
                        "rounded-lg",
                        active
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-secondary-foreground hover:bg-muted/80 hover:text-foreground font-medium",
                      ),
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ActiveSectionNav(props: { items: NavItem[]; label: string; variant: NavVariant }) {
  const pathname = usePathname();
  return <SectionNavMarkup {...props} pathname={pathname} />;
}

/** Horizontal sub-navigation for the account and admin areas; scrolls on small screens. */
export function SectionNav({
  items,
  label,
  variant = "underline",
}: {
  items: NavItem[];
  label: string;
  variant?: NavVariant;
}) {
  return (
    <Suspense
      fallback={
        <SectionNavMarkup items={items} label={label} pathname={null} variant={variant} />
      }
    >
      <ActiveSectionNav items={items} label={label} variant={variant} />
    </Suspense>
  );
}
