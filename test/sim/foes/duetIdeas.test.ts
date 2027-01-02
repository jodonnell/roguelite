import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { ropeOf, TURN_STEPS } from "@/src/sim/foes/ropeShape"
import { UMBRELLA } from "@/src/sim/foes/duetUmbrella"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { heroes } from "@/src/sim/heroes"
import type { IdeaName } from "@/src/sim/ideas"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  FLOOR,
  get,
  inFight,
  isUnhurt,
  makeUp,
  MIDDLE,
  pairOf,
  placeHero,
  watch,
} from "./duetStage"

/*
 * What Huffkin and Dame Treble have thought of since a family last beat them. Each hero
 * has an answer to it, the slowest too, and none can leave it to others.
 */

const HEROES = Object.keys(heroes) as HeroName[]
const stateOf = ({ mood, attack }: Foe) => `${mood} ${attack}`
const areBoth = (run: Run, state: string) =>
  pairOf(run).every((foe) => stateOf(foe) === state)
const isKnot = (run: Run) => areBoth(run, "rest knot")

/** Both are about to do this, from where they stand. */
const beginIdea = (
  idea: IdeaName,
  { hero = "bellguard" as HeroName, him = MIDDLE, her = 20 * CELL } = {},
) => {
  const run = inFight(1, hero)
  // What they do goes by random numbers, which aren't to change with the castle.
  run.random = 1
  run.idea = idea
  const [bellows, pipe] = pairOf(run)
  for (const foe of [bellows, pipe]) {
    Object.assign(foe, { mood: "idle", attack: `to ${idea}`, moodSteps: 0 })
  }
  Object.assign(bellows, { x: him })
  Object.assign(pipe, { x: her })
  return { run, bellows, pipe }
}

describe("the pair", () => {
  /** Only for who stays at their feet, or late in a fight, whatever they have thought of. */
  const OTHERS = ["flop", "skylark", "dive"]
  /** All that they do in a while, which is as long as it takes until they did so much. */
  const seen = (idea: IdeaName | null, most: number) => {
    const run = inFight()
    run.idea = idea
    const attacks = new Set<string>()
    for (let i = 0; i < 24 && (i < 8 || attacks.size < most); i += 1) {
      // To and fro, as they have other answers to who stays where it is.
      const keys = { right: i % 2 === 0, left: i % 2 === 1 }
      watch(
        run,
        500,
        () =>
          pairOf(run).forEach(({ attack, mood }) => {
            if (mood === "windup" && !OTHERS.includes(attack))
              attacks.add(attack)
          }),
        keys,
      )
    }
    return attacks
  }

  it("does nothing new before it has an idea", () => {
    const all = new Set(["barge", "puffs", "chord", "timber", "scale"])
    expect(seen(null, all.size)).toEqual(all)
  })

  it.each(["rope", "umbrella"] as const)(
    "does its %s in place of the chord",
    (idea) => {
      const all = new Set(["barge", "puffs", idea, "timber", "scale"])
      expect(seen(idea, all.size)).toEqual(all)
    },
  )
})

