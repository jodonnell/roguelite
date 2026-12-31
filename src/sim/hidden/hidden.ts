import type { Run } from "@/src/sim/state"
import { copyLore, type Lore } from "./lore"
import type { HiddenName } from "./names"

/** How one gets into a hidden room: by a piece of furniture in another room. */
export type HiddenWay = Readonly<{
  kind: HiddenName
  room: number
  /** The number of that piece. */
  piece: number
  to: number
  /** The door by which one comes out again, by its number in the plan. */
  door: number
}>

/** All that a run knows of hidden rooms. */
export type Hidden = {
  ways: HiddenWay[]
  /** What the family knows. Without it, there are none. */
  lore: Lore | null
  /** What the carp has kept from an heir before this one. */
  owed: number
  /** The way that the hero goes in now, from where, and for how many steps. */
  going: {
    way: number
    steps: number
    x: number
    y: number
    /** It goes back to where it came from instead. */
    isBack?: boolean
  } | null
  /** Rooms that somebody looks into from behind the pictures. */
  stares: readonly number[] | null
}

export const createHidden = (lore: Lore | undefined): Hidden => ({
  ways: [],
  lore: lore ? copyLore(lore) : null,
  owed: lore?.deposit ?? 0,
  going: null,
  stares: null,
})

/** The way by which one has come into the room that the hero is in. */
export const wayTo = ({ hidden }: Run, room: number): HiddenWay | undefined =>
  hidden.ways.find(({ to }) => to === room)
