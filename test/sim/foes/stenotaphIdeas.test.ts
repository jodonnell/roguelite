import { describe, expect, it } from "vitest"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { type IdeaName, ideas } from "@/src/sim/foes/stenotaphIdeas"
import { clerkOf, setClerk } from "@/src/sim/foes/stenotaphMind"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { bookIn, ECHO_STEPS, foldOf, turnPage } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { harmsOf } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"
import {
  atHim,
  begin,
  facingHim,
  him,
  standBy,
  strikeAndGo,
  told,
  wait,
} from "./taking"

const NAMES = Object.keys(heroes) as HeroName[]
const IDEAS = Object.keys(ideas) as IdeaName[]
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1)
/** Near enough for any weapon, beside his body. */
const NEAR = 118

/** What he has thought of, for a family that has beaten him so many times. */
const ideaOf = (wins: number, seed: number) => {
  const run = atHim("bellguard", seed)
  run.wins = wins
  play(run, {}, 1)
  return clerkOf(him(run)).idea
}
const isIn = (attack: string, mood: string) => (run: Run) =>
  him(run).attack === attack && him(run).mood === mood
const isClear = (run: Run) =>
  !harmsOf(him(run)).some((box: Box) => overlaps(box, boxOf(run.hero)))

/** Him with this idea, busy with nothing yet. */
const thinking = (idea: IdeaName, hero?: HeroName) => {
  const run = facingHim(hero)
  setClerk(him(run), { idea })
  return run
}

describe("the Stenotaph, who thinks about a family", () => {
  it("fights as ever whoever has beaten him less than twice", () => {
    for (const wins of [0, 1])
      for (const seed of SEEDS) expect(ideaOf(wins, seed)).toBe(null)
  })

  it("comes with one of two ideas about every second time after that", () => {
    const all = SEEDS.map((seed) => ideaOf(2, seed))
    for (const idea of IDEAS) expect(all).toContain(idea)
    const without = all.filter((idea) => idea === null).length
    expect(without).toBeGreaterThan(SEEDS.length / 4)
    expect(without).toBeLessThan((SEEDS.length * 3) / 4)
  })

  it("is the same with an idea but for that, and pays more", () => {
    const purseOf = (wins: number) =>
      Math.max(
        ...SEEDS.slice(0, 12).map((seed) => {
          const run = atHim("bellguard", seed)
          run.wins = wins
          play(run, {}, 1)
          return him(run).purse
        }),
      )
    expect(purseOf(1)).toBe(0)
    expect(purseOf(2)).toBeGreaterThan(0)
  })

  it("doesn't know the family in a run that nobody told him about", () => {
    expect(newRun().wins).toBe(0)
  })

  it.each(IDEAS)("shows it soon instead of the cross: %s", (idea) => {
    const run = atHim()
    play(run, {}, 1)
    setClerk(him(run), { idea })
    run.hero.safeSteps = 1e6
    const seen = new Set<string>()
    play(run, {}, 800, () => {
      seen.add(him(run).attack)
      return seen.has(idea)
    })
    expect(seen).toContain(idea)
    expect(seen).not.toContain("cross")
  })
})

it.each(IDEAS)("has him do it again and again: %s", (idea) => {
  const run = thinking(idea)
  const foe = him(run)
  const seen: string[] = []
  foe.attack = "ready"
  setMood(foe, "idle")
  let { turns } = foe
  for (let i = 0; i < 4000 && seen.length < 12; i += 1) {
    run.hero.safeSteps = 99
    play(run, {}, 1)
    if (foe.turns !== turns) seen.push(foe.attack)
    turns = foe.turns
  }
  for (let i = 0; i + 4 <= seen.length; i += 1) {
    expect(seen.slice(i, i + 4)).toContain(idea)
  }
  expect(new Set(seen).size).toBeGreaterThan(2)
})

