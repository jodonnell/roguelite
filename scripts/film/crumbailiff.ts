import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * How a Crumbailiff lives and bowls: `npm run film crumbailiff`.
 */

type Shot = Readonly<{
  away?: number
  steps: number
  skips?: number
  press?: Press
  /** It is thrown off its mat in this step. */
  thrownAt?: number
  more?: readonly number[]
  isCrowned?: boolean
}>

const shot =
  ({ away = 3.6, steps, skips, press, thrownAt, more = [], isCrowned }: Shot) =>
  (): Scene =>
    inRoom({
      steps,
      skips,
      stage(run) {
        alone(run)
        for (const at of [away, ...more]) {
          const foe = put(run, "crumbailiff", { away: at, health: 200 })
          Object.assign(foe, { stunSteps: 0, facing: -1 })
          // It has been refused, and fights.
          const reign = isCrowned ? crown(foe).reign : null
          if (reign)
            Object.assign(foe, { reign: { ...reign, pact: "refused" } })
        }
      },
      press,
      after(at, run) {
        run.hero.health = run.stats.health
        if (at !== thrownAt) return
        const [foe] = run.rooms[run.at].foes
        foe.x = foe.homeX - 6.5 * CELL
      },
    })

export const crumbailiffFilms = {
  /** It bowls at a hero who jumps over it, and then at one who hits back. */
  "crumbailiff-bowls": shot({
    steps: 180,
    skips: 24,
    press: (at) => ({ jump: at > 54 && at < 74 }),
  }),
  "crumbailiff-fights": shot({
    steps: 420,
    press: (at) => {
      const beat = at % 200
      return {
        jump: beat > 96 && beat < 116,
        right: beat > 100 && beat < 128,
        attack: beat > 124 && beat < 170 && beat % 14 < 3,
        left: beat > 176 && beat < 196,
      }
    },
  }),
  /** It stands and marches about while nobody is on its mat. */
  "crumbailiff-guards": shot({
    away: 9,
    steps: 300,
    press: (at) => ({
      right: at > 250 && at < 270,
      left: at > 330 && at < 345,
    }),
  }),
  "crumbailiff-lost": shot({ away: 12, steps: 150, thrownAt: 10 }),
  "crumbailiff-crowned": shot({
    away: 7,
    steps: 190,
    isCrowned: true,
    press: (at) => ({ jump: at > 88 && at < 108 }),
  }),
  "crumbailiff-many": shot({ steps: 260, more: [8, 12, -5, -9] }),
}
