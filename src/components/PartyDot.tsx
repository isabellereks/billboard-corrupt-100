import type { Party } from "@/lib/types";
import { partyColor, partyLabel } from "@/lib/utils";

export function PartyDot({ party }: { party: Party }) {
  return (
    <span
      aria-label={partyLabel(party)}
      title={partyLabel(party)}
      className="inline-block w-[6px] h-[6px] rounded-full shrink-0"
      style={{ background: partyColor(party) }}
    />
  );
}
