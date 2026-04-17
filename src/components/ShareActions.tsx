"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  SITE_URL,
  buildShareText,
  canShareFiles,
  downloadBlob,
  nativeShare,
  openInNewTab,
  xIntentUrl,
} from "@/lib/share";
import type { ReceiptEntry, ReceiptStats } from "./Receipt";

interface Props {
  entries: ReceiptEntry[];
  stats: ReceiptStats | null;
  captureBlob: () => Promise<Blob>;
}

export function ShareActions({ entries, stats, captureBlob }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [supportsNative, setSupportsNative] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dummy = new File([new Blob()], "x.png", { type: "image/png" });
    void canShareFiles([dummy]).then(setSupportsNative);
  }, []);

  const topName = entries[0]?.politician.name ?? "—";
  const text = buildShareText({
    topName,
    totalRanked: entries.length,
    agreementPct: stats?.communityAgreementPct ?? 0,
  });

  const run = async (key: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  const onDownload = () =>
    run("download", async () => {
      const blob = await captureBlob();
      downloadBlob(blob, "corruption-index.png");
    });

  const onView = () =>
    run("view", async () => {
      const blob = await captureBlob();
      openInNewTab(blob);
    });

  const onShareX = () =>
    run("x", async () => {
      const blob = await captureBlob();
      if (supportsNative) {
        const file = new File([blob], "corruption-index.png", {
          type: "image/png",
        });
        const result = await nativeShare(file, text, "Corruption Index");
        if (result === "shared" || result === "cancelled") return;
      }
      downloadBlob(blob, "corruption-index.png");
      window.open(xIntentUrl(text, SITE_URL), "_blank", "noopener");
    });

  const onCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SITE_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // silent fail
    }
  }, []);

  return (
    <div className="flex flex-col gap-[10px]">
      <PrimaryButton
        onClick={onShareX}
        disabled={busy !== null}
        loading={busy === "x"}
      >
        <XLogo />
        Share on X
      </PrimaryButton>

      <div className="grid grid-cols-2 gap-[10px]">
        <SecondaryButton
          onClick={onDownload}
          disabled={busy !== null}
          loading={busy === "download"}
        >
          <DownloadIcon />
          Download
        </SecondaryButton>
        <SecondaryButton
          onClick={onView}
          disabled={busy !== null}
          loading={busy === "view"}
        >
          <NewTabIcon />
          View
        </SecondaryButton>
      </div>

      <button
        onClick={onCopyLink}
        className="mt-[2px] text-[12px] text-ink-2 hover:text-ink transition-colors duration-150 ease-out"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}

function PrimaryButton({
  onClick,
  disabled,
  loading,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-[8px] h-[48px] rounded-[14px] text-[15px] font-semibold text-white disabled:opacity-60 transition-[opacity] duration-150 ease-out"
      style={{
        background: "linear-gradient(180deg, #3a3a3c 0%, #1d1d1f 100%)",
        boxShadow:
          "0 1px 3px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.12)",
        willChange: "transform",
      }}
    >
      {loading ? <Spinner /> : children}
    </motion.button>
  );
}

function SecondaryButton({
  onClick,
  disabled,
  loading,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-[7px] h-[44px] rounded-[12px] text-[14px] font-medium text-ink disabled:opacity-60 transition-colors duration-150 ease-out"
      style={{
        background: "linear-gradient(180deg, #fff 0%, #f2f0ed 100%)",
        boxShadow:
          "0 1px 3px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)",
        willChange: "transform",
      }}
    >
      {loading ? <Spinner /> : children}
    </motion.button>
  );
}

function Spinner() {
  return (
    <span
      aria-label="loading"
      className="w-[14px] h-[14px] rounded-full border-[2px] border-ink-3 border-t-ink animate-spin"
    />
  );
}

function XLogo() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
      <path d="M15.33 1.73h2.98l-6.5 7.44 7.65 10.1h-5.99l-4.69-6.13-5.37 6.13H.43l6.95-7.96L.15 1.73h6.14l4.24 5.6 4.8-5.6zm-1.05 15.75h1.65L5.17 3.4H3.4l10.88 14.08z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M7 2v7m0 0l-3-3m3 3l3-3M2.5 11.5h9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NewTabIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M6 3H3v8h8V8M8.5 2.5h3v3M11 3L6 8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
