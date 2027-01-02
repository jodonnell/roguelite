import { standIn } from "@/test/sim/standIn"
import { freshStats } from "@/src/sim/heirs"
import { statsOf } from "@/test/sim/grown"
import type { Run } from "@/src/sim/state"
import type { Levels } from "@/src/sim/upgrades"
import type { WeaponName } from "@/src/sim/weapons"
import { weaponOf } from "@/src/sim/weapons/rack"
import { play, playUntil, runIn } from "@/test/sim/play"
import { shoot } from "../knacks/deeds"

type Options = Readonly<{ levels?: Levels }>

/** A run in a room of its own, by the one hero who fights with this weapon. */
export const wield = (
  weapon: WeaponName,
  picture: string,
  { levels = {} }: Options = {},
): Run => {
  const { hero } = weaponOf(weapon)
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = runIn(picture, { heir, stats: statsOf(heir, levels, { weapon }) })
  run.weapon = weapon
  run.hero.safeSteps = 10_000
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}

/** Has a hero go on with another weapon, as if it had always had it. */
export const takeUp = (run: Run, weapon: WeaponName) => {
  run.weapon = weapon
  run.stats = freshStats(run)
}

/** The grandmother steps back out of a blow, so that she may answer it. */
export const stepOut = (run: Run) => {
  play(run, { dash: true }, 1)
  shoot(run)
  playUntil(run, ({ hero }) => hero.move === "free")
  // A ladle would catch it.
  run.shots = []
}

const foeOf = (run: Run) => run.rooms[run.at].foes[0]

/** A long room with a foe in it that does nothing. */
export const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#....@c......................#
##############################
`
export const EMPTY = HALL.replace("c", ".")

/** The same, with the foe so far ahead that this much is between them. */
export const apart = (run: Run, gap: number) => {
  const foe = standIn(foeOf(run))
  foe.x = run.hero.x + gap + foe.width / 2
  foe.health = 10_000
  return foe
}

/** What the foe has lost since it was put there by `apart`. */
export const lostBy = (run: Run) => 10_000 - foeOf(run).health
