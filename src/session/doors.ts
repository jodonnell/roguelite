import { hasGate } from "@/src/sim/gate"
import { hasWardrobe } from "@/src/sim/gear/wardrobe"
import type { Legacy } from "@/src/sim/legacy"

/*
 * The two small doors on the page of the hen, over the way into the castle: one to
 * the wardrobe and one to the gate. Nobody has to go through them.
 */

/** From the left to the right. */
export const HEN_DOORS = ["wardrobe", "gate"] as const
export type HenDoor = (typeof HEN_DOORS)[number]

/** The middle of each, in the stage's pixels. */
export const DOOR_PLACES: Readonly<
  Record<HenDoor, Readonly<{ x: number; y: number }>>
> = {
  wardrobe: { x: 1272, y: 102 },
  gate: { x: 1420, y: 102 },
}

export const isHenDoor = (what: unknown): what is HenDoor =>
  (HEN_DOORS as readonly unknown[]).includes(what)

/** Those that the family knows of. */
export const openDoors = ({ gear, bosses }: Legacy): readonly HenDoor[] => {
  const isOpen = { wardrobe: hasWardrobe(gear), gate: hasGate({ bosses }) }
  return HEN_DOORS.filter((door) => isOpen[door])
}

/**
 * Where the arrows lead from the way into the castle and from the doors over it. Null
 * is back to the feathers, as from the way in to the left.
 */
export const nextDoor = (
  open: readonly HenDoor[],
  from: HenDoor | "go",
  right: number,
  down: number,
): HenDoor | "go" | null => {
  if (from === "go") return down < 0 ? (open.at(-1) ?? null) : null
  if (right === 0) return down > 0 ? "go" : from
  const at = open.indexOf(from) + right
  if (at < 0) return null
  return open[at] ?? "go"
}
