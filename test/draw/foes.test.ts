import { championGlasses } from "@/src/draw/champions"
import {
  ALL,
  createFoeFigure,
  type FoeGlass,
  picturesOf,
} from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { setMood } from "@/src/sim/foes/foe"
import { createFoe } from "@/src/sim/stepFoes"

/** What a mood shows may be split by attacks: "windup toll". */
const has = ({ poses }: FoeGlass, mood: string) =>
  Object.keys(poses).some((name) => name.split(" ")[0] === mood)

const glasses = [
  ...Object.entries(foeGlasses),
  ...Object.entries(championGlasses).map(
    ([kind, glass]) => [`${kind} with a crown`, glass] as const,
  ),
]

describe.each(glasses)("the glass of a %s", (_, glass) => {
  const parts = Object.entries(glass.parts)

  it("has a pose for each mood", () => {
    for (const mood of ["idle", "windup", "strike", "rest"]) {
      expect(has(glass, mood), mood).toBe(true)
    }
  })

  it("moves only parts that it has", () => {
    const names = [ALL, ...parts.map(([name]) => name)]
    for (const { pose, next = [] } of Object.values(glass.poses)) {
      for (const one of [pose, ...next.map((one) => one.pose)])
        expect(names).toEqual(expect.arrayContaining(Object.keys(one)))
    }
  })

  it("has something in each of its pictures", () => {
    for (const picture of picturesOf(glass)) expect(picture).not.toEqual([])
  })

  it("fastens parts to those before them", () => {
    parts.forEach(([, { on }], i) => {
      if (on) expect(parts.slice(0, i).map(([name]) => name)).toContain(on)
    })
  })
})

describe("a pose that leads on to others", () => {
  const GATHERS = 20
  const DUCKS = -0.3
  const REARS = 0.4
  const { candleback } = foeGlasses
  const glass: FoeGlass = {
    ...candleback,
    gives: 0,
    stirs: undefined,
    poses: {
      ...candleback.poses,
      windup: {
        pose: { [ALL]: { tall: DUCKS } },
        steps: 8,
        next: [{ after: GATHERS, pose: { [ALL]: { tall: REARS } }, steps: 8 }],
      },
    },
  }
  const heightAfter = (steps: number) => {
    const foe = createFoe("candleback", 1, 900, 960)
    const figure = createFoeFigure(glass, 1)
    setMood(foe, "windup")
    for (foe.moodSteps = 0; foe.moodSteps < steps; foe.moodSteps += 1)
      figure.step(foe, false)
    figure.draw(foe, 1)
    const { top, bottom } = figure.edges(false)
    return bottom - top
  }

  it("goes to each of them in its time", () => {
    const ducked = heightAfter(GATHERS - 1)
    const reared = heightAfter(GATHERS + 12)
    expect(reared).toBeGreaterThan(ducked * 1.5)
  })
})
