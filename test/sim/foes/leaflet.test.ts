import { describe, expect, it } from "vitest"
import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import { leaflet as kind, SIGN_AT } from "@/src/sim/foes/leaflet"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { launch } from "@/src/sim/shots"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const TWO_PITS = `
################################
#..............................#
#..............................#
#..............l...............#
########^^^^^######^^^^^########
################################
`

describe("the leaflet", () => {
  it.each([-1, 1])("hops out of a pit, on the side of the hero (%i)", (way) => {
    const run = runIn(`
##############
#............#
#............#
#............#
#......l.....#
#####^^^^#####
##############
`)
    const [leaflet] = run.rooms[run.at].foes
    leaflet.x = 7 * CELL + way * CELL
    Object.assign(run.hero, { x: 7 * CELL + way * 4 * CELL, y: 5 * CELL })
    run.hero.safeSteps = 100_000
    playUntil(run, () => leaflet.y > 5 * CELL && leaflet.isGrounded)
    playUntil(run, () => leaflet.y === 5 * CELL && leaflet.isGrounded)
  })

  it("gets out of each of two pits", () => {
    for (const pit of [10, 21]) {
      const run = runIn(TWO_PITS)
      const room = run.rooms[run.at]
      const leaflet = room.foes.find(({ kind }) => kind === "leaflet")
      if (!leaflet) throw new Error("No leaflet here")
      room.foes = [leaflet]
      Object.assign(leaflet, { x: pit * CELL, y: 5 * CELL })
      Object.assign(run.hero, { x: 16 * CELL, y: 4 * CELL })
      run.hero.safeSteps = 100_000
      play(run, {}, 1)
      playUntil(run, () => leaflet.y <= 4 * CELL && leaflet.isGrounded)
    }
  })
})

describe("a heap of leaflets", () => {
  const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#......@.......................#
################################
`
  const heap = (count: number) => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    const { x, y } = run.hero
    run.rooms[run.at].foes = Array.from({ length: count }, (_, i) =>
      createFoe("leaflet", i + 1, x + (4 + i) * CELL, y),
    )
    return { run, pages: run.rooms[run.at].foes }
  }

  it("ducks while one of it takes aim, and skips on after that", () => {
    const { run, pages } = heap(2)
    const ducked = () => pages.find(({ attack }) => attack === "hush")
    playUntil(run, () => !!ducked())
    const [one] = pages.filter((page) => page !== ducked())
    const other = ducked()
    expect(one.mood).toBe("windup")
    playUntil(run, () => one.mood === "strike")
    playUntil(run, () => other?.attack === "")
  })

  it("has each give its last sign always as long before it is off", () => {
    const { run, pages } = heap(5)
    const signs: Record<number, number> = {}
    const waits: number[] = []
    for (let i = 0; i < 20 * STEPS_PER_SECOND; i += 1) {
      const before = pages.map(({ mood }) => mood)
      run.events = []
      play(run, {}, 1)
      pages.forEach((page, at) => {
        if (page.mood === "windup" && page.moodSteps === SIGN_AT)
          signs[at] = run.step
        if (before[at] === "windup" && page.mood === "strike")
          waits.push(run.step - signs[at])
      })
    }
    expect(waits.length).toBeGreaterThan(5)
    expect(new Set(waits).size).toBe(1)
  })
})

describe("a leaflet that takes aim", () => {
  it.each([-1, 1] as const)(
    "can be hit where it leans back to, facing %i",
    (facing) => {
      const leaflet = createFoe("leaflet", 1, 10 * CELL, 5 * CELL)
      Object.assign(leaflet, { facing, mood: "windup" })
      const behind = (moodSteps: number) => {
        const [{ box }] = kind.parts?.({ ...leaflet, moodSteps }) ?? []
        return facing > 0 ? leaflet.x - box.left : box.right - leaflet.x
      }
      expect(behind(SIGN_AT)).toBeGreaterThan(behind(SIGN_AT - 1))
    },
  )
})

describe("a leaflet and fire", () => {
  const HALL = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#.@...........l....#
####################
`
  const FLOOR = 7 * CELL
  const burning = () => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    const [leaflet] = run.rooms[run.at].foes
    launch(run, {
      look: "puddle",
      size: 44,
      damage: 16,
      gravity: 0,
      x: leaflet.x,
      y: FLOOR,
      vx: 0,
      vy: 0,
      lasts: 30,
    })
    play(run, {}, 1)
    return { run, leaflet }
  }

  it("catches fire in burning wax", () => {
    const { leaflet } = burning()
    expect(leaflet.alight).toBeGreaterThan(0)
  })

  it("leaps once more, and goes up where it comes down", () => {
    const { run, leaflet } = burning()
    playUntil(run, ({ shots }) => shots.length === 0)
    playUntil(run, ({ shots }) => shots.length > 0)
    const [flare] = run.shots
    expect(flare.x).toBeCloseTo(leaflet.x)
    expect(run.rooms[run.at].foes).not.toContain(leaflet)
    playUntil(run, ({ shots }) => shots.length === 0, {}, STEPS_PER_SECOND / 2)
    expect(run.rooms[run.at].color).toBe(1)
  })

  it("lights the next one as it goes up", () => {
    const { run, leaflet } = burning()
    playUntil(run, ({ shots }) => shots.length === 0)
    const other = createFoe("leaflet", 9, 17 * CELL, leaflet.y)
    run.rooms[run.at].foes.push(other)
    playUntil(run, ({ shots }) => shots.length > 0)
    expect(other.alight).toBe(0)
    other.x = run.shots[0].x
    playUntil(run, () => other.alight > 0, {}, STEPS_PER_SECOND / 2)
  })

  it("is ashes in the end if it gets at nobody", () => {
    const { run, leaflet } = burning()
    playUntil(
      run,
      () => {
        // It never gets near enough to leap.
        leaflet.x = 17 * CELL
        return !run.rooms[run.at].foes.includes(leaflet)
      },
      {},
      600,
    )
  })

  it("sets others of its kind alight, but no page with a crown", () => {
    for (const isCrowned of [false, true]) {
      const { run, leaflet } = burning()
      const other = createFoe("leaflet", 9, leaflet.x, leaflet.y)
      if (isCrowned) crown(other)
      run.rooms[run.at].foes.push(other)
      play(run, {}, 2)
      expect(other.alight > 0).toBe(!isCrowned)
    }
  })

  it("catches fire on the back of a candleback that it leaps over", () => {
    const run = runIn(HALL)
    run.hero.safeSteps = 1e6
    const [leaflet] = run.rooms[run.at].foes
    const beetle = createFoe("candleback", 9, leaflet.x - CELL, FLOOR)
    run.hero.x = leaflet.x - 4 * CELL
    beetle.stunSteps = 1e6
    run.rooms[run.at].foes.push(beetle)
    playUntil(run, () => leaflet.alight > 0)
    expect(leaflet.mood).toBe("strike")
  })
})
