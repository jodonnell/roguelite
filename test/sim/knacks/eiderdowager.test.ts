import { describe, expect, it } from "vitest"
import { WAKE_STEPS } from "@/src/sim/foes/eiderdowager"
import type { Foe } from "@/src/sim/foes/foe"
import { foresee } from "@/src/sim/foresee"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createCloud } from "@/src/sim/flour"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import type { MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import { sew, type Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"
import { mash } from "./mash"

/** What each knack does to the boss who flies. */

const names = Object.keys(heroes) as HeroName[]

/** The fight once she is awake. Nothing hurts the hero. */
const facing = (hero: HeroName, seed = 1): { run: Run; her: Foe } => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const { stats } = heroes[hero]
  const run = atBoss("dryingLoft", { heir, stats, seed })
  const [her] = run.rooms[run.at].foes
  playUntil(run, () => her.moodSteps > WAKE_STEPS / 2, {}, 2 * WAKE_STEPS)
  playUntil(run, () => her.attack !== "wake", {}, 2 * WAKE_STEPS)
  run.hero.safeSteps = 100_000
  return { run, her }
}
/** She honks, and the first of it flies low enough for a hero who stands. */
const honksLow = (run: Run, her: Foe) => {
  begin(her, "honk")
  // She draws which it is, so she does it again until it is.
  for (let i = 0; i < 50; i += 1) {
    playUntil(run, ({ shots }) => shots.length > 0)
    if (her.aimY < 0) return
    run.shots = []
    begin(her, "honk", "strike")
  }
  throw new Error("She honks only high up")
}
const begin = (foe: Foe, attack: string, mood: Foe["mood"] = "windup") =>
  Object.assign(foe, { mood, moodSteps: 0, attack })

it.each(names)(
  "she goes down before the %s who uses its knack, and stays in the room",
  (hero) => {
    const { run } = facing(hero, 3)
    run.hero.dashes = 1
    mash(run, 60 * 300, 7)
    expect(run.ending).toBe("won")
  },
)

it.each(["swoop", "peck", "honk", "tuck", "pillows"])(
  "grandmother foresees where her %s goes, and the foresight changes nothing",
  (attack) => {
    const { run, her } = facing("grandmother")
    begin(her, attack)
    play(run, {}, 20)
    const before = structuredClone(run)
    const omens = foresee(run, her)
    expect(run).toEqual(before)
    playUntil(run, () => her.mood === "strike", {}, 200)
    play(run, {}, 5)
    for (const one of [her, ...run.shots]) {
      const isForeseen = omens.some(
        ({ x, y }) => Math.hypot(x - one.x, y - one.y) < 40,
      )
      expect(isForeseen).toBe(true)
    }
  },
)

describe("a knack", () => {
  it("turns her honks back at her, if it is the bell", () => {
    const { run, her } = facing("bellguard")
    const knack = run.hero.knack as BellguardKnack
    honksLow(run, her)
    run.hero.safeSteps = 0
    const isNear = ({ shots, hero }: Run) =>
      shots.some(({ x, y }) => Math.hypot(x - hero.x, y - hero.y + 40) < 150)
    playUntil(run, isNear)
    const { health } = her
    playUntil(run, () => knack.tolls > 0, { spell: true }, 30)
    expect(run.shots.some(({ isFriendly }) => isFriendly)).toBe(true)
    playUntil(run, () => her.health < health, {}, 200)
  })

  it("fills her up with her own pillow, if it is the bell", () => {
    const { run, her } = facing("bellguard")
    begin(her, "pillows")
    const isNear = ({ shots, hero }: Run) =>
      shots.some(({ x, y }) => Math.hypot(x - hero.x, y - hero.y + 40) < 150)
    playUntil(run, isNear, {}, 300)
    run.hero.safeSteps = 0
    playUntil(run, () => her.attack === "stuffed", { spell: true }, 120)
    expect(her.mood).toBe("rest")
  })

  it("holds her on a thread, but doesn't move her, if it is the yarn", () => {
    const { run, her } = facing("grandmother")
    const yarn = run.hero.knack as Yarn
    begin(her, "tuck", "rest")
    her.moodSteps = -1000
    play(run, {}, 200)
    sew(run, yarn, { x: her.x, y: her.y - her.height / 2 }, her.id)
    const { x } = her
    play(run, { spell: true }, 1)
    playUntil(run, () => !yarn.pull)
    expect(her.x).toBeCloseTo(x, 0)
    expect(Math.abs(run.hero.x - x)).toBeLessThan(her.width)
  })

  it("makes her slower, if it is flour, and she still gets where she goes", () => {
    const swoop = (isSown: boolean) => {
      const { run, her } = facing("miller")
      const knack = run.hero.knack as MillerKnack
      begin(her, "swoop")
      const from = run.step
      playUntil(run, () => {
        const at = { x: her.x, y: her.y - 50, vx: 0, vy: 0 }
        knack.clouds = isSown ? [createCloud(1, at)] : []
        return her.mood === "rest"
      })
      return { steps: run.step - from, x: her.x }
    }
    const [free, slowed] = [swoop(false), swoop(true)]
    expect(slowed.steps).toBeGreaterThan(1.7 * free.steps)
    expect(Math.abs(slowed.x - free.x)).toBeLessThan(60)
  })

  it("takes the cap off her in the middle of her wind-up, if it is theft", () => {
    const { run, her } = facing("magpie")
    const knack = run.hero.knack as MagpieKnack
    begin(her, "pillows")
    play(run, {}, 5)
    run.hero.x = her.x - her.width / 2 - 60
    run.hero.y = her.y
    run.hero.facing = 1
    play(run, { spell: true }, 1)
    playUntil(run, () => knack.collar.length > 0, {}, 60)
    expect(knack.collar[0].trinket).toBe("brass")
    expect(her.mood).toBe("idle")
    playUntil(run, () => her.mood === "windup", {}, 600)
  })
})
