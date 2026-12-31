import { championGlasses } from "@/src/draw/champions"
import { foeGlasses } from "@/src/draw/foes/index"
import { createFoeFigure } from "@/src/draw/foes/figure"
import { crown } from "@/src/sim/champions/crown"
import { foes } from "@/src/sim/foes"
import type { Foe, Mood } from "@/src/sim/foes/foe"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "@/test/sim/play"

const HALL = `
################################
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
.........@......................
################################
################################
`
const FLOOR = 16 * 60
/** What looks solid or sharp may be about so far outside of where the foe is hit. */
const OUTSIDE = 22
/** And what strikes may fall so far short of it. */
const SHORT = 12
/** Lead has a soft edge. */
const THROUGH_FLOOR = 3
const STEPS = 1500

type Sides = "ahead" | "behind" | "above" | "below"
type Reach = Record<Sides, number>

const kinds = Object.keys(foes) as (keyof typeof foes)[]
/** Each kind, and each champion there is. */
const all = [
  ...kinds.map((kind) => ({ name: kind, kind, isChampion: false })),
  ...kinds
    .filter((kind) => kind in championGlasses)
    .map((kind) => ({
      name: `${kind} with a crown`,
      kind,
      isChampion: true,
    })),
]

/** Follows a foe in a fight, with the hero here, and tells what it is seen to do. */
const watch = (
  { kind, isChampion }: Readonly<{ kind: Foe["kind"]; isChampion: boolean }>,
  heroAt: Readonly<{ x: number; y: number }>,
  look: (foe: Foe, reach: Reach, bottom: number, run: Run) => void,
  purse = 0,
) => {
  const run = runIn(HALL)
  const room = run.rooms[run.at]
  const y = kind === "moonbob" || kindOf(kind).flies ? 700 : FLOOR
  const plain = createFoe(kind, 1, 900, y)
  const foe = isChampion ? crown(plain) : plain
  foe.purse = purse
  room.foes = [foe]
  const figure = createFoeFigure(
    (isChampion && championGlasses[kind]) || foeGlasses[kind],
    1,
  )
  for (let i = 0; i < STEPS; i += 1) {
    Object.assign(run.hero, { ...heroAt, vx: 0, vy: 0, safeSteps: 99 })
    play(run, {}, 1)
    figure.step(foe, run.freeze > 0)
    figure.draw(foe, 1)
    const { left, right, top, bottom } = figure.edges(false)
    const half = foe.width / 2
    const [toLeft, toRight] = [foe.x - half - left, right - foe.x - half]
    const isRight = foe.facing > 0
    look(
      foe,
      {
        ahead: isRight ? toRight : toLeft,
        behind: isRight ? toLeft : toRight,
        above: foe.y - foe.height - top,
        below: bottom - foe.y,
      },
      bottom,
      run,
    )
  }
}

const PLACES = [
  { x: 560, y: FLOOR },
  { x: 1240, y: 640 },
  { x: 880, y: 420 },
]

describe.each(all)("what is drawn of a $name", (which) => {
  const farthest: Record<string, number> = {}
  /** How far it falls short of its box ahead of it, at the best of each strike. */
  const strikes: Record<string, number> = {}
  let deepest = 0

  const measure = (purse: number) =>
    PLACES.forEach((place) =>
      watch(
        which,
        place,
        ({ mood, attack }, reach, bottom) => {
          for (const [side, far] of Object.entries(reach)) {
            const key = `${mood} ${attack}: ${side}`
            farthest[key] = Math.max(farthest[key] ?? 0, Math.round(far))
          }
          deepest = Math.max(deepest, bottom - FLOOR)
          const isStriking: Mood = "strike"
          if (mood !== isStriking) return
          strikes[attack] = Math.min(strikes[attack] ?? 999, -reach.ahead)
        },
        purse,
      ),
    )

  beforeAll(() => {
    measure(0)
    if (kindOf(which.kind).steals) measure(30)
  })

  it("is where it can be hit, and not far around that", () => {
    const outside = Object.entries(farthest).filter(([, far]) => far > OUTSIDE)
    expect(Object.fromEntries(outside)).toEqual({})
  })

  it("doesn't go through the floor", () => {
    expect(deepest).toBeLessThanOrEqual(THROUGH_FLOOR)
  })

  it("strikes as far as it hurts", () => {
    for (const short of Object.values(strikes)) {
      expect(short).toBeLessThanOrEqual(SHORT)
    }
  })
})
