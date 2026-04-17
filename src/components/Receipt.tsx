"use client";

import { forwardRef, useMemo } from "react";
import type { Politician } from "@/lib/types";
import { formatReceiptTimestamp } from "@/lib/utils";

export interface ReceiptStats {
  totalRanked: number;
  communityAgreementPct: number;
  objectiveAgreementPct: number;
}

export interface ReceiptEntry {
  rank: number;
  politician: Politician;
  score: number;
}

export interface ReceiptProps {
  entries: ReceiptEntry[];
  stats: ReceiptStats | null;
  finalized?: boolean;
  now?: Date;
  className?: string;
}

export const Receipt = forwardRef<HTMLDivElement, ReceiptProps>(function Receipt(
  { entries, stats, now, className = "" },
  ref,
) {
  const timestamp = useMemo(() => formatReceiptTimestamp(now), [now]);
  const barcode = useMemo(() => generateBarcode(), []);
  const orderNum = useMemo(
    () =>
      String(
        entries.reduce((s, e) => s + e.politician.id.charCodeAt(0), 1000),
      ).slice(0, 4),
    [entries],
  );

  const total = entries.reduce((s, e) => s + e.score, 0);

  return (
    <div
      ref={ref}
      className={`receipt-root relative mx-auto ${className}`}
      style={{
        width: "100%",
        maxWidth: 360,
        background: "#ffffff",
        color: "#1a1a1a",
        fontFamily: "'Courier New', 'Courier', monospace",
        fontSize: 13,
        lineHeight: 1.55,
        padding: "40px 28px 32px",
      }}
    >
      <div className="uppercase">
        {/* header */}
        <div className="text-center">
          <div
            className="font-bold"
            style={{ fontSize: 26, letterSpacing: "0.02em" }}
          >
            Corruption Index
          </div>
          <div
            className="mt-[8px]"
            style={{ fontSize: 13, letterSpacing: "0.06em" }}
          >
            Your Top {entries.length}
          </div>
        </div>

        {/* order info */}
        <div className="mt-[24px]" style={{ fontSize: 12 }}>
          <div>ORDER #{orderNum} FOR YOU</div>
          <div>{timestamp}</div>
        </div>

        <DashLine />

        {/* column header */}
        <div
          className="flex justify-between"
          style={{ fontSize: 12, fontWeight: 700 }}
        >
          <span style={{ width: 32 }}>QTY</span>
          <span className="flex-1" style={{ paddingLeft: 8 }}>
            ITEM
          </span>
          <span className="text-right" style={{ width: 48 }}>
            AMT
          </span>
        </div>

        <DashLine />

        {/* line items */}
        <div className="space-y-[4px]" style={{ fontSize: 12 }}>
          {entries.length === 0 ? (
            <div className="text-center py-[8px] opacity-50">
              Vote to build your receipt...
            </div>
          ) : (
            entries.map((e) => <LineItem key={e.politician.id} {...e} />)
          )}
        </div>

        <DashLine />

        {/* totals */}
        <div style={{ fontSize: 12 }}>
          <div className="flex justify-between">
            <span>ITEM COUNT:</span>
            <span>{entries.length}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>TOTAL:</span>
            <span>{total.toFixed(1)}</span>
          </div>
        </div>

        <DashLine />

        {/* card details */}
        <div style={{ fontSize: 12 }}>
          <div>CARD #: **** **** **** 2026</div>
          <div>AUTH CODE: {orderNum}21</div>
          <div>CARDHOLDER: VOTER</div>
        </div>

        {stats && (
          <>
            <DashLine />
            <div style={{ fontSize: 12 }}>
              <div className="flex justify-between">
                <span>CROWD AGREE:</span>
                <span>{stats.communityAgreementPct.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span>INDEX AGREE:</span>
                <span>{stats.objectiveAgreementPct.toFixed(0)}%</span>
              </div>
            </div>
          </>
        )}

        {/* thank you */}
        <div
          className="text-center mt-[28px]"
          style={{ fontSize: 13, letterSpacing: "0.04em" }}
        >
          THANK YOU FOR YOUR SERVICE!
        </div>

        {/* barcode */}
        <div className="flex justify-center mt-[20px]">
          <svg
            viewBox={`0 0 ${barcode.width} 40`}
            width="70%"
            aria-label="barcode"
          >
            {barcode.bars.map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={0}
                width={b.w}
                height={40}
                fill="currentColor"
              />
            ))}
          </svg>
        </div>

        <div
          className="mt-[8px] text-center"
          style={{ fontSize: 10, letterSpacing: "0.08em" }}
        >
          BILLBOARDCORRUPT100.COM
        </div>
      </div>
    </div>
  );
});

function LineItem({ rank, politician, score }: ReceiptEntry) {
  const name = politician.name.toUpperCase();
  const party = `(${politician.party}-${politician.state})`;
  const pad = String(rank).padStart(2, "0");
  return (
    <div className="flex items-start">
      <span style={{ width: 32 }} className="shrink-0">
        {pad}
      </span>
      <span className="flex-1" style={{ paddingLeft: 8, paddingRight: 8 }}>
        {name} {party}
      </span>
      <span className="text-right font-bold shrink-0" style={{ width: 48 }}>
        {score.toFixed(1)}
      </span>
    </div>
  );
}

function DashLine() {
  return (
    <div
      className="my-[10px] overflow-hidden whitespace-nowrap opacity-50"
      aria-hidden
    >
      {"-".repeat(50)}
    </div>
  );
}

function generateBarcode(seed: string = "BB100-2026") {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < 64; i++) {
    h = Math.imul(h ^ (h >>> 13), 16777619);
    const w = 1 + ((h >>> 0) % 3);
    const gap = 1 + ((h >>> 4) % 2);
    bars.push({ x, w });
    x += w + gap;
  }
  return { bars, width: x };
}
