import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { SHADOW_REACH } from "@/src/sim/finds/leftBehindShadow"
import { BITE_COST } from "@/src/sim/finds/purseWithTeeth"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

/** Swings so many times at what is there, each to its end. */
const swing = (run: Run, times: number) => {
  for (let i = 0; i < times; i += 1) {
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
  }
}
const lossTo = (finds: readonly FindName[], act: (run: Run) => void) => {
  // With blows that are all the same.
  const run = fieldWith(finds, { ownAttack: null })
  const foe = putFoe(run, 100)
  act(run)
  return { run, foe, loss: lossOf(foe) }
}

describe("the left-behind shadow", () => {
  it("strikes a while later, where a dash began", () => {
    const run = fieldWith(["leftBehindShadow"])
    const foe = putFoe(run, -SHADOW_REACH / 2)
    const far = putFoe(run, -SHADOW_REACH * 3)
    play(run, { right: true, dash: true }, 1)
    play(run, { right: true }, 10)
    expect(lossOf(foe)).toBe(0)
    playUntil(run, () => lossOf(foe) > 0, { right: true }, 60)
    const once = lossOf(foe)
    playUntil(run, ({ finds }) => finds.things.length === 0)
    expect(lossOf(foe)).toBe(once)
    expect(lossOf(far)).toBe(0)
  })
})

describe("thunder in a sock", () => {
  it("strikes those near when a plunge comes down", () => {
    const run = fieldWith(["sockThunder"])
    const foe = putFoe(run, 300)
    plungeDown(run)
    play(run, {}, 5)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("strikes three at the most", () => {
    const run = fieldWith(["sockThunder"])
    const foes = [150, 220, 290, 360, 430].map((away) => putFoe(run, away))
    plungeDown(run)
    play(run, {}, 5)
    expect(foes.filter((foe) => lossOf(foe) > 0)).toHaveLength(3)
  })

  it("strikes twice as hard in the steam of the kettle", () => {
    const strikeIn = (finds: readonly FindName[]) => {
      const run = fieldWith(finds, { dashes: 1 })
      const foe = putFoe(run, 0)
      play(run, { right: true, dash: true }, 1)
      play(run, { right: true }, 20)
      const events = plungeDown(run)
      return events.flatMap((event) =>
        event.type === "foeHit" && event.foe === foe.id ? [event.damage] : [],
      )
    }
    const [dry] = strikeIn(["sockThunder"])
    const [wet] = strikeIn(["sockThunder", "quarrelsomeKettle"])
    expect(wet).toBeCloseTo(2 * dry)
  })
})

describe("the duchess's cushion", () => {
  it("bursts harder with each bounce, until the hero lands", () => {
    const run = fieldWith(["duchessCushion"])
    const beside = putFoe(run, 110)
    const losses = [0, 1, 2].map(() => {
      const before = beside.health
      putFoe(run, 0)
      plungeDown(run)
      play(run, {}, 8)
      return before - beside.health
    })
    expect(losses[0]).toBeGreaterThan(0)
    expect(losses[1]).toBeGreaterThan(losses[0])
    expect(losses[2]).toBeGreaterThan(losses[1])
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, {}, 2)
    const before = beside.health
    putFoe(run, 0)
    plungeDown(run)
    play(run, {}, 8)
    expect(before - beside.health).toBeCloseTo(losses[0])
  })
})

describe("the three-legged metronome", () => {
  it("makes every third hit count for more", () => {
    const plain = lossTo([], (run) => swing(run, 3)).loss
    const { loss } = lossTo(["threeLeggedMetronome"], (run) => swing(run, 2))
    expect(loss).toBeCloseTo((plain * 2) / 3)
    const third = lossTo(["threeLeggedMetronome"], (run) => swing(run, 3))
    expect(third.loss).toBeGreaterThan(plain * 1.25)
  })

  it("strikes somebody else if the third hit has felled its foe", () => {
    const run = fieldWith(["threeLeggedMetronome"])
    const foe = putFoe(run, 100)
    const other = putFoe(run, 300)
    swing(run, 2)
    foe.health = 1
    swing(run, 1)
    expect(lossOf(other)).toBeGreaterThan(0)
  })
})

describe("the echo in a jam jar", () => {
  it("hits again a moment later, not as hard, and only once", () => {
    const plain = lossTo([], (run) => {
      swing(run, 1)
      play(run, {}, 100)
    }).loss
    const echoed = lossTo(["jamJarEcho"], (run) => {
      swing(run, 1)
      play(run, {}, 100)
    })
    expect(echoed.loss).toBeGreaterThan(plain)
    expect(echoed.loss).toBeLessThan(plain * 2)
    expect(echoed.run.finds.things).toHaveLength(0)
  })

  it("is counted by the metronome", () => {
    const countOf = (finds: readonly FindName[]) =>
      lossTo(finds, (run) => {
        swing(run, 2)
        play(run, {}, 60)
      }).loss
    const echo = countOf(["jamJarEcho"])
    expect(countOf(["jamJarEcho", "threeLeggedMetronome"])).toBeGreaterThan(
      echo,
    )
  })
})

describe("the purse with teeth", () => {
  it("bites whoever is hit, for gold", () => {
    const plain = lossTo([], (run) => swing(run, 1)).loss
    const { run, loss } = lossTo(["purseWithTeeth"], (now) => {
      now.gold = 10 * BITE_COST
      swing(now, 1)
    })
    expect(loss).toBeGreaterThan(plain)
    expect(run.gold).toBe(9 * BITE_COST)
  })

  it("does nothing for nothing, and never takes more than there is", () => {
    const plain = lossTo([], (run) => swing(run, 1)).loss
    const { run, loss } = lossTo(["purseWithTeeth"], (now) => {
      now.gold = BITE_COST - 1
      swing(now, 1)
    })
    expect(loss).toBe(plain)
    expect(run.gold).toBe(BITE_COST - 1)
  })
})

describe("a comet on a leash", () => {
  it("goes round the hero and hurts whom it meets, again and again", () => {
    const run = fieldWith(["cometOnALeash"])
    const foe = putFoe(run, 130)
    const far = putFoe(run, 500)
    playUntil(run, () => lossOf(foe) > 0)
    const once = lossOf(foe)
    playUntil(run, () => lossOf(foe) > once)
    expect(lossOf(far)).toBe(0)
    expect(run.finds.things).toHaveLength(1)
  })
})