describe("the skipping rope", () => {
  /** Jumps so many steps before the rope is on the floor. */
  const skip = (run: Run, bellows: Foe, until: () => boolean, before = 14) => {
    let held = 0
    for (let i = 0; i < 900 && !until(); i += 1) {
      const turn = bellows.aimY || TURN_STEPS
      const left = turn - (bellows.moodSteps % turn)
      const isTurning = stateOf(bellows) === "strike rope"
      if (isTurning && left <= before && run.hero.isGrounded) held = 8
      held -= 1
      play(run, { jump: held > 0 }, 1)
    }
  }

  it("is turned from wall to wall, so that nobody stands outside of it", () => {
    for (const x of [2 * CELL, MIDDLE, 30 * CELL]) {
      const { run, bellows } = beginIdea("rope")
      placeHero(run, x)
      playUntil(run, () => stateOf(bellows) === "rest rope")
      expect(isUnhurt(run)).toBe(false)
    }
  })

  it.each(HEROES)("can be skipped to its end by the %s", (hero) => {
    for (const roused of [false, true]) {
      const { run, bellows } = beginIdea("rope", { hero })
      if (roused) makeUp(run)
      placeHero(run, 10 * CELL)
      skip(run, bellows, () => isKnot(run))
      expect(isUnhurt(run)).toBe(true)
      expect(isKnot(run)).toBe(true)
    }
  })

  it("winds around the two in the end, right before the eyes of the hero", () => {
    const { run, bellows } = beginIdea("rope")
    placeHero(run, 10 * CELL)
    skip(run, bellows, () => isKnot(run))
    for (const { x } of pairOf(run)) {
      const ahead = (x - run.hero.x) * run.hero.facing
      expect(ahead).toBeGreaterThan(0)
      expect(ahead).toBeLessThan(5 * CELL)
    }
  })

  it("trips one up only once, and then it is over", () => {
    const { run, bellows, pipe } = beginIdea("rope")
    placeHero(run, 10 * CELL)
    let hurt = 0
    for (let i = 0; i < 700 && bellows.mood !== "rest"; i += 1) {
      const events = play(run, {}, 1)
      hurt += events.filter(({ type }) => type === "heroHurt").length
    }
    expect(hurt).toBe(1)
    expect([bellows.mood, pipe.mood]).toEqual(["rest", "rest"])
  })

  it("is heard as it goes up, long before it comes down", () => {
    const { run, bellows } = beginIdea("rope")
    placeHero(run, 10 * CELL)
    playUntil(run, () => stateOf(bellows) === "windup rope")
    const heard: { what: string; step: number }[] = []
    watch(run, 200, () => {
      for (const event of run.events) {
        if (event.type !== "antic" || event.what === "hics") continue
        heard.push({ what: event.what, step: run.step })
      }
    })
    const [up, down] = heard
    expect([up.what, down.what]).toEqual(["whirls", "slaps"])
    expect(down.step - up.step).toBeGreaterThan(TURN_STEPS * 0.9)
  })

  it("only hurts while it is on the floor", () => {
    const { run, bellows } = beginIdea("rope")
    placeHero(run, 10 * CELL)
    playUntil(run, () => !isUnhurt(run))
    expect(ropeOf(bellows).isDown || bellows.mood === "rest").toBe(true)
    expect(run.shots).toHaveLength(0)
  })

  it("is dropped if he is jumped on while he turns it", () => {
    const { run, bellows } = beginIdea("rope", { him: 4 * CELL })
    placeHero(run, 10 * CELL)
    playUntil(run, () => stateOf(bellows) === "strike rope")
    placeHero(run, bellows.x)
    run.hero.y = FLOOR - 4 * CELL
    play(run, {}, 2)
    play(run, { down: true, attack: true }, 40, () => bellows.mood === "rest")
    expect(areBoth(run, "rest quarrel")).toBe(true)
    expect(isUnhurt(run)).toBe(true)
  })

  it("comes to nothing once one of them has fallen", () => {
    const { run, bellows } = beginIdea("rope")
    placeHero(run, 10 * CELL)
    playUntil(run, () => stateOf(bellows) === "strike rope")
    run.rooms[run.at].foes = [bellows]
    watch(run, 600)
    expect(["rope", "to rope", "tangle"]).not.toContain(bellows.attack)
  })
})

