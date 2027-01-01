import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import { type FoeKind, setMood } from "@/src/sim/foes/foe"
import { BEARS_CLANGS } from "@/src/sim/foes/giveWay"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { stepRun } from "@/src/sim/run"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "../play"

/*
 * No common foe can hold off for long whoever only stays near it and strikes: a guard
 * gives way after a few blows. Who knows how to get past it is done far sooner.
 */

const LONGEST = 10 * STEPS_PER_SECOND

const common = (Object.entries(foes) as [FoeName, FoeKind][]).filter(
  ([kind, { isBoss }]) => !isBoss && !isHunter({ kind }),
)
const guarded = common.filter(([, { guards }]) => guards)
const hall = (wide: number) =>
  [
    "#".repeat(wide),
    ...Array.from({ length: 8 }, () => `#${".".repeat(wide - 2)}#`),
    `#..@${".".repeat(wide - 5)}#`,
    "#".repeat(wide),
  ].join("\n")

const meet = (kind: FoeName, hero: HeroName = "bellguard", wide = 30) => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = runIn(hall(wide), { ringer, stats: heroes[hero].stats })
  run.hunter = null
  const up = (foes[kind] as FoeKind).flies ? CELL : 0
  const foe = createFoe(kind, 50, run.hero.x + 3 * CELL, run.hero.y - up)
  run.rooms[run.at].foes = [foe]
  return { run, foe }
}

/** A guard that meets no more of the blows than this isn't what holds anybody off. */
const FEW = 1 / 3

/** For how long it stands against who only goes as near as that weapon is for, and strikes. */
const holdsOff = ({ run, foe }: ReturnType<typeof meet>) => {
  // Only the blade of a rapier is next to nothing: it is for a little further off.
  const near = run.ringer.hero === "grandmother" ? run.stats.reach * 0.6 : 40
  let steps = 0
  let swings = 0
  let clangs = 0
  while (steps < 3 * LONGEST && run.rooms[run.at].foes.includes(foe)) {
    run.hero.health = run.stats.health
    run.hero.safeSteps = 9
    const far = foe.x - run.hero.x
    const attack = steps % 8 === 0
    // It turns to it in between, wherever that has got to.
    const at = steps % 24 < 2 ? 0 : near
    stepRun(run, { ...NO_INPUT, left: far < -at, right: far > at, attack })
    steps += 1
    swings += run.events.filter(({ type }) => type === "swing").length
    clangs += run.events.filter(({ type }) => type === "clang").length
  }
  return { steps, guarded: clangs / Math.max(1, swings) }
}

describe.each(guarded)("the %s, which has a guard", (kind) => {
  it("doesn't hold off a hero who only strikes", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      // There is no room to do its own thing in the small one.
      for (const wide of [30, 9]) {
        const { steps, guarded } = holdsOff(meet(kind, hero, wide))
        // The edge of her blade is weak against everybody, guard or not.
        if (hero === "grandmother" && guarded < FEW) continue
        expect(steps, `${hero} ${wide}`).toBeLessThan(LONGEST)
      }
    }
  })

  it("stands open and stunned once its guard gives way, and then has it back", () => {
    const { run, foe } = meet(kind)
    foe.health = 1e5
    run.hero.safeSteps = 1e5
    /** A blow from where its guard is, so long after the last that it is a new one. */
    const strike = () => {
      if (foe.dazedSteps === 0) setMood(foe, "idle")
      const { health } = foe
      hurtFoe(run, foe, 5, foe.facing > 0 ? -1 : 1, { kind: "swing" })
      const isBroken = run.events.some(({ type }) => type === "guardBroke")
      for (let i = 0; i < 12; i += 1) stepRun(run, NO_INPUT)
      return { isHurt: foe.health < health, isBroken }
    }
    for (let i = 1; i <= BEARS_CLANGS; i += 1) {
      expect(strike()).toEqual({ isHurt: false, isBroken: i === BEARS_CLANGS })
    }
    for (let i = 0; i < 3; i += 1) {
      expect(strike().isHurt).toBe(true)
      expect(foe.mood).not.toBe("strike")
    }
    for (let i = 0; i < 5 * STEPS_PER_SECOND && foe.dazedSteps > 0; i += 1) {
      stepRun(run, NO_INPUT)
    }
    expect(foe.dazedSteps).toBe(0)
  })
})

it("tells with each clang from where it can be hit, if it can", () => {
  const opens = (kind: FoeName) => {
    const { run, foe } = meet(kind)
    foe.facing = -1
    hurtFoe(run, foe, 5, 1, { kind: "swing" })
    const clang = run.events.find(({ type }) => type === "clang")
    return clang?.type === "clang" ? clang.opens : "not hit"
  }
  expect(opens("buttress")).toBe("behind")
  expect(opens("pewter")).toBe("above")
  expect(opens("hatboa")).toBeNull()
})