describe("his full stop", () => {
  it.each(NAMES)("says at once what a %s has just written", (hero) => {
    const run = thinking("stop", hero)
    const { step } = run
    begin(run, "stop")
    strikeAndGo(run, -NEAR)
    const { health } = him(run)
    playUntil(run, () => him(run).attack === "caught", {}, ECHO_STEPS)
    // Sooner than an echo would come of the first blow that is possible.
    expect(run.step - step).toBeLessThan(ECHO_STEPS)
    expect(health - him(run).health).toBeGreaterThan(20)
  })

  it("strikes whoever still stands in its own words", () => {
    const run = thinking("stop")
    standBy(run, -500)
    play(run, { attack: true }, 1)
    play(run, {}, 25)
    begin(run, "stop")
    const { hero } = run
    // Where it has just struck, and out of the way of the stop.
    playUntil(run, isIn("stop", "strike"))
    Object.assign(hero, { x: hero.x + 60, safeSteps: 0 })
    him(run).aimX = 200
    const { health } = hero
    play(run, {}, 14)
    expect(hero.health).toBeLessThan(health)
  })

  it("says nothing twice", () => {
    const run = thinking("stop")
    strikeAndGo(run, -NEAR)
    begin(run, "stop")
    playUntil(run, () => him(run).attack === "caught")
    wait(run)
    expect(told(play(run, {}, ECHO_STEPS + 5))).not.toContain("caught")
  })

  it("falls where the hero was, and spares who has gone", () => {
    const run = thinking("stop")
    standBy(run, 500)
    begin(run, "stop")
    playUntil(run, isIn("stop", "strike"))
    expect(isClear(run)).toBe(false)
    run.hero.x += 200
    expect(isClear(run)).toBe(true)
  })

  it("can be said with nothing written", () => {
    const run = thinking("stop")
    turnPage(run, { isMirrored: false, hasHis: false })
    begin(run, "stop")
    playUntil(run, isIn("stop", "rest"))
  })
})

describe("what is written stays", () => {
  /** Has the hero run for a while, and then crosses out the page. */
  const crossedOut = (hero: HeroName, runs: number) => {
    const run = thinking("stays", hero)
    standBy(run, -700)
    play(run, { right: true }, runs)
    begin(run, "stays")
    play(run, {}, 1)
    return run
  }

  it("spares only the place of the echo", () => {
    const run = crossedOut("bellguard", 40)
    playUntil(run, isIn("stays", "strike"))
    const { read } = bookIn(run) ?? {}
    if (!read) throw new Error("There is no echo")
    run.hero.x = read.hero.x
    expect(isClear(run)).toBe(true)
    for (const far of [-300, 300]) {
      run.hero.x = read.hero.x + far
      expect(isClear(run)).toBe(false)
    }
  })

  it.each(NAMES)("can be reached by a %s that had run away from it", (hero) => {
    for (const cracks of [0, 2]) {
      const run = crossedOut(hero, 60)
      him(run).cracks = cracks
      him(run).health *= 1 - cracks * 0.24
      // It runs on for a while before it knows what to do.
      play(run, { right: true }, 16)
      const { health } = run.hero
      for (let i = 0; i < 99 && him(run).mood !== "rest"; i += 1) {
        const away = him(run).aimX - run.hero.x
        play(run, { left: away < -20, right: away > 20 }, 1)
      }
      expect(run.hero.health).toBe(health)
    }
  })

  it("spares whoever has stood still, wherever that is", () => {
    for (const x of [90, foldOf(facingHim()) * 2 - 90]) {
      const run = thinking("stays")
      run.hero.x = x
      play(run, {}, ECHO_STEPS)
      begin(run, "stays")
      const { health } = run.hero
      playUntil(run, isIn("stays", "rest"))
      expect(run.hero.health).toBe(health)
    }
  })

  it("isn't taken down as a word of his own", () => {
    const run = thinking("stays")
    turnPage(run, { isMirrored: false, hasHis: true })
    begin(run, "stays")
    run.hero.safeSteps = 1e4
    playUntil(run, isIn("stays", "rest"))
    wait(run)
    expect(told(play(run, {}, ECHO_STEPS + 20))).not.toContain("own word")
  })

  it("leaves the cross where the echo is on the other side", () => {
    const run = thinking("stays")
    him(run).cracks = 1
    turnPage(run, { isMirrored: true, hasHis: false })
    him(run).health *= 0.7
    run.hero.safeSteps = 1e6
    const seen = new Set<string>()
    him(run).attack = "ready"
    setMood(him(run), "idle")
    play(run, {}, 3000, () => {
      seen.add(him(run).attack)
      return seen.has("cross")
    })
    expect(seen).toContain("cross")
    expect(seen).not.toContain("stays")
  })
})
