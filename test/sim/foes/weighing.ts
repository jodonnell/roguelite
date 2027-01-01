import type { IdeaOf } from "@/src/sim/ideas"
import type { Direction } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import {
  flip,
  heftOf,
  himIn,
  panX,
  panY,
  scalesIn,
} from "@/src/sim/foes/hundredwightHeft"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil, withIdea } from "../play"

/** What the tests of the Hundredwight and of his scales share. */

export const him = (run: Run) => {
  const foe = himIn(run)
  if (!foe) throw new Error("He isn't there")
  return foe
}
export const scalesOf = (run: Run) => {
  const scales = scalesIn(run)
  if (!scales) throw new Error("There are no scales")
  return scales
}

export const atHim = (hero: HeroName = "bellguard", seed = 1) => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  return atBoss("weighHouse", { seed, ringer, stats: heroes[hero].stats })
}

/** The same once he is up, with this idea, with so many cracks, and he waits for what comes. */
export const facingHim = (
  cracks = 0,
  hero?: HeroName,
  idea: IdeaOf<"weighHouse"> | null = null,
) => {
  const run = withIdea(atHim(hero), idea)
  run.hero.safeSteps = 1000
  playUntil(run, () => him(run).attack === "ready")
  Object.assign(him(run), { cracks, safeSteps: 0 })
  run.hero.safeSteps = 0
  wait(run)
  return run
}

/** He does nothing for a long while, and can't hold on to anything either. */
export const wait = (run: Run) => {
  him(run).attack = "heave"
  setMood(him(run), "rest")
  him(run).moodSteps = -10_000
}

/** Lets him begin this now. */
export const begin = (run: Run, attack: string, left = 1) => {
  const foe = him(run)
  foe.attack = attack
  setMood(foe, "windup")
  foe.heft = { ...heftOf(foe), left }
  return foe
}

/** The pan that he isn't in. */
export const freeSide = (run: Run): Direction => flip(heftOf(him(run)).side)

/** The hero is in the air so high over this pan. */
export const holdOver = (run: Run, side: Direction, height: number) => {
  const scales = scalesOf(run)
  const { hero } = run
  hero.x = panX(scales, side)
  hero.y = panY(scales, side) - height
  Object.assign(hero, { vx: 0, vy: 0, isGrounded: false, coyote: 0 })
  him(run).heft = { ...heftOf(him(run)), top: hero.y }
}

/** It comes down from there with the weapon first. */
export const plungeInto = (run: Run, side: Direction, height: number) => {
  holdOver(run, side, height)
  const has = () => run.hero.isGrounded
  return play(run, { down: true, attack: true }, 90, has)
}

/** What he has done, as it was told. */
export const told = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "antic" ? [event.what] : []))
