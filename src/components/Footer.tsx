import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="mt-[80px] pt-[28px]"
      style={{ borderTop: "0.5px solid var(--line)" }}
    >
      <nav
        aria-label="Secondary"
        className="flex flex-wrap items-center gap-x-[22px] gap-y-[10px] text-[12.5px] font-medium text-ink-2"
      >
        <FooterLink href="/about">About</FooterLink>
        <FooterLink href="/methodology">Methodology</FooterLink>
        <FooterLink href="https://github.com/" external>
          Source
        </FooterLink>
        <span className="ml-auto font-mono tabular text-[11px] text-ink-3">
          © {new Date().getFullYear()}
        </span>
      </nav>

      <p className="mt-[16px] text-[11px] leading-relaxed text-ink-3 max-w-[420px]">
        Not affiliated with, endorsed by, or connected to Billboard Media LLC.
        “Billboard” and “Hot 100” are trademarks of their respective owners.
        A parody of the Hot 100 format applied to public-interest scoring.
      </p>

      <p className="mt-[12px] text-[11px] text-ink-3">
        Built by{" "}
        <a
          href="https://x.com/isareksopuro"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-ink-2 hover:text-ink hover:underline underline-offset-[3px] transition-colors duration-150 ease-out"
        >
          @isareksopuro
        </a>
        .
      </p>
    </footer>
  );
}

function FooterLink({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-ink hover:underline underline-offset-[3px] transition-colors duration-150 ease-out"
      >
        {children} ↗
      </a>
    );
  }
  return (
    <Link
      href={href}
      className="hover:text-ink hover:underline underline-offset-[3px] transition-colors duration-150 ease-out"
    >
      {children}
    </Link>
  );
}
