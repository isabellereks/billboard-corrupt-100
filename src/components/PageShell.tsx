import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "./Footer";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="mx-auto min-h-dvh"
      style={{ maxWidth: 620, padding: "36px 28px 60px" }}
    >
      <Link
        href="/"
        className="inline-flex items-center gap-[6px] text-[12px] font-medium text-ink-2 hover:text-ink transition-colors duration-150 ease-out"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M6.5 2L3 5l3.5 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back to chart
      </Link>

      <main className="mt-[24px]">{children}</main>

      <Footer />
    </div>
  );
}
