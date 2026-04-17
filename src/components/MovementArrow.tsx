"use client";

export function MovementArrow({
  delta,
  isNew,
}: {
  delta: number;
  isNew?: boolean;
}) {
  if (isNew) {
    return (
      <span className="inline-flex items-center justify-center h-[18px] px-[6px] rounded-[4px] bg-[color:var(--new)] text-white font-mono text-[9px] font-bold tracking-[0.05em]">
        NEW
      </span>
    );
  }
  if (delta === 0) {
    return (
      <span className="font-mono text-[12px] font-medium text-ink-3 tabular">
        —
      </span>
    );
  }
  const up = delta > 0;
  const n = Math.abs(delta);
  return (
    <span
      className="inline-flex items-center gap-[3px] font-mono tabular text-[11px] font-semibold"
      style={{ color: up ? "var(--up)" : "var(--down)" }}
      aria-label={`${up ? "up" : "down"} ${n} position${n === 1 ? "" : "s"}`}
    >
      <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden>
        {up ? (
          <path d="M4 0 L8 7 L0 7 Z" fill="currentColor" />
        ) : (
          <path d="M4 7 L0 0 L8 0 Z" fill="currentColor" />
        )}
      </svg>
      {n}
    </span>
  );
}
