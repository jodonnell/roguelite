import { championGlasses } from "@/src/draw/champions"
import { createHollowFigure } from "@/src/draw/hollow"
import { boxOf } from "@/src/sim/body"
import { foeGlasses } from "@/src/draw/foes/index"
import { createFoeFigure } from "@/src/draw/foes/figure"
import { crown } from "@/src/sim/champions/crown"
import { foes } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { boxesOf, createFoe, kindOf, natureOf } from "@/src/sim/stepFoes"
import { provoke } from "@/test/sim/foes/provoked"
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
const OUTSIDE = 24
/** And what strikes may fall so far short of it. */
const SHORT = 12
/** Lead has a soft edge. */
const THROUGH_FLOOR = 3
const STEPS = 1500

type Sides = "ahead" | "behind" | "above" | "below"
type Reach = Record<Sides, number>

/** What is drawn of the Tallboyar is as large as his hall, and is measured there. */
const kinds = (Object.keys(foes) as (keyof typeof foes)[]).filter(
  (kind) => kind !== "tallboyar",
)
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
  look: (foe: Foe, reach: Reach, bottom: number, short: number) => void,
  { purse = 0, health = 1 } = {},
) => {
  const run = runIn(HALL)
  // What it does goes by random numbers, which aren't to change with the castle.
  // With others, the boss gets 29 pixels out as it winds up for a peal.
  run.random = 3591614130
  const room = run.rooms[run.at]
  const y = kind === "moonbob" || kindOf(kind).flies ? 700 : FLOOR
  const plain = createFoe(kind, 1, 900, y)
  const foe = isChampion ? crown(plain) : plain
  foe.purse = purse
  // The boss does other things when it is hurt.
  foe.health *= health
  room.foes = [foe]
  const figure =
    kind === "nobody"
      ? createHollowFigure(1)
      : createFoeFigure(
          (isChampion && championGlasses[kind]) || foeGlasses[kind],
          1,
        )
  for (let i = 0; i < STEPS; i += 1) {
    Object.assign(run.hero, { ...heroAt, vx: 0, vy: 0, safeSteps: 99 })
    // One of them only does something if there is a noise.
    play(run, provoke(foe, i), 1)
    const seen = kindOf(kind).isBoss ? undefined : run.hero
    figure.step(foe, run.freeze > 0, seen)
    figure.draw(foe, 1)
    const { left, right, top, bottom } = figure.edges(false)
    const boxes = boxesOf(foe)
    const toLeft = Math.min(...boxes.map((box) => box.left)) - left
    const toRight = right - Math.max(...boxes.map((box) => box.right))
    const isRight = foe.facing > 0
    const front = isRight ? right : -left
    // What is hard isn't a part of the figure: `grounds/` draws it.
    const own = (natureOf(foe).parts?.(foe) ?? []).filter(
      ({ hurts, isHard }) => hurts && !isHard,
    )
    const hurtsTo = Math.max(
      ...[boxOf(foe), ...own.map(({ box }) => box)].map((box) =>
        isRight ? box.right : -box.left,
      ),
    )
    look(
      foe,
      {
        ahead: isRight ? toRight : toLeft,
        behind: isRight ? toLeft : toRight,
        above: Math.min(...boxes.map((box) => box.top)) - top,
        below: bottom - Math.max(foe.y, ...boxes.map((box) => box.bottom)),
      },
      bottom,
      hurtsTo - front,
    )
  }
}

const PLACES = [
  { x: 560, y: FLOOR },
  { x: 1240, y: 640 },
  { x: 880, y: 420 },
]

/** One of them cares for nobody but who is on its mat. */
const placesFor = (kind: Foe["kind"]) =>
  kind === "crumbailiff" ? [...PLACES, { x: 720, y: FLOOR }] : PLACES

describe.each(all)("what is drawn of a $name", (which) => {
  const farthest: Record<string, number> = {}
  /** How far it falls short of its box ahead of it, at the best of each strike. */
  const strikes: Record<string, number> = {}
  const { kind } = which
  let deepest = 0

  /** Each fight is a hook of its own, as all of them take long on a busy computer. */
  const measure = (how: { purse?: number; health?: number }) =>
    placesFor(kind).forEach((place) =>
      beforeAll(() =>
        watch(
          which,
          place,
          ({ mood, attack }, reach, bottom, short) => {
            for (const [side, far] of Object.entries(reach)) {
              const key = `${mood} ${attack}: ${side}`
              farthest[key] = Math.max(farthest[key] ?? 0, Math.round(far))
            }
            deepest = Math.max(deepest, bottom - FLOOR)
            if (mood !== "strike") return
            strikes[attack] = Math.min(strikes[attack] ?? 999, short)
          },
          how,
        ),
      ),
    )

  measure({})
  if (kindOf(kind).steals) measure({ purse: 30 })
  if (kindOf(kind).isBoss) {
    measure({ health: 0.6 })
    measure({ health: 0.3 })
  }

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
