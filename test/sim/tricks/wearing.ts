import { standIn } from "@/test/sim/standIn"
import type { GameEvent } from "@/src/sim/events"
import { type Heir } from "@/src/sim/heirs"
import { statsOf } from "@/test/sim/grown"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import { play, runIn } from "@/test/sim/play"
export { foesOf, isFree } from "../look"
import { foesOf } from "../look"

export const typesOf = (events: ReturnType<typeof play>) =>
  events.map(({ type }) => type)

type Outfit = Readonly<{ hero?: HeroName; level?: number; floor?: string }>

/** A run with an upgrade, among foes that do nothing. */
export const wearing = (
  name: UpgradeName,
  { hero = "bellguard", level = 1, floor = "#......@.......#" }: Outfit = {},
): Run => {
  const heir: Heir = { name: "Wren", hero, quirk: "storyteller" }
  const run = runIn(
    `
################
#..............#
#..............#
#..............#
#..............#
#..............#
#..............#
${floor}
################
`,
    { heir, stats: statsOf(heir, { [name]: level }) },
  )
  run.levels = { [name]: level }
  for (const foe of foesOf(run)) {
    if (foe.kind === "candleback") standIn(foe)
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}

/** What an upgrade did, in the order in which it did it. */
export const doneBy = (
  events: readonly GameEvent[],
  upgrade: UpgradeName,
): string[] =>
  events.flatMap((event) =>
    event.type === "upgrade" && event.upgrade === upgrade ? [event.what] : [],
  )
