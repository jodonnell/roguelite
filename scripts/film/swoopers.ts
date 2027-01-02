import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* The dives of the Dustpanic and the Highstrung: who stands, steps aside, or strikes back. */

const KINDS = ["dustpanic", "highstrung", "biter"] as const

const diver = (run: Run): Foe | undefined => run.rooms[run.at].foes[0]

/** Away from where it comes from, as soon as it lets go, and then at it as it lies there. */
const steps: Press = (_, run) => {
  const foe = diver(run)
  if (!foe) return {}
  const isRight = foe.x > run.hero.x
  if (foe.mood === "strike") return { left: isRight, right: !isRight }
  if (foe.mood !== "rest") return {}
  const isNear = Math.abs(foe.x - run.hero.x) < 130
  return {
    left: !isNear && !isRight,
    right: !isNear && isRight,
    attack: isNear && foe.moodSteps % 24 < 3,
  }
}
/** A blow into its dive. */
const strikes: Press = (_, run) => {
  const foe = diver(run)
  if (!foe) return {}
  const isNear = Math.abs(foe.x - run.hero.x) < 260
  return { attack: foe.mood === "strike" && isNear }
}

const scene = (kind: (typeof KINDS)[number], press?: Press, health = 999) =>
  inRoom({
    column: 38,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      if (press) run.hero.safeSteps = 9999
      put(run, kind, { away: 7, up: 4, health })
    },
    press,
    steps: 260,
    skips: 20,
  })

export const swooperFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    KINDS.flatMap((kind) => [
      [`swoop-${kind}-hits`, () => scene(kind)],
      [`swoop-${kind}-misses`, () => scene(kind, steps)],
      [`swoop-${kind}-downed`, () => scene(kind, strikes)],
      [`swoop-${kind}-falls`, () => scene(kind, strikes, 1)],
    ]),
  )
