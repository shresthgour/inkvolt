"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

function ActiveHeader({
  storefront,
  admin,
}: {
  storefront: React.ReactNode;
  admin: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  return <>{isAdminRoute ? admin : storefront}</>;
}

/** Switches between the storefront and admin headers cleanly inside Suspense. */
export function HeaderSwitch({
  storefront,
  admin,
}: {
  storefront: React.ReactNode;
  admin: React.ReactNode;
}) {
  return (
    <Suspense fallback={storefront}>
      <ActiveHeader storefront={storefront} admin={admin} />
    </Suspense>
  );
}
