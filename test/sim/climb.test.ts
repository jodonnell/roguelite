import { describe, expect, it } from "vitest"
import { boldnessAt } from "@/src/sim/climb"
import type { FoeName } from "@/src/sim/foes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { LAST_PART, parts } from "@/src/sim/parts"
import { rooms as templates } from "@/src/sim/rooms"
import { createFoe } from "@/src/sim/stepFoes"
import { landsApart, turnsIn } from "@/src/sim/turns"
import { crowdOf } from "./crowd"
import { newRun, play, runIn } from "./play"

const RUNS = Array.from({ length: 60 }, (_, seed) =>
  newRun({ seed, part: seed % parts.length }),
)
const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
################################
`
const CROWD: readonly FoeName[] = [
  "candleback",
  "sloshpot",
  "candleback",
  "sloshpot",
  "candleback",
  "sloshpot",
]

const WATCHED_STEPS = 3000

/** When each strike and each wind-up of a crowd begins, and how long they warn. */
const watch = (boldness: number) => {
  const run = runIn(HALL)
  const room = run.rooms[run.at]
  room.boldness = boldness
  room.foes = CROWD.map((kind, i) => {
    const x = run.hero.x + (i % 2 ? 1 : -1) * (4 + i) * CELL
    return createFoe(kind, i, x, run.hero.y)
  })
  const strikes: number[] = []
  const warnings: number[] = []
  let most = 0
  for (let step = 0; step < WATCHED_STEPS; step += 1) {
    run.hero.safeSteps = 99
    const before = room.foes.map(({ mood, moodSteps }) => ({ mood, moodSteps }))
    play(run, {}, 1)
    room.foes.forEach(({ mood, bond }, i) => {
      const was = before[i]
      if (mood !== "strike" || was.mood !== "windup" || bond) return
      strikes.push(step)
      warnings.push(was.moodSteps)
    })
    const winding = room.foes.filter((foe) => foe.mood === "windup")
    most = Math.max(most, winding.length)
  }
  return { strikes, shortest: Math.min(...warnings), most }
}

describe("the way to the boss", () => {
  it("begins with the kindest rooms of a part, and ends with the boldest", () => {
    for (const { castle, rooms, part } of RUNS) {
      const most = Math.max(...rooms.map(({ boldness }) => boldness))
      if (part === LAST_PART) expect(most).toBeGreaterThan(0.7)
      const last = castle.rooms[castle.boss].away - 1
      castle.rooms.forEach(({ away, template }, i) => {
        if (i === castle.boss) return
        // Traps ask enough of the hero, until all of them are known.
        if (templates[template].kind === "trap") {
          if (part < LAST_PART) expect(rooms[i].boldness).toBe(0)
          else expect(rooms[i].boldness).toBeGreaterThan(0)
          expect(rooms[i].boldness).toBeLessThan(most)
          return
        }
        if (away <= 1 && part === 0) expect(rooms[i].boldness).toBe(0)
        if (away >= last) expect(rooms[i].boldness).toBe(most)
        expect(rooms[i].boldness).toBeGreaterThanOrEqual(0)
      })
    }
  })

  it("is bolder at each end than the part before, and kinder where one comes in", () => {
    const { castle } = RUNS[0]
    const { away } = castle.rooms[castle.boss]
    for (let part = 1; part <= LAST_PART; part += 1) {
      const at = (from: number, of: number) => boldnessAt(from, castle, of)
      expect(at(away, part)).toBeGreaterThan(at(away, part - 1))
      expect(at(0, part)).toBeGreaterThan(at(0, part - 1))
      expect(at(0, part)).toBeLessThan(at(away, part - 1))
    }
  })

  it("has more foes in its last rooms than in its first", () => {
    const meanOf = (isIt: (away: number, far: number) => boolean) => {
      const all = RUNS.flatMap(({ rooms, castle }) =>
        rooms.filter((room, i) => {
          const { away } = castle.rooms[i]
          const far = castle.rooms[castle.boss].away
          return i !== castle.boss && room.lostFoes > 0 && isIt(away, far)
        }),
      )
      const crowds = all.map(({ foes, siege }) =>
        crowdOf([
          ...foes.map(({ kind }) => kind),
          ...(siege?.waves.flat() ?? []),
        ]),
      )
      return crowds.reduce((sum, one) => sum + one, 0) / crowds.length
    }
    // Over 300 castles it is 1.3 times as many, and in any 60 of them at least 1.16.
    expect(meanOf((away, far) => away >= far - 1)).toBeGreaterThan(
      1.1 * meanOf((away) => away === 1),
    )
  })
})

describe("bold foes", () => {
  const kind = watch(0)
  const bold = watch(1)

  it("strike more often, and more of them at once", () => {
    expect(bold.strikes.length).toBeGreaterThan(1.15 * kind.strikes.length)
    expect(bold.most).toBeGreaterThan(kind.most)
    expect(turnsIn(6, 1)).toBeGreaterThan(turnsIn(6))
  })

  it("don't stand about for long, also where they are kind", () => {
    // They hurt nobody in between, and so come back soon.
    const between = WATCHED_STEPS / kind.strikes.length
    expect(between).toBeLessThan(0.75 * STEPS_PER_SECOND)
  })

  it("hurt more where they are bolder", () => {
    const costAt = (boldness: number) => {
      const run = newRun()
      run.rooms[run.at].boldness = boldness
      const { health } = run.hero
      hurtHero(run, 20, 0)
      return health - run.hero.health
    }
    expect(costAt(0.5)).toBeGreaterThan(costAt(0))
    expect(costAt(1)).toBeGreaterThan(costAt(0.5))
  })

  it("warn for as long as any others", () => {
    expect(bold.shortest).toBeGreaterThanOrEqual(kind.shortest)
  })

  it("still never strike at the same moment", () => {
    expect(landsApart(1)).toBeGreaterThan(8)
    bold.strikes.slice(1).forEach((step, i) => {
      expect(step - bold.strikes[i]).toBeGreaterThanOrEqual(landsApart(1))
    })
  })
})
