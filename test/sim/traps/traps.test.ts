import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { trapKind } from "@/src/sim/stepTraps"
import { type TrapName, traps } from "@/src/sim/traps"
import { boxOfPlan, type Trap } from "@/src/sim/traps/trap"
import { play } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const kinds = Object.keys(traps) as TrapName[]
/** Long enough to be seen, and to do something about it. */
const LEAST_WARNING = 14
/** What a rhythm takes at most, twice. */
const LONG = 1600
const FRAILEST = Math.min(
  ...Object.values(heroes).map(({ stats }) => stats.health),
)

/** Plays with a hero that nothing can hurt, here and there in the trap. */
const watch = (kind: TrapName, look: (trap: Trap, run: Run) => void) => {
  const box = boxOfPlan(PLANS[kind])
  for (const part of [0.1, 0.5, 0.85]) {
    const { run } = hallWith(PLANS[kind])
    for (let i = 0; i < LONG; i += 1) {
      run.hero.safeSteps = 99
      putHero(run, box.left + part * (box.right - box.left))
      play(run, i % 90 === 40 ? { attack: true } : {}, 1)
      look(trapIn(run), run)
    }
  }
}

describe.each(kinds)("the trap %s", (kind) => {
  it("strikes sooner or later, and never without a wind-up", () => {
    const moods: string[] = []
    let warned = 0
    let least = Infinity
    watch(kind, ({ mood }) => {
      if (mood === "windup") warned += 1
      if (mood === "strike" && moods.at(-1) !== "strike") {
        least = Math.min(least, warned)
      }
      if (mood !== "windup") warned = 0
      if (moods.at(-1) !== mood) moods.push(mood)
    })
    expect(moods).toContain("strike")
    expect(least).toBeGreaterThanOrEqual(LEAST_WARNING)
  })

  it("never hurts outside of the place that it has for itself", () => {
    watch(kind, (trap) => {
      if (trap.mood !== "strike") return
      for (const harm of trapKind(kind).harms(trap)) {
        if (harm.spares === "hero") continue
        expect(harm.left).toBeGreaterThanOrEqual(trap.box.left - 1)
        expect(harm.right).toBeLessThanOrEqual(trap.box.right + 1)
        expect(harm.top).toBeGreaterThanOrEqual(trap.box.top - 1)
        expect(harm.bottom).toBeLessThanOrEqual(trap.box.bottom + 1)
      }
    })
  })

  it("leaves a hero beside it alone", () => {
    const { run, trap } = hallWith(PLANS[kind])
    const x = trap.box.left - run.hero.width / 2 - 1
    putHero(run, x)
    const box: Box = boxOf(run.hero)
    expect(overlaps(box, trap.box)).toBe(false)
    for (let i = 0; i < LONG; i += 1) {
      putHero(run, x)
      play(run, {}, 1)
    }
    expect(isHurt(run)).toBe(false)
  })

  it("takes no more than a quarter of the frailest hero's health", () => {
    expect(trapKind(kind).damage).toBeLessThanOrEqual(FRAILEST / 4)
  })

  it("hurts foes too, and more than the hero", () => {
    const { damage, foeDamage } = trapKind(kind)
    expect(foeDamage).toBeGreaterThan(damage)
    const { run, trap } = hallWith(PLANS[kind])
    const { left, right } = trap.box
    const places = Array.from({ length: 9 }, (_, i) => (i + 0.5) / 9)
    const crowd = places.map((part) => {
      const foe = putFoe(run, left + part * (right - left), trap.box.bottom)
      foe.health = 9999
      return foe
    })
    for (let i = 0; i < LONG; i += 1) {
      run.hero.safeSteps = 99
      putHero(run, (left + right) / 2)
      for (const foe of crowd) foe.stunSteps = 99
      play(run, {}, 1)
    }
    expect(crowd.some(({ health }) => health < 9999)).toBe(true)
  })
})
