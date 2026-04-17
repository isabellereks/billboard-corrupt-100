import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "About · Billboard Corrupt 100",
  description:
    "What this project is, why it exists, and what it is not. A parody-format corruption index for US politicians.",
};

export default function AboutPage() {
  return (
    <PageShell>
      <article className="max-w-[560px]">
        <header>
          <p className="font-mono text-[10.5px] font-semibold text-ink-3 tracking-[0.12em] uppercase">
            About
          </p>
          <h1 className="mt-[8px] text-[32px] font-bold tracking-[-0.03em] text-ink leading-[1.08]">
            A chart of political corruption — styled like the weekly Hot 100.
          </h1>
        </header>

        <div className="mt-[36px] space-y-[20px] text-[15px] leading-[1.6] text-ink">
          <p>
            <span className="font-semibold">Billboard Corrupt 100</span> ranks
            US politicians along six data-driven corruption dimensions and
            surfaces them in the visual language of the Billboard Hot 100:
            movement arrows, weeks on chart, peak positions, and a weekly
            snapshot.
          </p>
          <p>
            Two charts run in parallel. The{" "}
            <span className="font-semibold">data&apos;s ranking</span> is a
            weighted composite across donor capture, scandals, wealth growth,
            stock trading, constituent alignment, and transparency. The{" "}
            <span className="font-semibold">crowd&apos;s ranking</span> blends
            the data with an Elo leaderboard built from pairwise “who&apos;s
            more corrupt?” votes. A slider on the Crowd view lets you shift the
            mix from 100% data to 100% crowd — divergence between the two is
            where the story usually lives.
          </p>
          <p>
            After a voting session, a Receiptify-style personal receipt shows
            your top ten and how aligned you are with both the data and the
            crowd. Share it, screenshot it, start an argument with it.
          </p>
        </div>

        <Section title="What this is not">
          <ul className="space-y-[12px] text-[14px] text-ink-2 leading-relaxed">
            <ListItem>
              Not affiliated with, endorsed by, or connected to Billboard Media
              LLC in any way.
            </ListItem>
            <ListItem>
              Not a definitive ranking. Scores are as good as the public data
              they draw from — which is uneven, often stale, and deliberately
              hard to access.
            </ListItem>
            <ListItem>
              Not partisan scoring by design. Weights are published; methodology
              is open; re-weight as you like on the Methodology page.
            </ListItem>
          </ul>
        </Section>

        <Section title="Data sources">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[24px] gap-y-[12px]">
            <SourceRow label="Donations" value="OpenSecrets · FEC" />
            <SourceRow label="Votes" value="VoteSmart" />
            <SourceRow label="Trades" value="Capitol Trades · PTRs" />
            <SourceRow label="Wealth" value="Congressional disclosures" />
            <SourceRow label="Scandals" value="Ethics records · DOJ · press" />
            <SourceRow label="Polling" value="Pew · state polls" />
          </div>
        </Section>
      </article>
    </PageShell>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-[48px]">
      <h2 className="font-mono text-[10.5px] font-semibold text-ink-3 tracking-[0.12em] uppercase">
        {title}
      </h2>
      <div className="mt-[16px]">{children}</div>
    </section>
  );
}

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-[10px]">
      <span
        aria-hidden
        className="mt-[10px] w-[4px] h-[4px] rounded-full shrink-0"
        style={{ background: "var(--ink-3)" }}
      />
      <span>{children}</span>
    </li>
  );
}

function SourceRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-[10px]">
      <span className="font-mono text-[10.5px] font-medium text-ink-3 tracking-[0.08em] uppercase">
        {label}
      </span>
      <span className="text-[13px] font-medium text-ink text-right">
        {value}
      </span>
    </div>
  );
}
