import type { Input } from "@/src/sim/input"
import type { HeroName } from "@/src/sim/heroes"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"

type Key = keyof Input

/** How a hero shows an upgrade on the page of the hen, over and over. */
export type Demo = Readonly<{
  /** What stands on the floor, as in the picture of a room. It has 11 cells. */
  floor: string
  /** For so many steps, these keys are held, one after the other. */
  beats: readonly (readonly [number, ...Key[]])[]
  /** Whoever shows it, if it is for all heroes: the bellguard, if nobody is named. */
  hero?: HeroName
  spell?: SpellName
  /** What the enemies in it have, or little enough to fall if it isn't said. */
  health?: number
  /** The enemies in it look away. */
  isBehind?: true
  /** What happens to the hero without a key, by the step in which it does. */
  happens?: Readonly<Record<number, (run: Run) => void>>
}>
