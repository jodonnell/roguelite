import { describe, expect, it } from "vitest"
import { WHOLE } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"
import { statsOf } from "@/test/sim/grown"
import { heroes } from "@/src/sim/heroes"
import { lossOf, putFoe } from "@/test/sim/finds/field"
import { play, playUntil } from "@/test/sim/play"
import { inField, someOf } from "./dress"

const SOME = 2
const inWind = (count: number) => inField("kiteWeather", count)

/** One swing at a foe, from the ground or out of a little hop. */
const swingAt = (run: Run, isInAir: boolean) => {
  const foe = putFoe(run, 90)
  if (isInAir) play(run, { jump: true }, 2)
  play(run, { attack: true }, 1)
  const events = playUntil(run, () => lossOf(foe) > 0)
  expect(run.hero.isGrounded).toBe(!isInAir)
  return { loss: lossOf(foe), events }
}

describe("Kite Weather", () => {
  it("strikes harder in the air, and only there", () => {
    const [plain, some] = [inWind(1), inWind(SOME)]
    expect(swingAt(some, true).loss).toBeGreaterThan(swingAt(plain, true).loss)
    expect(swingAt(inWind(SOME), false).loss).toBeCloseTo(
      swingAt(inWind(1), false).loss,
    )
  })

  it("glides while jump is held, whoever wears it", () => {
    for (const hero of Object.keys(heroes) as (keyof typeof heroes)[]) {
      const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
      const fallOf = (count: number) => {
        const worn = someOf("kiteWeather", count)
        const { floatSpeed, fallSpeed } = statsOf(ringer, {}, { worn })
        return floatSpeed ?? fallSpeed
      }
      expect(fallOf(SOME)).toBeLessThanOrEqual(fallOf(1))
      expect(fallOf(SOME)).toBeLessThan(heroes[hero].stats.fallSpeed / 2)
    }
  })

  it("lets who has hit in the air jump again, if all is worn", () => {
    const rises = (count: number) => {
      const run = inWind(count)
      const { events } = swingAt(run, true)
      playUntil(run, ({ freeze }) => freeze === 0)
      play(run, {}, 1)
      expect(run.hero.isGrounded).toBe(false)
      const again = play(run, { jump: true }, 2)
      const has = (type: string) => again.some((one) => one.type === type)
      return { hasRisen: has("airJump"), events }
    }
    expect(rises(SOME).hasRisen).toBe(false)
    expect(rises(WHOLE).hasRisen).toBe(true)
    expect(
      rises(WHOLE).events.filter(
        (one) => one.type === "power" && one.what === "lift",
      ),
    ).toHaveLength(1)
  })

  it("gives nothing for a blow into the air, or from the ground", () => {
    const run = inWind(WHOLE)
    play(run, { jump: true }, 2)
    play(run, { attack: true }, 1)
    play(run, {}, 5)
    expect(run.hero.airJumps).toBe(run.stats.airJumps)
    const other = inWind(WHOLE)
    swingAt(other, false)
    expect(other.hero.airJumps).toBe(other.stats.airJumps)
  })
})
