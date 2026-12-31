import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { EYES, openEyes } from "@/src/sim/foes/fortywink"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.....@....f...................#
################################
`
const FLOOR = 7 * CELL
const potatoOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => potatoOf(run).mood

/** One swing, which hits nothing, and the time until the next can begin. */
const swing = (run: Run) => {
  play(run, { attack: true }, 1)
  play(run, {}, 30)
}
/** Each of its swings takes as long as the last. */
const PLAIN = { stats: { ownAttack: null } }
const wake = (run: Run) => {
  for (let i = 0; i < EYES; i += 1) swing(run)
  expect(mood(run)).toBe("windup")
}

describe("the fortywink", () => {
  it("sleeps for ever if nobody makes a noise, and harms nobody", () => {
    const run = runIn(ROOM)
    const { health } = run.hero
    run.hero.x = potatoOf(run).x
    play(run, {}, 1200)
    expect(mood(run)).toBe("idle")
    expect(run.hero.health).toBe(health)
  })

  it("opens an eye with each swing near it", () => {
    const run = runIn(ROOM)
    swing(run)
    expect(openEyes(potatoOf(run))).toBe(1)
    swing(run)
    expect(openEyes(potatoOf(run))).toBe(2)
  })

  it("doesn't hear what is far away", () => {
    const run = runIn(ROOM)
    run.hero.x = 28 * CELL
    swing(run)
    expect(openEyes(potatoOf(run))).toBe(0)
  })

  it("falls asleep again when it is quiet", () => {
    const run = runIn(ROOM)
    swing(run)
    playUntil(run, () => openEyes(potatoOf(run)) === 0)
  })

  it("rolls at the hero once all its eyes are open", () => {
    const run = runIn(ROOM, PLAIN)
    wake(run)
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health, {}, 200)
  })

  it("comes back from the walls, and then sleeps again", () => {
    const run = runIn(ROOM, PLAIN)
    run.hero.safeSteps = 10_000
    wake(run)
    const ways = new Set<number>()
    playUntil(run, () => {
      if (mood(run) === "strike") ways.add(Math.sign(potatoOf(run).vx))
      return mood(run) === "rest"
    })
    expect(ways).toContain(1)
    expect(ways).toContain(-1)
    playUntil(run, () => mood(run) === "idle")
    expect(openEyes(potatoOf(run))).toBe(0)
  })

  it("runs over its friends as well", () => {
    const run = runIn(ROOM, PLAIN)
    run.hero.safeSteps = 10_000
    const friend = createFoe("candleback", 9, 3 * CELL, FLOOR)
    wake(run)
    run.rooms[run.at].foes.push(friend)
    playUntil(run, () => friend.health < foes.candleback.health)
  })

  it("rolls faster down a slope than up", () => {
    const speedOn = (slope: string) => {
      const run = runIn(
        String.raw`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............${slope}#
################################
`,
      )
      const potato = createFoe("fortywink", 1, 22 * CELL, 5 * CELL)
      run.rooms[run.at].foes = [potato]
      Object.assign(run.hero, { x: 3 * CELL, y: FLOOR, safeSteps: 10_000 })
      play(run, {}, 30)
      potato.mood = "windup"
      let fastest = 0
      playUntil(run, () => {
        if (potato.mood !== "strike") return potato.mood === "rest"
        fastest = Math.max(fastest, Math.abs(potato.vx))
        return potato.x < 10 * CELL
      })
      return fastest
    }
    expect(speedOn("//##############")).toBeGreaterThan(
      speedOn("................"),
    )
  })

  /** Hits it in its sleep, or as it lies there after a roll, and lets it get up. */
  const lostTo = (blow: number, isAsleep: boolean) => {
    const run = runIn(ROOM)
    const potato = potatoOf(run)
    run.hero.safeSteps = 1000
    if (!isAsleep) Object.assign(potato, { mood: "rest", attack: `${EYES}` })
    hurtFoe(run, potato, blow, 1)
    play(run, {}, 40)
    return { run, damage: foes.fortywink.health - potato.health }
  }

  it("takes three times as much in its sleep, and is wide awake then", () => {
    const { run, damage } = lostTo(10, true)
    expect(damage).toBe(3 * lostTo(10, false).damage)
    playUntil(run, () => mood(run) === "windup", {}, 40)
  })

  it("is hardly ever felled in its sleep, but wakes up with next to nothing", () => {
    const { run, damage } = lostTo(foes.fortywink.health / 2, true)
    expect(potatoOf(run).kind).toBe("fortywink")
    expect(damage).toBe(foes.fortywink.health - 1)
  })
})
