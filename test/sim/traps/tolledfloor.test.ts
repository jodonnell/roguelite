import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const PANE = 3 * CELL
const top = (FLOOR - 4) * CELL

const start = () => {
  const { run, trap } = hallWith(PLANS.tolledfloor)
  return { run, box: trap.box }
}
type Run = ReturnType<typeof start>["run"]
const until = (run: Run, mood: string) =>
  playUntil(run, () => trapIn(run).mood === mood)
/** Stands on a pane of the first color or the second. */
const standOn = (run: Run, pane: number) => {
  putHero(run, trapIn(run).box.left + (pane + 0.5) * PANE, top)
  play(run, {}, 2)
}

describe("the tolled floor", () => {
  it("holds whoever stands on it, until the bell tolls for that color", () => {
    const { run } = start()
    standOn(run, 0)
    until(run, "windup")
    expect(run.hero.y).toBe(top)
    until(run, "strike")
    play(run, {}, 10)
    expect(run.hero.y).toBeGreaterThan(top)
  })

  it("leaves the other color where it is", () => {
    const { run } = start()
    standOn(run, 1)
    until(run, "rest")
    expect(run.hero.y).toBe(top)
  })

  it("takes the other color the next time, and puts all back between", () => {
    const { run } = start()
    until(run, "rest")
    play(run, {}, 2)
    const row = run.rooms[run.at].grid[FLOOR - 4]
    expect(row.filter((cell) => cell === "leaf")).toHaveLength(
      PLANS.tolledfloor.columns,
    )
    standOn(run, 1)
    until(run, "strike")
    play(run, {}, 10)
    expect(run.hero.y).toBeGreaterThan(top)
  })

  it("changes its mind when the bell is hit", () => {
    const { run } = start()
    const [column, row] = PLANS.tolledfloor.far!
    putHero(run, (column + 0.5) * CELL - 90, (row + 1.5) * CELL)
    run.hero.facing = 1
    play(run, { attack: true }, 10)
    standOn(run, 0)
    until(run, "strike")
    play(run, {}, 10)
    expect(run.hero.y).toBe(top)
  })

  it("drops foes into the pit, which throws them up again", () => {
    const { run, box } = start()
    const foe = putFoe(run, box.left + PANE / 2, top)
    foe.health = 99
    playUntil(run, () => foe.health < 99)
    expect(foe.vy).toBeLessThan(0)
  })
})
