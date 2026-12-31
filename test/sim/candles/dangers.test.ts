import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss, newRun, play, playUntil } from "../play"
import { createCandles } from "@/src/sim/candles/candles"
import { windAt } from "@/src/sim/candles/draught"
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

describe("the hot foot", () => {
  it("burns who stands still, with a warning", () => {
    const run = litRun("hotFoot")
    addWitness(run)
    const events = playUntil(run, () => run.hero.health < run.stats.health)
    const warned = events.findIndex(({ type }) => type === "candle")
    expect(warned).toBeGreaterThanOrEqual(0)
    expect(warned).toBeLessThan(events.findIndex(isHurt))
  })

  it("leaves alone who goes on, and who has nobody to fight", () => {
    const run = litRun("hotFoot")
    addWitness(run)
    for (let i = 0; i < 12; i += 1) {
      const isRight = i % 2 === 0
      expect(
        play(run, { right: isRight, left: !isRight }, 40).some(isHurt),
      ).toBe(false)
    }
    run.rooms[run.at].foes = []
    expect(play(run, {}, 600).some(isHurt)).toBe(false)
  })
})

describe("the draught", () => {
  it("is felt before it blows, and turns round", () => {
    const parts = Array.from({ length: 2000 }, (_, step) => windAt(step))
    const blows = parts.findIndex(({ force }) => force > 0)
    expect(parts[blows - 1].isComing).toBe(true)
    const ways = new Set(
      parts.filter(({ force }) => force > 0).map(({ way }) => way),
    )
    expect(ways).toEqual(new Set([1, -1]))
  })

  it("carries a hero who jumps, and none who stands", () => {
    const run = litRun("draught")
    const { x } = run.hero
    playUntil(run, () => windAt(run.step).force >= 1)
    play(run, {}, 20)
    expect(run.hero.x).toBe(x)
    const { way } = windAt(run.step)
    play(run, { jump: true }, 30)
    expect((run.hero.x - x) * way).toBeGreaterThan(20)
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
