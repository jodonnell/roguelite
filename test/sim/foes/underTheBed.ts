import { setMood } from "@/src/sim/foes/foe"
import { lampIn, nobodyIn, setHollow } from "@/src/sim/foes/nobodyMind"
import { boxOfLamp } from "@/src/sim/furniture/nobodysLamp"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"

/** What the tests of Nobody and of his lamp share. */

export const him = (run: Run) => {
  const foe = nobodyIn(run)
  if (!foe) throw new Error("There really is nobody")
  return foe
}
export const lampOf = (run: Run) => {
  const lamp = lampIn(run)
  if (!lamp) throw new Error("There is no lamp")
  return lamp
}

export const atHim = (hero: HeroName = "bellguard", seed = 1) => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  return atBoss("underTheBed", { seed, ringer, stats: heroes[hero].stats })
}

/** He does nothing for a long while, and his gloves lie where they are. */
const wait = (run: Run) => {
  him(run).attack = "slap"
  setMood(him(run), "rest")
  him(run).moodSteps = -10_000
}

/** The same once he is up, with so many cracks. */
export const facingHim = (cracks = 0, hero?: HeroName) => {
  const run = atHim(hero)
  playUntil(run, () => him(run).attack === "ready")
  him(run).cracks = cracks
  wait(run)
  const lamp = lampOf(run)
  if (cracks === 1) lamp.state = "held"
  if (cracks === 2) lamp.state = "inside"
  play(run, {}, 2)
  return run
}

/** Hangs the lamp there, and lets it be. */
export const lightAt = (run: Run, x: number) => {
  Object.assign(lampOf(run), { x, vx: 0 })
  // He has seen it coming.
  setHollow(him(run), { unseen: 0 })
  play(run, {}, 1)
}

/** Puts the hero so far beside something, looking at it. */
export const standBy = (run: Run, x: number, away: number) => {
  const facing = away < 0 ? 1 : -1
  const { y } = him(run)
  Object.assign(run.hero, { x: x + away, y, vx: 0, vy: 0, facing })
}

/** Lets him begin this now. */
export const begin = (run: Run, attack: string, hand: 0 | 1 = 1) => {
  const foe = him(run)
  foe.attack = attack
  setMood(foe, "windup")
  setHollow(foe, { hand, left: 0 })
  return foe
}

export const strikeLamp = (run: Run, way: 1 | -1) => {
  const lamp = lampOf(run)
  const { bottom } = boxOfLamp(lamp)
  standBy(run, lamp.x, -way * 80)
  // Up to where the shortest of them reaches it.
  Object.assign(run.hero, { y: Math.min(him(run).y, bottom + 70) })
  return play(run, { attack: true }, 1).concat(
    play(run, {}, 40, () => lamp.steps === 0 || lamp.hits > 0),
  )
}

/** What he has done, as it was told. */
export const told = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "antic" ? [event.what] : []))
