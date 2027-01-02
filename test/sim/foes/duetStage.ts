import type { Foe } from "@/src/sim/foes/foe"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"

/** What the tests of Huffkin and Dame Treble share. */

export const MIDDLE = (SCREEN_COLUMNS * CELL) / 2
export const FLOOR = 16 * CELL

const find = ({ rooms, at }: Run, kind: Foe["kind"]) =>
  rooms[at].foes.find((foe) => foe.kind === kind)
export const get = (run: Run, kind: Foe["kind"]): Foe => {
  const foe = find(run, kind)
  if (!foe) throw new Error(`There is no ${kind}`)
  return foe
}
export const pairOf = (run: Run) =>
  [get(run, "huffkin"), get(run, "treble")] as const

/** Plays on with a hero that nothing hurts, and looks at each step. */
export const watch = (
  run: Run,
  steps: number,
  each: (run: Run) => void = () => {},
  keys: Partial<Input> = {},
) => {
  for (let i = 0; i < steps; i += 1) {
    run.hero.safeSteps = 100
    play(run, keys, 1)
    each(run)
  }
}
export const isReady = (run: Run) =>
  run.rooms[run.at].foes.every(
    ({ attack, safeSteps }) =>
      attack && attack !== "entrance" && safeSteps === 0,
  )

/** The pair as it stands when its entrance is over, far from the hero. */
export const inFight = (seed = 1, hero: HeroName = "bellguard") => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = atBoss("organLoft", { seed, heir, stats: heroes[hero].stats })
  playUntil(run, isReady)
  return run
}
/** Lets one of them begin an attack now, while the other only looks on. */
export const begin = (
  run: Run,
  kind: Foe["kind"],
  attack: string,
  x = MIDDLE,
) => {
  for (const foe of pairOf(run)) {
    const isIt = foe.kind === kind
    const mood = isIt ? "windup" : "rest"
    const moodSteps = isIt ? 0 : -10_000
    Object.assign(foe, { mood, moodSteps, attack: isIt ? attack : "chord" })
    foe.x = isIt ? x : foe.kind === "treble" ? 29 * CELL : 3 * CELL
  }
  return get(run, kind)
}
/** They have brawled over whose fault it is, and made up: from now on they play as one. */
export const makeUp = (run: Run) => {
  for (const foe of pairOf(run)) foe.cracks = 1
}
export const placeHero = (run: Run, x: number) =>
  Object.assign(run.hero, { x, y: FLOOR, vx: 0, vy: 0, safeSteps: 0 })
export const isUnhurt = ({ hero, stats }: Run) => hero.health === stats.health
