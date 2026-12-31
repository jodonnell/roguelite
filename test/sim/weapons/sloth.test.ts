import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { parts } from "@/src/sim/parts"
import { createRoom } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { findHold } from "@/src/sim/weapons/ways/sloth"
import { NO_INPUT } from "@/src/sim/input"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { wield } from "./wield"

const WIDE = 40
const row = (inside: string) => `#${inside.padEnd(WIDE, ".")}#`
/** A hall that is so high, with its hero in the middle and maybe a foe. */
const hall = (high: number, foe = -1) => {
  const marks = [...".".repeat(WIDE)]
  marks[WIDE / 2] = "@"
  if (foe >= 0) marks[foe] = "c"
  return [
    "#".repeat(WIDE + 2),
    ...Array.from({ length: high - 1 }, () => row("")),
    row(marks.join("")),
    "#".repeat(WIDE + 2),
  ].join("\n")
}
const holdOf = (run: Run) => craftIn(run.hero, "sloth").hold
const words = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "craft" ? [event.what] : []))

/** Up and attack, until it holds on to something. */
const grab = (run: Run, keys = {}) => {
  play(run, { up: true, attack: true, ...keys }, 1)
  return playUntil(run, () => holdOf(run) !== null, { up: true, ...keys }, 30)
}
const hang = (high = 8) => {
  const run = wield("sloth", hall(high))
  grab(run)
  return run
}

describe("the clingy sloth", () => {
  it("grabs the ceiling, and lifts its hero off the floor", () => {
    const run = hang()
    const { y } = run.hero
    const hold = holdOf(run)
    expect(hold).not.toBeNull()
    const { grid } = run.rooms[run.at]
    expect(isStoneAt(grid, hold?.x ?? 0, (hold?.y ?? 0) - 1)).toBe(true)
    play(run, {}, 60)
    expect(run.hero.y).toBeLessThan(y)
    expect(run.hero.isGrounded).toBe(false)
  })

  it("doesn't grab what is too high up, and says so", () => {
    const run = wield("sloth", hall(17))
    const events = play(run, { up: true, attack: true }, 20)
    expect(holdOf(run)).toBeNull()
    expect(words(events)).toContain("misses")
  })

  it("swings to and fro, never farther from there than its arm", () => {
    const run = hang()
    const start = run.hero.x
    let [left, right] = [0, 0]
    play(run, {}, 260, ({ hero }) => {
      left = Math.min(left, hero.x - start)
      right = Math.max(right, hero.x - start)
      const hold = holdOf(run)
      if (hold) {
        const far = Math.hypot(hero.x - hold.x, hero.y - 100 - hold.y)
        expect(far).toBeLessThan(hold.length + CELL / 2)
      }
      return false
    })
    expect(right).toBeGreaterThan(3 * CELL)
    expect(left).toBeLessThanOrEqual(0)
    expect(holdOf(run)).not.toBeNull()
  })

  it("swings higher if one leans into it", () => {
    const widest = (leans: boolean) => {
      const run = hang()
      let most = 0
      for (let i = 0; i < 300; i += 1) {
        const way = run.hero.vx > 0 ? { right: true } : { left: true }
        play(run, leans ? way : {}, 1)
        most = Math.max(most, Math.abs(holdOf(run)?.angle ?? 0))
      }
      return most
    }
    expect(widest(true)).toBeGreaterThan(widest(false))
  })

  it("throws its hero far with a jump", () => {
    const run = hang()
    const isFast = ({ hero }: Run) =>
      hero.vx > 1.4 * run.stats.speed && hero.vy < 0
    playUntil(run, isFast, { right: true }, 400)
    const { x } = run.hero
    play(run, { right: true, jump: true }, 1)
    expect(holdOf(run)).toBeNull()
    playUntil(run, ({ hero }) => hero.isGrounded, { right: true, jump: true })
    const flung = run.hero.x - x

    const plain = wield("sloth", hall(8))
    const from = plain.hero.x
    play(plain, { right: true }, 5)
    play(plain, { right: true, jump: true }, 2)
    playUntil(plain, ({ hero }) => hero.isGrounded, { right: true, jump: true })
    expect(flung).toBeGreaterThan(plain.hero.x - from)
  })

  it("lets go if one holds down, and if its hero is hurt", () => {
    const run = hang()
    play(run, {}, 10)
    play(run, { down: true }, 1)
    expect(holdOf(run)).toBeNull()
    const hurt = hang()
    play(hurt, {}, 10)
    Object.assign(hurt.hero, { move: "hurt", moveSteps: 0 })
    play(hurt, {}, 1)
    expect(holdOf(hurt)).toBeNull()
  })

  it("goes from hold to hold without touching the floor", () => {
    const run = hang()
    const first = holdOf(run)?.x ?? 0
    const isReady = ({ hero }: Run) => hero.move === "free" && hero.vx > 5
    playUntil(run, isReady, { right: true }, 200)
    play(run, { up: true, attack: true, right: true }, 1)
    playUntil(run, () => holdOf(run)?.x !== first, { up: true, right: true })
    expect(holdOf(run)?.x).toBeGreaterThan(first)
    expect(run.hero.isGrounded).toBe(false)
  })

  it("kicks whoever is in the way, and isn't hurt by them", () => {
    const run = wield("sloth", hall(8, 24))
    const [foe] = run.rooms[run.at].foes
    Object.assign(foe, { health: 10_000, x: run.hero.x + 5000 })
    grab(run)
    playUntil(run, ({ hero }) => hero.vx > 8, { right: true }, 200)
    run.hero.safeSteps = 0
    const { health } = run.hero
    Object.assign(foe, { x: run.hero.x + 130, y: run.hero.y + 20 })
    const events = play(run, { right: true }, 12)
    expect(foe.health).toBeLessThan(10_000)
    expect(run.hero.health).toBe(health)
    expect(words(events)).toContain("kicks")
  })

  it("lets go as its hero dashes off", () => {
    const run = hang()
    play(run, {}, 10)
    play(run, { dash: true }, 1)
    expect(holdOf(run)).toBeNull()
  })

  it.each(parts.map(({ boss }) => boss))(
    "reaches the ceiling from the floor of the %s",
    (name) => {
      const { grid } = createRoom(readPicture(rooms[name]), [], 0)
      const x = (grid[0].length / 2) * CELL
      const y = floorUnder(grid, x, (grid.length / 2) * CELL) ?? 0
      expect(findHold({ x, y, facing: 1, held: NO_INPUT }, grid)).not.toBeNull()
    },
  )
})
