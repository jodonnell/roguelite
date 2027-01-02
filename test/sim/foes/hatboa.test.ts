import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import type { FoeName } from "@/src/sim/foes"
import { LAST_SIGN, WINDUP_STEPS } from "@/src/sim/foes/hatboaSpine"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, createFoe, fitsAt } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const { mark } = foes.hatboa
const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#..@.....${mark}...................#
##############################
`
const ON_LEDGE = `
##############################
#............................#
#............................#
#............................#
#............................#
#....@.......................#
#....-----...................#
#............................#
#............................#
#........${mark}...................#
##############################
`
const FLOOR = 10 * CELL

const boaIn = (run: Run) => {
  const boa = run.rooms[run.at].foes.find(({ kind }) => kind === "hatboa")
  if (!boa) throw new Error("No hatboa here")
  return boa
}
const mood = (run: Run) => boaIn(run).mood
/** Long enough for it to have got used to the hero. */
const settled = (picture = ROOM) => {
  const run = runIn(picture)
  play(run, {}, 60)
  return run
}
/** The hero jumps as high as it can, and the box has heard it. */
const provoked = (picture = ROOM) => {
  const run = settled(picture)
  playUntil(run, () => mood(run) === "windup", { jump: true }, 60)
  return run
}

describe("the hatboa", () => {
  it("lives only where it can rear up without its lid being in the ceiling", () => {
    const run = provoked()
    const boa = boaIn(run)
    let highest = boa.y
    while (mood(run) === "windup") {
      highest = Math.min(highest, ...boxesOf(boa).map(({ top }) => top))
      play(run, {}, 1)
    }
    const { grid } = run.rooms[run.at]
    const fitsUnder = (ceiling: number) =>
      fitsAt("hatboa", grid, boa.x, CELL + ceiling)
    expect(fitsUnder(boa.y - highest - CELL)).toBe(false)
    expect(fitsUnder(boa.y - highest + CELL)).toBe(true)
  })

  it("springs out over the heads of all who keep their feet on the floor", () => {
    const run = settled()
    const moods = new Set<string>()
    for (let i = 0; i < 600; i += 1) {
      play(run, { right: i % 60 < 5, left: i % 60 > 54 }, 1)
      moods.add(mood(run))
    }
    expect(moods).toContain("strike")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("draws its head back from where it is going to spring, and then goes there", () => {
    const run = settled()
    const boa = boaIn(run)
    playUntil(run, () => mood(run) === "windup")
    /** How far its head is on the side of the hero, and how far over its boxes. */
    const head = () => {
      const { left, right, top } = boxesOf(boa).at(-2) ?? boxesOf(boa)[0]
      return {
        ahead: ((left + right) / 2 - boa.x) * boa.facing,
        over: boa.y - boa.height - top,
      }
    }
    let back = 0
    let highest = 0
    playUntil(run, () => {
      if (mood(run) !== "windup") return true
      back = Math.min(back, head().ahead)
      highest = Math.max(highest, head().over)
      return false
    })
    expect(back).toBeLessThan(-boa.width / 2)
    expect(highest).toBeGreaterThan(boa.height / 3)
    play(run, {}, 10)
    expect(head().ahead).toBeGreaterThan(boa.width)
  })

  it("hurts nobody before it springs", () => {
    const run = settled()
    playUntil(run, () => mood(run) === "windup")
    const parts = new Set<boolean>()
    playUntil(run, () => {
      const isOver = mood(run) !== "windup"
      for (const { hurts } of foes.hatboa.parts?.(boaIn(run)) ?? [])
        if (!isOver) parts.add(hurts)
      return isOver
    })
    expect([...parts]).toEqual([false])
  })

  it("springs at who jumps as it lets go", () => {
    const run = settled()
    playUntil(run, () => boaIn(run).moodSteps > WINDUP_STEPS - LAST_SIGN)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {
      jump: true,
    })
    expect(mood(run)).toBe("strike")
  })

  it("minds who stands on a ledge over it, and springs up there", () => {
    const run = runIn(ON_LEDGE)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(mood(run)).toBe("strike")
  })

  it("misses who leaves that ledge in time", () => {
    const run = runIn(ON_LEDGE)
    playUntil(run, () => mood(run) === "windup")
    playUntil(run, () => mood(run) === "rest", { left: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("doesn't mind who is over it, but behind stone", () => {
    const run = settled(ON_LEDGE.replace("-----", "#####"))
    play(run, {}, 300)
    expect(mood(run)).toBe("idle")
  })

  it("goes over the head of who is down again", () => {
    const run = settled()
    playUntil(run, () => mood(run) === "windup", { jump: true }, 60)
    playUntil(run, ({ hero }) => hero.isGrounded)
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("goes over the head of who stands right beside it", () => {
    const run = settled()
    const { x, width } = boaIn(run)
    run.hero.x = x - (width + run.hero.width) / 2 - 2
    playUntil(run, () => mood(run) === "windup", { jump: true }, 60)
    run.hero.safeSteps = 0
    playUntil(run, ({ hero }) => hero.isGrounded)
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is hurt by each blow at its boxes", () => {
    const run = settled()
    hurtFoe(run, boaIn(run), 5, 1)
    expect(boaIn(run).health).toBeLessThan(foes.hatboa.health)
    expect(run.events.map(({ type }) => type)).not.toContain("clang")
  })

  it("hangs down to the floor when it is worn out, where anybody can hit it", () => {
    const run = settled()
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, 10)
    const { x, width } = boaIn(run)
    const beside = boxesOf(boaIn(run)).filter(
      ({ left, right }) => left < x - width || right > x + width,
    )
    expect(Math.max(...beside.map(({ bottom }) => bottom))).toBe(FLOOR)
  })

  it("lies about after that, and all of it can be hit", () => {
    const run = provoked()
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, 10)
    const { health } = boaIn(run)
    expect(boxesOf(boaIn(run)).length).toBeGreaterThan(1)
    hurtFoe(run, boaIn(run), 5, 1)
    expect(boaIn(run).health).toBeLessThan(health - 5)
  })

  it("stays down for more than one blow, but not for good", () => {
    const run = provoked()
    playUntil(run, () => mood(run) === "rest")
    play(run, {}, 10)
    hurtFoe(run, boaIn(run), 1, 1)
    play(run, {}, 30)
    expect(mood(run)).toBe("rest")
    let since = 0
    playUntil(run, () => {
      since += 1
      const isDue = since % 30 === 0 && mood(run) === "rest"
      if (isDue) hurtFoe(run, boaIn(run), 0.01, 1)
      return mood(run) === "idle" && boaIn(run).solo === ""
    })
  })

  it("doesn't look who else is in the air", () => {
    const run = settled()
    const flier: FoeName = "dingle"
    const bell = createFoe(flier, 7, 6 * CELL, FLOOR - 3 * CELL)
    run.rooms[run.at].foes.push(bell)
    const hold = () => {
      Object.assign(bell, {
        x: 6.5 * CELL,
        y: FLOOR - 3.5 * CELL,
        vx: 0,
        vy: 0,
      })
      bell.stunSteps = 0
      bell.heldSteps = 2
      return bell.health < foes[flier].health
    }
    playUntil(run, () => mood(run) === "windup", { jump: true }, 60)
    playUntil(run, hold, { jump: true }, 120)
  })

  it("comes no nearer than a jump, and falls off no ledge", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..................#
#..@...............#
#######....${mark}.......#
######....-----....#
#..................#
####################
`)
    play(run, {}, 600)
    expect(boaIn(run).y).toBe(6 * CELL)
  })
})
