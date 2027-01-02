import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { feltIn } from "@/src/sim/gear/felt"
import { usualDamage } from "@/src/sim/stats"
import { newRun } from "@/test/sim/play"

const stats = () => ({ ...newRun({ seed: 1 }).stats })

describe("what a piece changes in a fight", () => {
  it("is nothing if nothing is different", () => {
    expect(feltIn(stats(), stats(), 0)).toEqual([])
  })

  it("is a foe that falls to fewer blows", () => {
    const before = stats()
    const after = { ...before, damage: before.damage * 2 }
    const [felt] = feltIn(before, after, 0)
    expect(felt).toMatchObject({ what: "blows" })
    expect(felt.now).toBeLessThan(felt.was)
    const { health } = foes[felt.foe]
    expect(felt.now * usualDamage(after)).toBeGreaterThanOrEqual(health)
    expect((felt.now - 1) * usualDamage(after)).toBeLessThan(health)
  })

  it.each(["burns", "quoits", "afterDash"] as const)(
    "counts no blows where %s takes some of its own",
    (stat) => {
      const before = stats()
      const after = { ...before, damage: before.damage / 2, [stat]: 1 }
      expect(feltIn(before, after, 0)).toEqual([])
      expect(feltIn(after, before, 0)).toEqual([])
    },
  )

  it("is a foe that has to hit more often", () => {
    const before = stats()
    const after = { ...before, health: before.health * 2 }
    const [felt] = feltIn(before, after, 0)
    expect(felt).toMatchObject({ what: "hits" })
    expect(felt.now).toBeGreaterThan(felt.was)
  })

  it("tells what gets worse as well", () => {
    const before = stats()
    const after = { ...before, health: before.health / 2 }
    const [felt] = feltIn(before, after, 0)
    expect(felt.now).toBeLessThan(felt.was)
  })

  it("is a foe that falls to dashes, where none did before", () => {
    const before = { ...stats(), dashDamage: 0 }
    const [felt] = feltIn(before, { ...before, dashDamage: 1 }, 0)
    expect(felt).toMatchObject({ what: "dashes", was: Infinity })
    expect(felt.now).toBeLessThan(Infinity)
  })

  it("is a foe that falls to fewer blows from behind, or plunges", () => {
    const before = stats()
    const [behind] = feltIn(before, { ...before, backstab: 1 }, 0)
    expect(behind.what).toBe("fromBehind")
    expect(behind.now).toBeLessThan(behind.was)
    const [down] = feltIn(before, { ...before, plunge: before.plunge * 3 }, 0)
    expect(down.what).toBe("plunges")
    expect(down.now).toBeLessThan(down.was)
  })

  it("is about foes that are tougher further in", () => {
    const before = stats()
    const after = { ...before, damage: before.damage * 2 }
    const [near] = feltIn(before, after, 0)
    const [far] = feltIn(before, after, 3)
    expect(far.was).toBeGreaterThan(near.was)
  })
})
