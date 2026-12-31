import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { kindOf } from "@/src/sim/stepFoes"
import type { CandleName } from "@/src/sim/candles"
import { CELL, cellAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { atBoss, newRun, play, playUntil } from "../play"
import { createCandles } from "@/src/sim/candles/candles"
import { addFoe, litRun } from "./lit"

const isHurt = ({ type }: { type: string }) => type === "heroHurt"
/** Somebody far away who does nothing, so that the room isn't won. */
const addWitness = (run: ReturnType<typeof litRun>) => {
  const foe = addFoe(run, "candleback", -850)
  foe.stunSteps = 1e6
  return foe
}

describe("the backtalker", () => {
  const swung = () => {
    const run = litRun("backtalker")
    addWitness(run)
    play(run, { attack: true }, 1)
    return run
  }

  it("gives a blow back to who still stands there", () => {
    const run = swung()
    const events = playUntil(run, () => run.hero.health < run.stats.health)
    expect(events.some(isHurt)).toBe(true)
    expect(run.step).toBeGreaterThan(STEPS_PER_SECOND)
  })

  it("does nothing to who has gone on", () => {
    const run = swung()
    play(run, { left: true }, 60)
    expect(play(run, {}, 200).some(isHurt)).toBe(false)
  })

  it("hits foes as well", () => {
    const run = swung()
    play(run, { left: true }, 40)
    const foe = addFoe(run, "candleback", 0)
    foe.x = run.candles.echoes[0].x + 80
    foe.stunSteps = 1e6
    const { health } = foe
    play(run, {}, 100)
    expect(foe.health).toBeLessThan(health)
  })
})

describe("the hungry room", () => {
  const hunted = () => {
    const run = newRun()
    run.candles = createCandles(["hungryRoom"], run.castle)
    for (const room of run.rooms) room.foes = []
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    return run
  }

  it("comes after the hero, and bites where it stands", () => {
    const run = hunted()
    const before = run.candles.guest?.room
    expect(before).not.toBe(run.at)
    playUntil(run, () => run.candles.guest?.room === run.at, {}, 5000)
    const events = playUntil(run, () => run.hero.health < run.stats.health)
    const warned = events.findIndex(
      (event) => event.type === "candle" && event.what === "opens",
    )
    expect(warned).toBeGreaterThanOrEqual(0)
    expect(warned).toBeLessThan(events.findIndex(isHurt))
  })

  it("has had enough after a few bites, and goes away to sleep", () => {
    const run = hunted()
    playUntil(run, () => run.candles.guest?.room === run.at, {}, 5000)
    run.hero.safeSteps = 1e6
    playUntil(run, () => run.candles.guest?.room !== run.at, {}, 5000)
    expect(run.candles.guest?.sleeps).toBeGreaterThan(0)
  })

  it("never sleeps in a room without a way out, or it would stay there", () => {
    const run = hunted()
    const [{ template }] = run.castle.rooms
    const walled = { template, column: 99, row: 99, exits: [], away: 99 }
    run.castle = { ...run.castle, rooms: [...run.castle.rooms, walled] }
    playUntil(run, () => run.candles.guest?.room === run.at, {}, 5000)
    run.hero.safeSteps = 1e6
    playUntil(run, () => run.candles.guest?.room !== run.at, {}, 5000)
    const { room } = run.candles.guest ?? {}
    expect(run.castle.rooms[room ?? -1].exits).not.toEqual([])
  })
})

describe("the full house", () => {
  const seeds = Array.from({ length: 30 }, (_, seed) => seed)
  const count = (lit: readonly CandleName[], of: (run: Run) => number) =>
    seeds.reduce((sum, seed) => sum + of(newRun({ seed, candles: lit })), 0)
  const foesIn = ({ rooms }: Run) =>
    rooms.reduce((sum, { foes }) => sum + foes.length, 0)
  const lordsIn = ({ rooms }: Run) =>
    rooms.reduce(
      (sum, { foes }) => sum + foes.filter(({ reign }) => reign).length,
      0,
    )

  it("has more foes in it, and more champions", () => {
    expect(count(["fullHouse"], foesIn)).toBeGreaterThan(count([], foesIn))
    expect(count(["fullHouse"], lordsIn)).toBeGreaterThan(count([], lordsIn))
  })

  it("lets two of a few foes attack at the same time", () => {
    const attacking = (...lit: CandleName[]) => {
      const run = litRun(...lit)
      const foes = [-200, 200].map((aside) => addFoe(run, "sloshpot", aside))
      let most = 0
      for (let i = 0; i < 900; i += 1) {
        run.hero.safeSteps = 100
        play(run, {}, 1)
        const busy = foes.filter(({ mood }) => mood === "windup").length
        most = Math.max(most, busy)
      }
      return most
    }
    expect(attacking()).toBe(1)
    expect(attacking("fullHouse")).toBe(2)
  })
})

describe("the lodger", () => {
  /** In the hall of the first of two lords, who is about to fall. */
  const visit = () => {
    const run = newRun({ candles: ["lodger", "lastWord"] })
    const { lodger, rooms } = run.castle
    if (lodger === null) throw new Error("Nobody lodges here")
    const [{ door }] = rooms[lodger].exits
    enterRoom(run, lodger, door)
    run.hero.safeSteps = 1e6
    return run
  }
  const fellLords = (run: Run) => {
    for (const foe of run.rooms[run.at].foes) {
      foe.safeSteps = 0
      foe.isWarded = false
      // Some have a shell, which is only open at times.
      let struckAt = -1
      const isGone = () => {
        if (run.freeze === 0 && run.step !== struckAt) {
          struckAt = run.step
          hurtFoe(run, foe, 1e5, 1)
        }
        return !run.rooms[run.at].foes.includes(foe)
      }
      playUntil(run, isGone, {}, 6000)
    }
  }

  it("keeps its hall shut until it falls, and then lets one go on", () => {
    const run = visit()
    const isOpen = () =>
      run.rooms[run.at].doors.every(
        ({ box }) =>
          cellAt(
            run.rooms[run.at].grid,
            Math.floor(box.left / CELL),
            Math.floor(box.bottom / CELL) - 1,
          ) === "empty",
      )
    expect(isOpen()).toBe(false)
    fellLords(run)
    expect(run.ending).toBe(null)
    expect(isOpen()).toBe(true)
    expect(run.rooms[run.at].props.some(({ kind }) => kind === "hoard")).toBe(
      true,
    )
  })

  it("isn’t as strong as the lord of the castle", () => {
    const run = visit()
    for (const { kind, health } of run.rooms[run.at].foes) {
      expect(health).toBeLessThan(kindOf(kind).health)
    }
  })
})

describe("the last word", () => {
  const boss = (...lit: Parameters<typeof litRun>) => {
    const run = atBoss("bellChamber")
    run.candles = createCandles(lit, run.castle)
    const [lord] = run.rooms[run.at].foes
    run.hero.safeSteps = 1e6
    playUntil(run, () => lord.mood === "windup")
    lord.safeSteps = 0
    hurtFoe(run, lord, 1e5, 1)
    return { run, lord }
  }

  it("lets the lord get up once more, and fall for good the second time", () => {
    expect(boss().run.ending).toBe("won")
    const { run, lord } = boss("lastWord")
    expect(run.ending).toBe(null)
    expect(lord.health).toBeGreaterThan(0)
    expect(lord.health).toBeLessThan(kindOf("tollcrab").health / 2)
    playUntil(run, () => lord.safeSteps === 0 && lord.mood === "windup")
    hurtFoe(run, lord, 1e5, 1)
    expect(run.ending).toBe("won")
  })

  it("drops candles near the hero, each seen before it falls", () => {
    const { run } = boss("lastWord")
    const candleOf = () => run.shots.find(({ look }) => look === "candle")
    playUntil(run, () => candleOf() !== undefined)
    expect(candleOf()?.waits).toBeGreaterThan(STEPS_PER_SECOND / 2)
  })
})
