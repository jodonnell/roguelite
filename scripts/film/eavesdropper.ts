import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * An Eavesdropper on its rope, over the long shelves: `npm run film eavesdropper`.
 */

const fight = (
  stage: (run: Run) => void,
  press?: (at: number, run: Run) => Partial<Input>,
  steps = 300,
): Scene =>
  inRoom({
    room: "longShelves",
    column: 24,
    floor: 14,
    steps,
    skips: 24,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      stage(run)
    },
    press,
  })

/** It hangs as high as it does in that room. */
const hangs = (run: Run, away: number, health = 99) => {
  const foe = put(run, "eavesdropper", { away, up: 4, health })
  foe.homeY = 7 * CELL
  return foe
}

/** The hero strikes as soon as the shout is near. */
const answers = (_: number, { hero, shots, stats, step }: Run) => ({
  attack:
    step % 4 < 2 &&
    shots.some(
      ({ x, isEcho }) => !isEcho && Math.abs(x - hero.x) < stats.reach,
    ),
})

export const eavesdropperFilms: Readonly<Record<string, () => Scene>> = {
  "eavesdropper-shouts": () =>
    fight((run) => {
      hangs(run, 6)
    }),
  "eavesdropper-answered": () =>
    fight(
      (run) => {
        hangs(run, 5)
      },
      answers,
      330,
    ),
  /** The hero runs by right below it, stays there for its shout, and runs back. */
  "eavesdropper-turns": () =>
    fight(
      (run) => {
        hangs(run, 3)
      },
      (at) => ({ right: at > 20 && at < 66, left: at > 190 && at < 250 }),
    ),
  /** The hero stands far off, and it has the evening to itself. */
  "eavesdropper-listens": () =>
    fight((run) => {
      hangs(run, 11.6).homeY = 12 * CELL
    }),
  "eavesdropper-crowd": () =>
    fight((run) => {
      run.hero.safeSteps = 9999
      for (const away of [-8, 7]) hangs(run, away)
    }),
}
