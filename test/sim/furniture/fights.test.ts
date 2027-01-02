import { describe, expect, it } from "vitest"
import { TRICK } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import type { FurnitureName } from "@/src/sim/furniture"
import { READY_AFTER } from "@/src/sim/furniture/fight"
import { IRON_HALF } from "@/src/sim/furniture/flatIron"
import { RAM_HALF } from "@/src/sim/furniture/toyRam"
import { CELL } from "@/src/sim/grid"
import { gridWith, readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"
import { standIn } from "@/test/sim/standIn"

const FLOOR = 17 * CELL
const FIGHTERS = ["dinnerGong", "flatIron", "toyRam"] as const

/** A hall with one of them in the middle, and foes that stay where they are put. */
const hall = (kind: FurnitureName, foes = "") =>
  roomWith(kind, { 8: foes, 16: "1" }, 18)

/** Keeps a foe at a place, whatever it wants to do there. */
const holdAt = (foe: Foe, x: number, y = FLOOR) =>
  Object.assign(foe, { x, y, vx: 0, vy: 0, isGrounded: true })

const away = (run: Run) =>
  Object.assign(run.hero, { x: 120, y: FLOOR, vx: 0, isGrounded: true })

/** Sets it off, and plays until it has done what it does. The hero is far off. */
const setOff = (run: Run, during: () => void = () => {}) => {
  strikeAt(run)
  expect(pieceOf(run).state).not.toBe("")
  return playUntil(run, () => {
    away(run)
    during()
    return pieceOf(run).state === "spent"
  })
}

describe.each(FIGHTERS)("what helps in a fight: %s", (kind) => {
  it("warns before it does anything", () => {
    const run = hall(kind)
    strikeAt(run)
    expect(pieceOf(run).state).toBe("warns")
    play(run, {}, 20)
    expect(pieceOf(run).state).toBe("warns")
  })

  it("isn't struck again before it is ready, and is ready after a while", () => {
    const run = hall(kind)
    setOff(run)
    expect(strikeAt(run)).toBe(false)
    const { step } = run
    const events = playUntil(run, () => pieceOf(run).state === "")
    expect(run.step - step).toBeLessThanOrEqual(READY_AFTER)
    expect(events.some(({ type }) => type === "readied")).toBe(true)
    const { x, y, homeX, homeY } = pieceOf(run)
    expect(x).toBe(homeX)
    expect(y).toBeLessThanOrEqual(homeY)
    expect(strikeAt(run)).toBe(true)
  })

  it("is set off by the strike of a foe that goes through it", () => {
    const run = hall(kind, "c")
    const [foe] = run.rooms[run.at].foes
    away(run)
    const { x } = pieceOf(run)
    holdAt(foe, x + 40, FLOOR - 20)
    setMood(foe, "strike")
    foe.vx = -9
    play(run, {}, 1)
    expect(pieceOf(run).state).toBe("warns")
  })

  it("is set off by a foe that is thrown into it", () => {
    const run = hall(kind, "c")
    const [foe] = run.rooms[run.at].foes
    away(run)
    holdAt(foe, pieceOf(run).x + 40, FLOOR - 20)
    foe.stunSteps = 16
    foe.vx = -12
    play(run, {}, 1)
    expect(pieceOf(run).state).toBe("warns")
  })

  it("minds no foe that only walks by", () => {
    const run = hall(kind, "c")
    const [foe] = run.rooms[run.at].foes
    away(run)
    holdAt(foe, pieceOf(run).x)
    play(run, {}, 5)
    expect(pieceOf(run).state).toBe("")
  })

  it("lets a champion go on with its trick, but hurts it", () => {
    const run = hall(kind, "c")
    const { foes } = run.rooms[run.at]
    const lord = crown(foes[0])
    foes[0] = lord
    const { health } = lord
    const { x } = pieceOf(run)
    setOff(run, () => {
      holdAt(lord, x)
      lord.attack = TRICK
      setMood(lord, "windup")
    })
    expect(lord.health).toBeLessThan(health)
    expect(lord.mood).toBe("windup")
    expect(lord.dazedSteps).toBe(0)
  })

  it("tells whom it hit, and how hard", () => {
    const run = hall(kind, "c")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    const { x } = pieceOf(run)
    const events = setOff(run, () => holdAt(foe, x + 30))
    const hits = events.filter(({ type }) => type === "crushed")
    expect(hits).toHaveLength(1)
    const [hit] = hits
    const lost = health - Math.max(0, foe.health)
    expect(hit.type === "crushed" ? hit.harm : 0).toBe(lost)
  })
})

describe("the dinner gong", () => {
  it("dazes all foes in sight, and does no harm to the hero", () => {
    const run = hall("dinnerGong", "c....b....s")
    const { foes } = run.rooms[run.at]
    setOff(run)
    for (const { dazedSteps } of foes) expect(dazedSteps).toBeGreaterThan(60)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("reaches one behind its shield, and one that no blow stops", () => {
    const run = hall("dinnerGong", "g....k")
    const { foes } = run.rooms[run.at]
    setOff(run)
    for (const foe of foes) {
      expect(foe.dazedSteps).toBeGreaterThan(60)
      expect(foe.health).toBeLessThan(kindOf(foe.kind).health)
    }
  })
})

describe("the flat iron", () => {
  it("fells each common foe that is under it", () => {
    const run = hall("flatIron", "c.g.w")
    const { x } = pieceOf(run)
    const all = [...run.rooms[run.at].foes]
    setOff(run, () => {
      for (const foe of all) holdAt(foe, x)
    })
    expect(run.rooms[run.at].foes).toHaveLength(0)
  })

  it("only shakes those beside it", () => {
    const run = hall("flatIron", "c")
    const foe = standIn(run.rooms[run.at].foes[0])
    const { x } = pieceOf(run)
    setOff(run, () => holdAt(foe, x + IRON_HALF + CELL))
    expect(foe.health).toBeGreaterThan(0)
    expect(foe.stunSteps).toBeGreaterThan(0)
  })

  it("leaves time to get out from under it, and hurts who stays", () => {
    for (const [way, isHurt] of [
      [{ right: true }, false],
      [{}, true],
    ] as const) {
      const run = hall("flatIron")
      const { x } = pieceOf(run)
      Object.assign(run.hero, { x, y: FLOOR, isGrounded: true })
      strikeAt(run)
      playUntil(run, () => pieceOf(run).state === "spent", way)
      expect(run.hero.health < run.stats.health).toBe(isHurt)
    }
  })

  it("hangs higher than a hero is tall, and goes back up there", () => {
    const run = hall("flatIron")
    play(run, {}, 1)
    const { y } = pieceOf(run)
    expect(y).toBeLessThan(FLOOR - 3 * CELL)
    setOff(run)
    expect(pieceOf(run).y).toBe(FLOOR)
    playUntil(run, () => pieceOf(run).state === "")
    expect(pieceOf(run).y).toBe(y)
  })
})

describe("the toy ram", () => {
  it("fells what is in its way, on the side to which it was struck", () => {
    const run = hall("toyRam", "c.w..c")
    const { x } = pieceOf(run)
    const [first, second, behind] = run.rooms[run.at].foes
    run.hero.facing = 1
    setOff(run, () => {
      holdAt(first, x + 3 * CELL)
      holdAt(second, x + 6 * CELL)
      holdAt(behind, x - 3 * CELL)
    })
    expect(run.rooms[run.at].foes).toEqual([behind])
  })

  it("goes the other way when it is struck from there", () => {
    const run = hall("toyRam", "c")
    const { x } = pieceOf(run)
    const [foe] = run.rooms[run.at].foes
    run.hero.facing = -1
    setOff(run, () => holdAt(foe, x - 4 * CELL))
    expect(run.rooms[run.at].foes).toHaveLength(0)
  })

  it("runs into a hero in its way, and not into the one who struck it", () => {
    for (const side of [1, -1]) {
      const run = hall("toyRam")
      const { x } = pieceOf(run)
      run.hero.facing = 1
      strikeAt(run)
      playUntil(run, () => {
        Object.assign(run.hero, {
          x: x + side * 1.2 * CELL,
          y: FLOOR,
          vx: 0,
          isGrounded: true,
        })
        return pieceOf(run).state === "spent" || run.hero.safeSteps > 0
      })
      expect(run.hero.health < run.stats.health).toBe(side > 0)
    }
  })

  it("stops at a wall, and at the end of what it runs on", () => {
    const wall = roomWith("toyRam", { 16: "....1...#" }, 18)
    wall.hero.facing = 1
    setOff(wall)
    expect(pieceOf(wall).x).toBeLessThan(pieceOf(wall).homeX + 4 * CELL)
    const shelf = roomWith("toyRam", { 9: "1", 10: "---------" }, 18)
    shelf.hero.facing = 1
    setOff(shelf)
    expect(pieceOf(shelf).y).toBe(10 * CELL)
  })

  it("stays in the room, however wide the door in front of it stands open", () => {
    const floor = "#".repeat(32)
    const above = Array.from({ length: 13 }, () => `#${".".repeat(30)}#`)
    const beside = `#${".".repeat(30)}R`
    const picture = [
      floor,
      ...above,
      beside,
      beside,
      `#${".".repeat(24)}1.....R`,
      floor,
    ].join("\n")
    const run = runIn(picture, { furniture: { 1: "toyRam" } })
    const plan = readPicture({ picture })
    run.rooms[run.at].grid = gridWith(plan, plan.doors)
    run.hero.facing = 1
    setOff(run)
    const { x, homeX } = pieceOf(run)
    expect(x).toBeGreaterThan(homeX)
    expect(x + RAM_HALF).toBeLessThanOrEqual(32 * CELL)
  })
})
