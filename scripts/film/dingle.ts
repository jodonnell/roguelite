import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * How a swarm of Dingles lives and drops: `npm run film dingle`.
 */

type Shot = Readonly<{
  /** Where each of them hangs at first: so far ahead, and so far up. */
  at: readonly (readonly [away: number, up: number])[]
  steps: number
  skips?: number
  press?: Press
  isSafe?: boolean
}>

const shot =
  ({ at, steps, skips, press, isSafe = true }: Shot) =>
  (): Scene =>
    inRoom({
      steps,
      skips,
      stage(run) {
        alone(run)
        for (const [away, up] of at) {
          const foe = put(run, "dingle", { away, up, health: 200 })
          foe.stunSteps = 0
        }
      },
      press,
      after(_, run) {
        if (isSafe) run.hero.health = run.stats.health
      },
    })

/** A step aside as soon as one of them has folded its wings. */
const stepsAside: Press = (_, run) => {
  const { foes } = run.rooms[run.at]
  const goes = foes.find(
    ({ mood, moodSteps }) => mood === "windup" && moodSteps > 40,
  )
  return { right: !!goes && run.hero.x < goes.x + 130 }
}

export const dingleFilms = {
  /** One alone drops on a hero who steps aside, and has to get off the floor again. */
  "dingle-drops": shot({
    at: [[1.5, 3]],
    steps: 260,
    skips: 62,
    press: stepsAside,
  }),
  /** The others hang about while one after the other drops. */
  "dingle-swarm": shot({
    at: [
      [3, 3],
      [4.3, 3],
      [5.6, 3],
      [6.9, 3],
    ],
    steps: 420,
    press: stepsAside,
  }),
}
