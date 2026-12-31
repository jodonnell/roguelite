import { type Container, Sprite } from "pixi.js"
import { championGlasses } from "@/src/draw/champions"
import {
  ALL,
  createFoeFigure,
  type FoeGlass,
  picturesOf,
  STRIKING,
  WARNING,
} from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import { setMood } from "@/src/sim/foes/foe"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "@/test/sim/play"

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
    for (const { pose } of Object.values(glass.poses)) {
      expect(names).toEqual(expect.arrayContaining(Object.keys(pose)))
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

/** Whether there is a glow of danger around it. */
const isGlowing = (view: Container): boolean =>
  view.visible &&
  ((view instanceof Sprite &&
    [WARNING, STRIKING].includes(`#${view.tint.toString(16)}`)) ||
    view.children.some(isGlowing))

describe("the red glow of a foe", () => {
  const windUp = () => {
    const run = runIn(HALL)
    const foe = createFoe("candleback", 1, 900, 960)
    run.rooms[run.at].foes = [foe]
    const figure = createFoeFigure(foeGlasses.candleback, 1)
    setMood(foe, "windup")
    for (let i = 0; i < 20; i += 1) figure.step(foe, false)
    figure.draw(foe, 1)
    return { foe, figure }
  }

  it("is there while it winds up", () => {
    expect(isGlowing(windUp().figure.view)).toBe(true)
  })

  it("is gone as soon as a blow breaks the wind-up off", () => {
    const { foe, figure } = windUp()
    setMood(foe, "idle")
    // The blow stops everything.
    figure.step(foe, true)
    figure.draw(foe, 1)
    expect(isGlowing(figure.view)).toBe(false)
  })

  it("is gone when it falls", () => {
    const { figure } = windUp()
    figure.shatter({ direction: 1 })
    expect(isGlowing(figure.view)).toBe(false)
  })
})
