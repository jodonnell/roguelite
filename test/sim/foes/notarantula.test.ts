import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStrike, WAKE_STEPS } from "@/src/sim/foes/notarantula"
import { LAST_SIGN, PENS } from "@/src/sim/foes/notarantulaPens"
import { LEFT, readsOf } from "@/src/sim/foes/notarantulaThings"
import {
  hangUp,
  notaryIn,
  type PageName,
  setWill,
  type Thing,
  type ThingName,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import { isOpen } from "@/src/sim/foes/opening"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"

const her = (run: Run): Foe => {
  const foe = notaryIn(run)
  if (!foe) throw new Error("She isn't there")
  return foe
}
const NAMES = Object.keys(heroes) as HeroName[]
const ALONE: readonly ThingName[] = ["bath", "carpet", "cat"]
const PAGES: readonly PageName[] = [...ALONE, "all"]
const OWN = Object.keys(PENS)
/** So far to the left of her somebody stands who has no reason to be nearer. */
const ASIDE = 330

const meet = (hero: HeroName = "bellguard"): Run =>
  atBoss("lastWill", {
    seed: 1,
    heir: { name: "Oda", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
const place = (run: Run, x: number, facing: 1 | -1 = 1) =>
  Object.assign(run.hero, { x, y: her(run).homeY, vx: 0, vy: 0, facing })
/** She is up, and begins with this, and then with that. */
const withRow = (
  row: readonly string[],
  { hero, aside = ASIDE }: { hero?: HeroName; aside?: number } = {},
): Run => {
  const run = meet(hero)
  playUntil(run, () => willOf(her(run)).had > 0)
  play(run, {}, WAKE_STEPS + 1, () => her(run).attack !== "wake")
  const foe = her(run)
  foe.x = foe.homeX
  setWill(foe, { row, page: null, things: [] })
  Object.assign(foe, { attack: "", mood: "idle", moodSteps: 0 })
  place(run, foe.x - aside)
  playUntil(run, () => foe.mood === "windup")
  return run
}
const thingOf = (run: Run, name: ThingName): Thing | undefined =>
  willOf(her(run)).things.find((one) => one.name === name)
/** The hero stands before the page, and strikes, as a hand on the keys does. */
const strikePage = (run: Run, keys: Partial<Input> = {}) => {
  const { page } = willOf(her(run))
  if (!page) throw new Error("There is nothing to turn")
  place(run, page.x - 110)
  return [
    ...play(run, { attack: true, ...keys }, 2),
    ...play(run, keys, 90, () => willOf(her(run)).page?.heir !== "hero"),
  ]
}
const told = (events: ReturnType<typeof play>) =>
  events.flatMap((one) => (one.type === "antic" ? [one.what] : []))

describe("the Notarantula", () => {
  it("holds her first page between herself and the hero", () => {
    const run = meet()
    playUntil(run, () => !!willOf(her(run)).page)
    const { x } = willOf(her(run)).page!
    expect((x - her(run).x) * (run.hero.x - her(run).x)).toBeGreaterThan(0)
  })

  it("holds it behind her once she has cracked", () => {
    const run = meet()
    const foe = her(run)
    Object.assign(foe, { cracks: 1, facing: -1 })
    hangUp(foe, run, "bath")
    expect(willOf(foe).page!.x).toBeGreaterThan(foe.x)
  })

  it.each(ALONE)("leaves the %s to the hero, where it hurts", (name) => {
    const run = withRow([name])
    const before = run.hero.health
    play(run, {}, 300, () => run.hero.health < before)
    expect(run.hero.health).toBeLessThan(before)
  })

  it.each([...ALONE, ...OWN])("is seen coming with the %s", (name) => {
    const run = withRow([name], { aside: name === "sign" ? 150 : 110 })
    const foe = her(run)
    let warned = 0
    playUntil(run, () => {
      if (foe.mood === "windup") {
        warned += 1
        expect(run.hero.health).toBe(run.stats.health)
      }
      return foe.mood === "strike"
    })
    expect(warned).toBeGreaterThan(0.7 * STEPS_PER_SECOND)
  })

  it("is quick in no part of the fight", () => {
    const all = [...OWN.map((one) => PENS[one].windupSteps), ...PAGES.map(readsOf)] // prettier-ignore
    expect(Math.min(...all)).toBeGreaterThan(STEPS_PER_SECOND)
  })

  it.each([...PAGES, ...OWN])("warns as long of the %s at the end", (name) => {
    const warned = [0, 2].map((cracks) => {
      const run = withRow([name])
      const foe = her(run)
      foe.cracks = cracks
      const first = stepsToStrike(foe)
      const steps = foe.moodSteps
      playUntil(run, () => foe.mood === "strike")
      return first + steps
    })
    expect(warned[0]).toBe(warned[1])
    expect(stepsToStrike(her(withRow([name])))).toBeGreaterThan(LAST_SIGN)
  })

  it.each([...PAGES, ...OWN])("gives one last sign of the %s", (name) => {
    const run = withRow([name])
    const foe = her(run)
    const since = (step: number) => run.step - step
    let signed = 0
    const events = playUntil(run, () => {
      if (told(run.events).includes("pricks up")) signed = run.step
      return foe.mood === "strike"
    })
    expect(told(events).filter((one) => one === "pricks up")).toHaveLength(1)
    expect(since(signed)).toBe(LAST_SIGN)
  })

  it.each(OWN)("hits whoever stays before her with the %s", (name) => {
    const run = withRow([name], { aside: 120 })
    const before = run.hero.health
    play(run, {}, 200, () => run.hero.health < before)
    expect(run.hero.health).toBeLessThan(before)
  })

  it.each(["stab", "sign"])("misses whoever is behind her: %s", (name) => {
    const run = withRow([name], { aside: 120 })
    playUntil(run, () => {
      if (stepsToStrike(her(run)) < 10) place(run, her(run).x + 120)
      return her(run).mood === "strike"
    })
    playUntil(run, () => her(run).mood === "rest")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it.each(PAGES)("gets the %s herself once that page is turned", (name) => {
    const run = withRow([name])
    const foe = her(run)
    const events = strikePage(run)
    expect(told(events)).toContain("turns")
    const { health } = run.hero
    const before = foe.health
    events.push(...playUntil(run, () => foe.attack === "touched"))
    events.push(...playUntil(run, () => foe.attack !== "touched"))
    const names = name === "all" ? ALONE : [name as ThingName]
    const costs = names.reduce((sum, one) => sum + LEFT[one].costs, 0)
    for (const one of names) expect(told(events)).toContain(`gets ${one}`)
    expect(before - foe.health).toBeGreaterThanOrEqual(costs)
    expect(run.hero.health).toBe(health)
  })

  it.each(NAMES)("has a page that the %s can turn", (hero) => {
    const run = withRow(["bath"], { hero })
    strikePage(run)
    expect(willOf(her(run)).page?.heir).not.toBe("hero")
    expect(thingOf(run, "bath")?.heir).toBe("lord")
  })

  it("gets a bath back that is struck as it lies there", () => {
    const run = withRow(["bath"])
    playUntil(run, () => thingOf(run, "bath")?.phase === "lies")
    const { x } = thingOf(run, "bath")!
    play(run, {}, 12)
    place(run, x - 130)
    const events = play(run, { attack: true }, 90)
    expect(told(events)).toEqual(expect.arrayContaining(["returned", "bumped"]))
  })

  it("sits down in a bath that she comes down on", () => {
    const run = withRow(["bath", "stamp"])
    playUntil(run, () => thingOf(run, "bath")?.phase === "lies")
    playUntil(run, () => her(run).attack === "stamp")
    const events = playUntil(run, () => {
      run.hero.safeSteps = 9
      place(run, thingOf(run, "bath")?.x ?? run.hero.x)
      return her(run).mood === "rest"
    })
    expect(told(events)).toContain("gets bath")
    expect(isOpen(her(run), run)).toBe(true)
  })

  it("sees nothing any more after enough blows in a row", () => {
    const run = withRow(["stab"])
    const events: string[] = []
    play(run, {}, 60, () => {
      hurtFoe(run, her(run), 20, 1, { kind: "swing" })
      events.push(...told(run.events))
      return her(run).attack === "reels"
    })
    expect(her(run).attack).toBe("reels")
    expect(isOpen(her(run), run)).toBe(true)
  })

  it("is worn out after a row", () => {
    const run = withRow(["stab", "stab"])
    playUntil(run, () => her(run).attack === "tired", {}, 400)
    expect(her(run).mood).toBe("rest")
  })

  it("hurts nobody who only stands beside her", () => {
    const run = withRow(["carpet"], { aside: 0 })
    playUntil(run, () => her(run).mood === "strike")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("feels a blow most when she holds what she was left", () => {
    const run = withRow(["cat"])
    const lost = () => {
      const { health } = her(run)
      hurtFoe(run, her(run), 20, 1, { kind: "swing" })
      return health - her(run).health
    }
    const busy = lost()
    strikePage(run)
    playUntil(run, () => isOpen(her(run), run))
    expect(lost()).toBeGreaterThan(1.3 * busy)
  })
})
