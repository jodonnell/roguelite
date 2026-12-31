import { describe, expect, it } from "vitest"
import { type CandleName, candleNames } from "@/src/sim/candles"
import { createCandles } from "@/src/sim/candles/candles"
import { keysOf } from "@/src/sim/candles/keys"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { atBoss, newRun, play } from "../play"

/*
 * The newest candles, each with each other one: no two of them may leave the family
 * before a door that never opens, or in a fight that never ends.
 */

const NEW = ["shortWick", "secondHelping", "turnkey"] as const
const pairs = NEW.flatMap((one) =>
  candleNames
    .filter((other) => other !== one)
    .map((other) => [one, other] as [CandleName, CandleName]),
)
const MOST_STEPS = 9000

/** Plays until all foes of a room have fallen, by a blow now and then. */
const clear = (run: Run) => {
  const { at } = run
  for (let i = 0; i < MOST_STEPS; i += 1) {
    const { foes, siege } = run.rooms[at]
    if (run.ending || (foes.length === 0 && siege?.state !== "shut")) return
    run.hero.health = run.stats.health
    play(run, {}, 1)
    if (i % 12 !== 0 || run.freeze > 0) continue
    // From both sides in turn, as some have a shield.
    const way = i % 24 === 0 ? 1 : -1
    for (const foe of run.rooms[at].foes) {
      // Those who are far away rest, and would stay safe for ever.
      foe.safeSteps = 0
      hurtFoe(run, foe, 40, way)
    }
  }
  throw new Error("It never ended")
}

describe("the newest candles", () => {
  it.each(pairs)("%s and %s let one win a boss", (...lit) => {
    const run = atBoss("bellChamber")
    run.candles = createCandles(lit, run.castle)
    clear(run)
    expect(run.ending).toBe("won")
  })

  it.each(pairs.filter(([one]) => one === "turnkey"))(
    "%s and %s let one get at both keys",
    (...lit) => {
      const run = newRun({ seed: 5, candles: lit })
      play(run, {}, 1)
      for (const { room } of keysOf(run)) {
        enterRoom(run, room, run.castle.rooms[room].exits[0].door)
        clear(run)
        play(run, {}, 90)
      }
      expect(keysOf(run)).toHaveLength(2)
      expect(keysOf(run).every(({ isFound }) => isFound)).toBe(true)
    },
  )
})
