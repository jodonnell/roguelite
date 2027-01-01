import { describe, expect, it } from "vitest"
import { createCandles } from "@/src/sim/candles/candles"
import type { CandleName } from "@/src/sim/candles"
import { hurtFoe } from "@/src/sim/hurt"
import { rooms, type RoomName } from "@/src/sim/rooms"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss, play, playUntil } from "../play"

const LONG = 3000
const bowlIn = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "tureen")
const lordsIn = (run: Run) =>
  run.rooms[run.at].foes.filter(({ kind }) => kindOf(kind).isBoss)

/** In a hall with a lord who has lost a lot by now, and does no harm. */
const inHall = (hall: RoomName, ...lit: CandleName[]) => {
  const run = atBoss(hall)
  run.candles = createCandles(lit, run.castle)
  run.hero.safeSteps = 1e6
  play(run, {}, 5)
  // One of them has locks, and a blow at one of these does nothing to the next.
  for (let i = 0; i < 3; i += 1) {
    for (const lord of lordsIn(run)) {
      if (lord.health > kindOf(lord.kind).health * 0.7) lord.health *= 0.5
    }
    play(run, {}, 1)
  }
  return run
}
const fell = (run: Run, foe: Foe) => {
  foe.safeSteps = 0
  hurtFoe(run, foe, 1, 1)
}

const HALLS = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "boss",
)

describe("the second helping", () => {
  it.each(HALLS)("brings soup to the lord of %s, who feels better", (hall) => {
    const run = inHall(hall, "secondHelping")
    playUntil(run, () => !!bowlIn(run), {}, LONG)
    // Some of them hurt themselves meanwhile.
    const healthOf = () =>
      lordsIn(run).reduce((sum, { health }) => sum + health, 0)
    let had = healthOf()
    const isServed = () => {
      const { events } = run
      if (events.some((one) => one.type === "candle" && one.what === "served"))
        return true
      had = healthOf()
      return false
    }
    playUntil(run, isServed, {}, LONG)
    expect(healthOf()).toBeGreaterThan(had)
    playUntil(run, () => !bowlIn(run), {}, LONG)
  })

  it("leaves a cake for whoever breaks the bowl, and none for the lord", () => {
    const run = inHall("bellChamber", "secondHelping")
    playUntil(run, () => !!bowlIn(run), {}, LONG)
    const [lord] = lordsIn(run)
    const { health } = lord
    const { color } = run.rooms[run.at]
    const bowl = bowlIn(run)
    if (!bowl) throw new Error()
    // The weakest blow there is.
    bowl.x = run.hero.x + 60
    bowl.y = run.hero.y
    playUntil(run, () => !bowlIn(run), { attack: true }, 60)
    expect(run.rooms[run.at].loot.some(({ look }) => look === "cake")).toBe(
      true,
    )
    expect(lord.health).toBeLessThanOrEqual(health)
    // The hall is still the lord's.
    expect(run.rooms[run.at].color).toBe(color)
  })

  it("isn't brought to a lord who is quite well, or by nobody's candle", () => {
    const well = atBoss("bellChamber")
    well.candles = createCandles(["secondHelping"], well.castle)
    well.hero.safeSteps = 1e6
    play(well, {}, LONG / 2)
    expect(bowlIn(well)).toBeUndefined()
    const plain = inHall("bellChamber")
    play(plain, {}, LONG / 2)
    expect(bowlIn(plain)).toBeUndefined()
  })

  it("comes to an end, so that no fight goes on for ever", () => {
    const run = inHall("bellChamber", "secondHelping")
    let bowls = 0
    let had: Foe | undefined
    for (let i = 0; i < 9000; i += 1) {
      play(run, {}, 1)
      const [lord] = lordsIn(run)
      lord.health = Math.min(lord.health, kindOf(lord.kind).health * 0.5)
      const bowl = bowlIn(run)
      if (bowl && bowl !== had) bowls += 1
      had = bowl
    }
    expect(bowls).toBeGreaterThan(1)
    expect(bowls).toBeLessThan(6)
  })

  it("goes when the lord has fallen, and the hall is won", () => {
    const run = inHall("bellChamber", "secondHelping")
    run.last = run.part + 1
    playUntil(run, () => !!bowlIn(run), {}, LONG)
    for (const lord of lordsIn(run)) {
      lord.health = 0.1
      playUntil(run, () => lord.mood === "windup")
      fell(run, lord)
    }
    play(run, {}, 60)
    expect(run.rooms[run.at].foes).toEqual([])
    expect(run.rooms[run.at].color).toBe(1)
  })
})
