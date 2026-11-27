"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export function ProductDisclosure({
  children,
  mobileOnly = false,
  mobileLabel = "Menu",
  testId = "mobile-menu-toggle",
}: {
  children: ReactNode;
  mobileOnly?: boolean;
  mobileLabel?: string;
  testId?: string;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const details = detailsRef.current;
      if (!details?.open) return;
      if (event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      clearTimer();
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const canHover = () =>
    !mobileOnly &&
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const handleMouseEnter = () => {
    if (!canHover()) return;
    clearTimer();
    if (detailsRef.current) detailsRef.current.open = true;
  };

  const handleMouseLeave = () => {
    if (!canHover()) return;
    clearTimer();
    closeTimer.current = setTimeout(() => {
      if (detailsRef.current) detailsRef.current.open = false;
    }, 120);
  };

  return (
    <details
      ref={detailsRef}
      className={cn("group", !mobileOnly && "md:relative")}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !event.currentTarget.open) return;
        event.currentTarget.open = false;
        summaryRef.current?.focus();
      }}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a")) {
          clearTimer();
          event.currentTarget.open = false;
        }
      }}
    >
      <summary
        ref={summaryRef}
        data-testid={testId}
        className={cn(
          "inline-flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg px-3 text-base font-normal tracking-[-0.01em] whitespace-nowrap transition-all duration-200 ease-out outline-none select-none [&::-webkit-details-marker]:hidden",
          "text-secondary-foreground hover:bg-muted/80 hover:text-foreground hover:-translate-y-px group-open:bg-muted group-open:text-foreground",
          "focus-visible:ring-ring/50 focus-visible:ring-3",
          mobileOnly
            ? "h-10 w-10 justify-center px-0"
            : "max-md:h-10 max-md:w-10 max-md:justify-center max-md:px-0",
        )}
      >
        <Menu
          className={cn("size-5 group-open:hidden", !mobileOnly && "md:hidden")}
          aria-hidden="true"
        />
        <X
          className={cn("hidden size-5 group-open:block", !mobileOnly && "md:group-open:hidden")}
          aria-hidden="true"
        />
        <span className={cn("sr-only", !mobileOnly && "md:hidden")}>{mobileLabel}</span>
        {!mobileOnly ? (
          <>
            <span className="hidden md:inline">Products</span>
            <ChevronDown
              className="text-muted-foreground hidden size-3.5 transition-transform duration-200 group-open:rotate-180 md:block"
              aria-hidden="true"
            />
          </>
        ) : null}
      </summary>
      {/* pt-2.5 bridges the hover gap between trigger and panel so moving into the menu never closes it */}
      <div
        className={cn(
          "group-open:animate-in group-open:fade-in-0 group-open:zoom-in-95 group-open:slide-in-from-top-1 absolute inset-x-4 top-full pt-2.5 duration-150",
          !mobileOnly && "md:right-auto md:left-0 md:w-[34rem]",
        )}
      >
        <div className="bg-popover border-border/80 max-h-[calc(100dvh-5rem)] overflow-auto rounded-xl border p-3 shadow-xl md:p-4">
          {children}
        </div>
      </div>
    </details>
  );
}