describe("the umbrella", () => {
  /** Runs to him once it is seen, after a moment to think, and stays with him. */
  const shareIt = (run: Run, bellows: Foe, thinks: number) => {
    let since = 0
    const isOver = () => stateOf(bellows) === "rest umbrella"
    for (let i = 0; i < 700 && !isOver(); i += 1) {
      if (bellows.attack === "umbrella") since += 1
      const away = bellows.x - run.hero.x
      const isOn = since > thinks && Math.abs(away) > CELL
      play(run, { left: isOn && away < 0, right: isOn && away > 0 }, 1)
    }
    return isOver()
  }

  it.each(HEROES)("is reached by the %s from afar, on foot", (hero) => {
    for (const him of [4 * CELL, MIDDLE, 28 * CELL]) {
      for (const x of [2 * CELL, 30 * CELL]) {
        const { run, bellows } = beginIdea("umbrella", { hero, him })
        placeHero(run, x)
        const isOver = shareIt(run, bellows, 24)
        expect(isOver).toBe(true)
        expect(isUnhurt(run), `${him} ${x}`).toBe(true)
      }
    }
  })

  it("isn't shared with her: she stands well away from it", () => {
    const { run, bellows, pipe } = beginIdea("umbrella", { her: MIDDLE + 60 })
    placeHero(run, 8 * CELL)
    playUntil(run, () => stateOf(bellows) === "strike umbrella")
    watch(run, 60)
    const apart = Math.abs(bellows.x - pipe.x)
    expect(apart).toBeGreaterThan(UMBRELLA.half + pipe.width)
  })

  it("leaves no dry place anywhere else", () => {
    for (let x = 3 * CELL; x < 30 * CELL; x += 2.7 * CELL) {
      const { run, bellows } = beginIdea("umbrella")
      bellows.x = x < MIDDLE ? 24 * CELL : 8 * CELL
      placeHero(run, x)
      playUntil(run, () => bellows.attack === "umbrella")
      bellows.x = x < MIDDLE ? 24 * CELL : 8 * CELL
      let isHit = false
      for (let i = 0; i < 260 && !isHit; i += 1) {
        play(run, {}, 1)
        isHit = !isUnhurt(run)
      }
      expect(isHit, `at ${x}`).toBe(true)
    }
  })

  it("ends the lines of the notes that would fall on it", () => {
    const { run, bellows } = beginIdea("umbrella")
    placeHero(run, 8 * CELL)
    playUntil(run, () => stateOf(bellows) === "strike umbrella")
    watch(run, 2)
    for (const { x, endsAt } of run.shots) {
      const aside = Math.abs(x - bellows.x)
      if (aside < UMBRELLA.half * 0.9) expect(endsAt).toBeLessThan(FLOOR - CELL)
      if (aside > UMBRELLA.half + CELL) expect(endsAt).toBeUndefined()
    }
    expect(run.shots.some(({ endsAt }) => endsAt)).toBe(true)
  })

  it("moves on, so that nobody can stay where they are", () => {
    const { run, bellows } = beginIdea("umbrella")
    placeHero(run, 8 * CELL)
    playUntil(run, () => stateOf(bellows) === "strike umbrella")
    const { x } = bellows
    let farthest = 0
    const measure = () => {
      farthest = Math.max(farthest, Math.abs(bellows.x - x))
    }
    watch(run, 400, measure, {})
    expect(farthest).toBeGreaterThan(UMBRELLA.half)
  })

  it("has him out of breath right beside the hero", () => {
    const { run, bellows } = beginIdea("umbrella")
    placeHero(run, 8 * CELL)
    shareIt(run, bellows, 20)
    expect(bellows.mood).toBe("rest")
    expect(Math.abs(bellows.x - run.hero.x)).toBeLessThan(2 * CELL)
  })

  it("lets a note be hit back at her, as ever, and then no more come", () => {
    const { run, bellows, pipe } = beginIdea("umbrella", {
      him: 28 * CELL,
      her: 14 * CELL,
    })
    placeHero(run, 21 * CELL)
    playUntil(run, () => stateOf(bellows) === "strike umbrella")
    run.hero.safeSteps = 1000
    for (let i = 0; i < 300 && pipe.mood !== "rest"; i += 1) {
      play(run, { attack: i % 14 < 3 }, 1)
    }
    expect(pipe.mood).toBe("rest")
    expect(["flat", "quarrel"]).toContain(pipe.attack)
    expect(get(run, "treble")).toBe(pipe)
  })
})
