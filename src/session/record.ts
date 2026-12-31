import type { Legacy } from "@/src/sim/legacy"

/** The most gold that one of these ever brought home. */
const mostGoldOf = (family: Legacy["family"]): number =>
  Math.max(0, ...family.map(({ gold }) => gold))

/** Whether this is more than anybody before had. The first of a family has no rival. */
export const isRecord = (gold: number, before: Legacy["family"]): boolean => {
  const most = mostGoldOf(before)
  return most > 0 && gold > most
}
