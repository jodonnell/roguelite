import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { galeIn } from "@/src/sim/gale"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { SOCK_FULL } from "@/src/sim/foes/sockdolager"
import { createFoe, natureOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"
import { told } from "./taking"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.....O........................#
#..............................#
#...............@..............#
################################
`
const sockOf = (run: Run) => {
  const sock = run.rooms[run.at].foes.find(({ kind }) => kind === "sockdolager")
  if (!sock) throw new Error("No sockdolager here")
  return sock
}
const mood = (run: Run) => sockOf(run).mood
const untilGale = (run: Run) =>
  playUntil(run, () => mood(run) === "strike" && sockOf(run).moodSteps > 14)

/** A gale from the left, with a hero that nothing can hurt. */
const inGale = () => {
  const run = runIn(HALL)
  untilGale(run)
  run.hero.safeSteps = 10_000
  return run
}
/** How far the hero gets with these keys. */
const goes = (run: Run, keys: Parameters<typeof play>[1], steps: number) => {
  const { x } = run.hero
  play(run, keys, steps)
  return run.hero.x - x
}
const inCalm = () => {
  const run = runIn(HALL)
  run.rooms[run.at].foes = []
  return run
}

describe("the sockdolager", () => {
  it("fills itself with air first, and moves nobody then", () => {
    const run = runIn(HALL)
    playUntil(run, () => mood(run) === "windup")
    const { x } = run.hero
    playUntil(run, () => mood(run) === "strike")
    expect(run.hero.x).toBe(x)
  })

  it("is as large to hit as it is seen to swell, and that hurts nobody", () => {
    const run = runIn(HALL)
    playUntil(run, () => mood(run) === "windup")
    expect(natureOf(sockOf(run)).parts?.(sockOf(run))).toEqual([])
    play(run, {}, SOCK_FULL)
    const sock = sockOf(run)
    const [belly] = natureOf(sock).parts?.(sock) ?? []
    expect(belly.box.top).toBeLessThan(sock.y - sock.height)
    expect(belly.hurts).toBe(false)
  })

  it("blows whoever stands there along", () => {
    expect(goes(inGale(), {}, 30)).toBeGreaterThan(CELL / 2)
  })

  it("lets one get on against it, but only slowly", () => {
    const against = -goes(inGale(), { left: true }, 40)
    const calm = -goes(inCalm(), { left: true }, 40)
    expect(against).toBeGreaterThan(CELL)
    expect(against).toBeLessThan(calm)
  })

  it("carries a jump much further, and one against it less far", () => {
    const jump = { jump: true }
    const calm = goes(inCalm(), { right: true, ...jump }, 40)
    expect(goes(inGale(), { right: true, ...jump }, 40)).toBeGreaterThan(
      calm + 2 * CELL,
    )
    const back = -goes(inGale(), { left: true, ...jump }, 40)
    expect(back).toBeLessThan(calm - 2 * CELL)
  })

  it("has nothing to say against a dash", () => {
    const run = inGale()
    const calm = inCalm()
    const dash = { left: true, dash: true }
    const during = ({ hero }: Run) => hero.move !== "dash"
    play(run, dash, 1)
    play(calm, dash, 1)
    const from = [run.hero.x, calm.hero.x]
    play(run, {}, 60, during)
    play(calm, {}, 60, during)
    expect(from[0] - run.hero.x).toBeCloseTo(from[1] - calm.hero.x, -1)
  })

  it("blows light foes along, and heavy ones hardly", () => {
    const run = inGale()
    const page = createFoe("leaflet", 70, 20 * CELL, 10 * CELL)
    const bob = createFoe("rodomontade", 71, 20 * CELL, 10 * CELL)
    Object.assign(page, { isAsleep: true, isGrounded: true })
    Object.assign(bob, { isAsleep: true, isGrounded: true })
    run.rooms[run.at].foes.push(page, bob)
    const { x } = page
    play(run, {}, 40)
    expect(page.x - x).toBeGreaterThan(CELL / 2)
    expect(bob.x - x).toBeLessThan(CELL / 3)
  })

  it("puts nobody into a wall", () => {
    const run = inGale()
    run.hero.x = 30 * CELL
    play(run, { jump: true }, 100)
    expect(run.hero.x + run.hero.width / 2).toBeLessThanOrEqual(31 * CELL)
  })

  it("tears slates off that rattle first, and come with the wind", () => {
    const run = inGale()
    playUntil(run, () => run.shots.length > 0)
    const [slate] = run.shots
    expect(slate.look).toBe("slate")
    expect(slate.x).toBeLessThan(run.hero.x)
    const { x } = slate
    play(run, {}, 10)
    expect(slate.x).toBe(x)
    run.hero.safeSteps = 0
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
  })

  it("lets go when it is hit while it is full, and then it blows back", () => {
    const run = inGale()
    expect(galeIn(run)).toBeGreaterThan(0)
    hurtFoe(run, sockOf(run), 5, 1)
    expect(told(run.events)).toContain("bursts")
    play(run, {}, 3, () => galeIn(run) < 0)
    expect(galeIn(run)).toBeLessThan(0)
    expect(mood(run)).toBe("rest")
    expect(goes(run, {}, 30)).toBeLessThan(-CELL / 2)
  })

  it("is hurt more while it is empty by that", () => {
    const harmOf = (isFull: boolean) => {
      const run = isFull ? inGale() : runIn(HALL)
      const sock = sockOf(run)
      hurtFoe(run, sock, 1, 1)
      play(run, {}, 30)
      const { health } = sock
      hurtFoe(run, sock, 5, 1)
      return health - sock.health
    }
    expect(harmOf(true)).toBeGreaterThan(harmOf(false))
  })

  it("calms down, and begins again", () => {
    const run = inGale()
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, 5)
    expect(galeIn(run)).toBe(0)
    // The hero comes back after it.
    run.hero.x = sockOf(run).x + 5 * CELL
    playUntil(run, () => mood(run) === "windup")
    expect(sockOf(run).health).toBe(foes.sockdolager.health)
  })
})
