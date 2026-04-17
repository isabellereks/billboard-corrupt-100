// Share utilities for the Corruption Index receipt.
//
// Strategy (what actually works as of 2026):
// - Mobile (iOS/Android Chrome/Safari): navigator.share({ files }) opens the
//   native share sheet; X/Twitter, Messages, IG etc. accept the file.
// - Desktop: no reliable file-sharing. X intent URL does NOT support image
//   attachments via URL anymore. Best pattern = download PNG + open X intent
//   with prefilled text + site URL; user attaches the downloaded image.
// - Ideal production: upload the PNG to a public URL, include it as the OG
//   image on /r/[id], share that page URL — X card renders the image.
//   Not MVP.

export const SITE_URL =
  typeof window !== "undefined" && window.location.origin
    ? window.location.origin
    : "https://billboard-corrupt-100.app";

export function buildShareText({
  topName,
  totalRanked,
  agreementPct,
}: {
  topName: string;
  totalRanked: number;
  agreementPct: number;
}): string {
  return `My Corruption Index — #1 most corrupt: ${topName}. Ranked ${totalRanked}. ${agreementPct.toFixed(0)}% aligned with the crowd.`;
}

export function xIntentUrl(text: string, url: string): string {
  const p = new URLSearchParams({ text, url });
  return `https://x.com/intent/tweet?${p.toString()}`;
}

export async function canShareFiles(files: File[]): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };
  if (!nav.share || !nav.canShare) return false;
  try {
    return nav.canShare({ files });
  } catch {
    return false;
  }
}

export async function nativeShare(
  file: File,
  text: string,
  title: string,
): Promise<"shared" | "cancelled" | "unsupported"> {
  if (!(await canShareFiles([file]))) return "unsupported";
  try {
    await navigator.share({ files: [file], text, title });
    return "shared";
  } catch (err) {
    // AbortError = user cancelled
    if ((err as { name?: string })?.name === "AbortError") return "cancelled";
    return "unsupported";
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  // revoke on next tick so the download starts
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function openInNewTab(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  // long-lived revoke — the tab needs the blob
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function dataUrlToFile(
  dataUrl: string,
  filename: string,
  type = "image/png",
): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type });
}
