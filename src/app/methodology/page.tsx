import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { MethodologyCard } from "@/components/MethodologyCard";

export const metadata: Metadata = {
  title: "Methodology · Billboard Corrupt 100",
  description:
    "How the composite corruption score is computed — six dimensions, weights, data sources, and limitations.",
};

export default function MethodologyPage() {
  return (
    <PageShell>
      <article className="max-w-[560px]">
        <header>
          <p className="font-mono text-[10.5px] font-semibold text-ink-3 tracking-[0.12em] uppercase">
            Methodology
          </p>
          <h1 className="mt-[8px] text-[32px] font-bold tracking-[-0.03em] text-ink leading-[1.08]">
            Six dimensions, weighted into a composite 0–100.
          </h1>
          <p className="mt-[16px] text-[15px] leading-[1.6] text-ink-2">
            Each politician is scored on six separate dimensions. The composite
            is a weighted sum — tap a dimension below to read what goes into
            the score and where the data comes from.
          </p>
        </header>

        <div className="mt-[32px]">
          <MethodologyCard mode="data" />
        </div>

        <Section title="The crowd ranking">
          <p className="text-[14px] leading-[1.6] text-ink">
            The crowd ranking is a pairwise Elo system. Every politician starts
            at <span className="font-mono font-semibold">1500</span>. When you
            pick one over another, both ratings update with a K-factor of{" "}
            <span className="font-mono font-semibold">32</span>. Votes persist
            server-side, so the rankings you see are live across everyone who
            visits.
          </p>
          <p className="mt-[12px] text-[14px] leading-[1.6] text-ink-2">
            Pairing is informative-first: we prefer matchups where ratings are
            closest (least certain) and that you haven&apos;t compared yet,
            so your votes move the needle. Ballpark 30–50 comparisons is
            enough to produce a stable personal ranking.
          </p>
          <p className="mt-[12px] text-[14px] leading-[1.6] text-ink-2">
            The Crowd view shows a{" "}
            <span className="font-semibold">blended score</span>:{" "}
            <span className="font-mono">w · normalize(elo) + (1 − w) ·
            normalize(composite)</span>. The slider sets{" "}
            <span className="font-mono">w</span> from 0% (pure data) to 100%
            (pure crowd). Default is 50/50.
          </p>
        </Section>

        <Section title="What this cannot capture">
          <ul className="space-y-[12px] text-[14px] text-ink-2 leading-relaxed">
            <ListItem>
              Behavior that never makes it into disclosures or the press.
              Absence of evidence is not evidence of absence.
            </ListItem>
            <ListItem>
              Legislative-text corruption — e.g. riders, report-language
              giveaways — which often doesn&apos;t show up in roll-call
              alignment with donor industries.
            </ListItem>
            <ListItem>
              Power relationships (leadership, committee chairs) that amplify
              the effect of any single score.
            </ListItem>
            <ListItem>
              Qualitative severity. A billion-dollar insider trade and a missed
              disclosure both count as “flags,” but are not the same thing.
            </ListItem>
          </ul>
        </Section>

        <Section title="Data freshness">
          <p className="text-[13px] leading-[1.6] text-ink-2">
            Scoring runs are idempotent and manually triggered. The “week
            ending” date in the masthead reflects the most recent scoring
            refresh, not necessarily the freshness of every upstream source —
            FEC filings lag a quarter, PTRs lag 30–45 days, and ethics records
            vary by committee.
          </p>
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
