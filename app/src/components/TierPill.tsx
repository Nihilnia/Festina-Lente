import type { ProgressDoc, TierId } from "../model/progress";

export function TierPill({ doc, tier, speed }: { doc: ProgressDoc; tier: TierId; speed?: number | null }) {
  const info = doc.tiers[tier];
  const short = info?.short ?? tier.toUpperCase();
  const label = tier === "skim" && (speed ?? info?.speed) === 2 ? `${short} 2×` : short;
  return (
    <span className={`fl-tier ${tier}`} title={info ? `${info.label}: ${info.description}` : undefined}>
      {label}
    </span>
  );
}
