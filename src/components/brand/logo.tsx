import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Compact INKVOLT transparent square monogram mark. */
export function SquareLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/Transparent square logo.png"
      alt=""
      width={64}
      height={64}
      unoptimized
      className={cn("object-contain", className)}
    />
  );
}

export function Logo({
  reversed = false,
  href = "/",
  label = "INKVOLT home",
}: {
  reversed?: boolean;
  href?: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      className="focus-visible:outline-ring flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4"
      aria-label={label}
    >
      <Image
        src={
          reversed
            ? "/brand/Transparent Long Strip logo reverse.png"
            : "/brand/Transparent Long Strip logo.png"
        }
        alt=""
        width={154}
        height={28}
        priority
        className="h-6 w-auto sm:h-7"
        unoptimized
      />
    </Link>
  );
}
