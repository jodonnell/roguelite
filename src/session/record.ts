import type { Guild } from "@/src/sim/guild"

/** The most gold that one of these ever brought home. */
const mostGoldOf = (ringers: Guild["ringers"]): number =>
  Math.max(0, ...ringers.map(({ gold }) => gold))

/** Whether this is more than anybody before had. The first of a guild has no rival. */
export const isRecord = (gold: number, before: Guild["ringers"]): boolean => {
  const most = mostGoldOf(before)
  return most > 0 && gold > most
}
