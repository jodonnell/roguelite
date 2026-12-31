import { describe, expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const HEALTH = 10_000
const sturdy = (run: Run) => {
  const foes = [...foesOf(run)]
  for (const foe of foes) foe.health = HEALTH
  return foes
}
const strike = (run: Run, foe = foesOf(run)[0], kind: BlowKind = "knack") => {
  const { health } = foe
  hurtFoe(run, foe, 10, 1, { kind, isLight: true })
  return health - foe.health
}

describe("pardon the interruption", () => {
  const interrupt = (level: number, mood: "windup" | "rest" = "windup") => {
    const run = wearing("interruption", { level, floor: "#.@.c..c.......#" })
    const foes = sturdy(run)
    launch(run, {
      look: "ball",
      damage: 5,
      gravity: 0,
      size: 40,
      x: foes[0].x + 60,
      y: foes[0].y,
      vx: 0,
      vy: 0,
    })
    foes[0].mood = mood
    const lost = strike(run)
    return { run, foes, lost }
  }

  it("dazes a foe that winds up, and no other", () => {
    expect(interrupt(1).foes[0].dazedSteps).toBeGreaterThan(0)
    expect(interrupt(1, "rest").foes[0].dazedSteps).toBe(0)
  })

  it("startles its neighbours, and at last hits harder and clears the air", () => {
    expect(interrupt(1).foes[1].dazedSteps).toBe(0)
    expect(interrupt(2).foes[1].dazedSteps).toBeGreaterThan(0)
    expect(interrupt(3).lost).toBeGreaterThan(interrupt(2).lost)
    const thrown = (level: number) =>
      interrupt(level).run.shots.filter(({ isFriendly }) => !isFriendly)
    expect(thrown(2)).toHaveLength(1)
    expect(thrown(3)).toHaveLength(0)
  })
})

describe("overripe", () => {
  const fell = (level: number, kind: BlowKind) => {
    const run = wearing("overripe", { level, floor: "#.@.c.c.....c..#" })
    const foes = sturdy(run)
    strike(run, foes[0], kind)
    foes[0].health = 1
    strike(run, foes[0], "swing")
    const events = play(run, {}, 30)
    return { run, foes, events: doneBy(events, "overripe") }
  }

  it("bursts a foe that the knack has touched", () => {
    expect(fell(1, "knack").events).toContain("bursts")
    expect(fell(1, "knack").foes[1].health).toBeLessThan(HEALTH)
    expect(fell(1, "swing").events).not.toContain("bursts")
  })

  it("makes others ripe, and at last throws seeds", () => {
    const next = (level: number) => {
      const { run, foes } = fell(level, "knack")
      foes[1].health = 1
      strike(run, foes[1], "swing")
      return doneBy(play(run, {}, 30), "overripe")
    }
    expect(next(1)).not.toContain("bursts")
    expect(next(2)).toContain("bursts")
    expect(fell(2, "knack").run.shots).toHaveLength(0)
    expect(fell(3, "knack").run.shots.length).toBeGreaterThan(0)
  })
})

describe("the juggler's rule", () => {
  const FLOOR = "#.@.c..........#"
  const juggle = (level: number, kinds: readonly BlowKind[]) => {
    const run = wearing("juggler", { level, floor: FLOOR })
    const [foe] = sturdy(run)
    return { run, lost: kinds.map((kind) => strike(run, foe, kind)) }
  }

  it("makes each blow harder that comes after another way to hit", () => {
    const [first, same, , other] = juggle(1, [
      "swing",
      "swing",
      "plunge",
      "swing",
    ]).lost
    expect(same).toBeGreaterThan(first)
    expect(other).toBeGreaterThan(same)
    const again = juggle(1, ["swing", "swing", "swing"]).lost
    expect(again[2]).toBe(again[1])
  })

  it("lets the balls fall after a while", () => {
    const { run } = juggle(1, ["swing", "plunge"])
    play(run, {}, 400)
    expect(strike(run, foesOf(run)[0], "swing")).toBe(10)
  })

  it("throws them all, once four are up", () => {
    const all = ["swing", "plunge", "knack", "shot"] as const
    expect(juggle(2, all).run.shots).toHaveLength(0)
    expect(juggle(3, all).run.shots).toHaveLength(4)
  })
})

describe("the helping hand", () => {
  const call = (level: number, kind: BlowKind = "knack") => {
    const run = wearing("helpingHand", { level, floor: "#.@.c......c...#" })
    const foes = sturdy(run)
    let blows = 0
    while (doneBy(run.events, "helpingHand").length === 0 && blows < 60) {
      strike(run, foes[0], kind)
      blows += 1
    }
    return { run, foes, blows }
  }

  it("sweeps through all foes, once the knack has done enough", () => {
    const { run, foes, blows } = call(1)
    expect(blows).toBeLessThan(60)
    play(run, {}, 90)
    expect(foes[1].health).toBeLessThan(HEALTH)
    expect(call(1, "swing").blows).toBe(60)
  })

  it("comes sooner at each level, and at last twice", () => {
    expect(call(2).blows).toBeLessThan(call(1).blows)
    expect(call(3).blows).toBeLessThan(call(2).blows)
    const sweeps = (level: number) =>
      doneBy(play(call(level).run, {}, 220), "helpingHand").length
    expect(sweeps(3)).toBeGreaterThan(sweeps(2))
  })
})
