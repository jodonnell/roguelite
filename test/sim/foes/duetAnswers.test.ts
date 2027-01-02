import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { FLOP_AIMS } from "@/src/sim/foes/huffkin"
import { isOpen } from "@/src/sim/foes/opening"
import { createCloud } from "@/src/sim/flour"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  begin,
  FLOOR,
  get,
  inFight,
  isUnhurt,
  MIDDLE,
  pairOf,
  placeHero,
  watch,
} from "./duetStage"

/*
 * Whoever only waits gets an opening of Huffkin and Dame Treble's now and then. These
 * are the ways to earn a better one: they hit each other, or are stopped in time.
 */

/** Whether the hero stands right at its feet. */
const crowded = (isBeside: boolean): Foe["crowd"] => ({
  ...{ near: 0, was: 0, hasCaught: false, hasCome: false },
  ...{ isBeside, isUnder: false },
})

const stateOf = ({ mood, attack }: Foe) => `${mood} ${attack}`
const isQuarrel = (run: Run) =>
  pairOf(run).every((foe) => stateOf(foe) === "rest quarrel")

/** Both doing the same, as two that play together. */
const beginAsOne = (run: Run, attack: string, mood: Foe["mood"]) => {
  pairOf(run).forEach((foe, i) => {
    Object.assign(foe, { mood, attack, moodSteps: 0, x: MIDDLE + i * 136 })
  })
  return pairOf(run)
}

describe("the pair quarrels", () => {
  it("if his dust gets into her, and nobody stands right before her", () => {
    const run = inFight()
    begin(run, "huffkin", "puffs", 20 * CELL)
    Object.assign(get(run, "treble"), {
      x: 4 * CELL,
      mood: "idle",
      attack: "ready",
    })
    placeHero(run, 12 * CELL)
    let hasQuarrelled = false
    watch(run, 200, () => (hasQuarrelled ||= isQuarrel(run)))
    expect(hasQuarrelled).toBe(true)
  })

  it("if she topples onto him", () => {
    const run = inFight()
    const pipe = begin(run, "treble", "timber")
    get(run, "huffkin").x = MIDDLE + 2.5 * CELL
    // She is as long as she is tall, and doesn't get as far as here.
    placeHero(run, MIDDLE + pipe.height + 2 * CELL)
    playUntil(run, () => pipe.mood === "rest")
    expect(isQuarrel(run)).toBe(true)
  })

  it("if she comes down on his head", () => {
    const run = inFight()
    const pipe = begin(run, "treble", "dive")
    pipe.y = 5 * CELL
    get(run, "huffkin").x = MIDDLE
    placeHero(run, MIDDLE + 5 * CELL)
    playUntil(run, () => pipe.mood === "rest")
    expect(isQuarrel(run)).toBe(true)
  })

  it("if he is jumped on while he pumps her", () => {
    const run = inFight()
    const [bellows] = beginAsOne(run, "chord", "strike")
    placeHero(run, bellows.x)
    run.hero.y = FLOOR - 4 * CELL
    play(run, {}, 2)
    play(run, { down: true, attack: true }, 40, isQuarrel)
    expect(isQuarrel(run)).toBe(true)
    expect(isUnhurt(run)).toBe(true)
  })
})

describe("the pair in a brawl", () => {
  /** He barges at the hero, with her in between. */
  const barge = (run: Run) => {
    begin(run, "huffkin", "barge", 24 * CELL)
    const pipe = get(run, "treble")
    Object.assign(pipe, { x: 12 * CELL, mood: "idle", attack: "ready" })
    pipe.moodSteps = 0
    for (let i = 0; i < 150 && !isQuarrel(run); i += 1) {
      placeHero(run, 5 * CELL)
      run.hero.safeSteps = 100
      play(run, {}, 1)
    }
    return isQuarrel(run)
  }

  it("falls for the same again and again", () => {
    const run = inFight()
    for (let i = 0; i < 3; i += 1) expect(barge(run)).toBe(true)
  })

  it("hurts both again and again, and fells neither", () => {
    const run = inFight()
    const both = pairOf(run)
    barge(run)
    placeHero(run, 2 * CELL)
    both[0].health = 1
    const before = both[1].health
    const lost = new Set<number>()
    watch(run, 400, () => {
      if (isQuarrel(run)) lost.add(before - both[1].health)
    })
    expect(lost.size).toBeGreaterThan(3)
    expect(both[0].health).toBe(1)
  })

  it("does no harm to who stands in the middle of it", () => {
    const run = inFight()
    barge(run)
    const [one, other] = pairOf(run)
    placeHero(run, (one.x + other.x) / 2)
    playUntil(run, () => !isQuarrel(run))
    expect(isUnhurt(run)).toBe(true)
  })

  it("begins by itself once a third of them is gone, and then never again", () => {
    const run = inFight()
    placeHero(run, 3 * CELL)
    for (const foe of pairOf(run)) foe.health *= 0.6
    watch(run, 1)
    expect(isQuarrel(run)).toBe(true)
    playUntil(run, () => {
      run.hero.safeSteps = 100
      return !isQuarrel(run)
    })
    watch(run, 5)
    expect(isQuarrel(run)).toBe(false)
  })
})

describe("blows alone", () => {
  it.each(["huffkin", "treble"] as const)("never knock %s over", (kind) => {
    const run = inFight()
    const foe = begin(run, kind, kind === "huffkin" ? "puffs" : "scale")
    placeHero(run, 2 * CELL)
    const steps = new Set<string>()
    for (let i = 0; i < 12; i += 1) {
      hurtFoe(run, foe, 20, 1, { kind: "swing" })
      watch(run, 5, () => steps.add(foe.attack))
    }
    expect([...steps]).toEqual([kind === "huffkin" ? "puffs" : "scale"])
  })
})

describe("whoever stays at the feet of one of the pair", () => {
  /** With the hero beside one of them, until the other has wound up for that. */
  const stay = (kind: Foe["kind"]) => {
    const run = inFight()
    const [crowded, other] =
      kind === "huffkin" ? pairOf(run) : pairOf(run).toReversed()
    for (const foe of pairOf(run)) {
      Object.assign(foe, { mood: "idle", attack: "ready", moodSteps: 0 })
      foe.turns = 0
    }
    // Each is busy with nothing but that.
    crowded.moodSteps = -10_000
    crowded.x = MIDDLE
    other.x = MIDDLE - 8 * CELL
    const beside = () => crowded.x - crowded.width / 2 - CELL
    placeHero(run, beside())
    playUntil(run, () => {
      crowded.vx = 0
      crowded.mood = "rest"
      crowded.attack = "chord"
      crowded.moodSteps = 0
      placeHero(run, beside())
      return other.mood === "strike"
    })
    return { run, crowded, other }
  }

  const CRUSHES = { huffkin: "timber", treble: "flop" } as const

  it.each(["huffkin", "treble"] as const)(
    "has the other one come down right there: %s",
    (kind) => {
      const { run, other } = stay(kind)
      expect(other.attack).toBe(CRUSHES[kind])
      playUntil(run, () => other.mood === "rest")
      expect(isUnhurt(run)).toBe(false)
      expect(isOpen(other, run)).toBe(false)
    },
  )

  it.each(["huffkin", "treble"] as const)(
    "has them brawl if it is gone by then: %s",
    (kind) => {
      const { run, other } = stay(kind)
      const isSettled = () =>
        other.moodSteps > (kind === "treble" ? FLOP_AIMS : 1)
      playUntil(run, isSettled)
      placeHero(run, 29 * CELL)
      playUntil(run, () => isQuarrel(run))
      expect(isUnhurt(run)).toBe(true)
    },
  )

  it("is hit by a belly that has nobody else to fall on, or has him lie there", () => {
    for (const isGone of [true, false]) {
      const run = inFight()
      run.rooms[run.at].foes = [get(run, "huffkin")]
      const [bellows] = run.rooms[run.at].foes
      play(run, {}, 1)
      Object.assign(bellows, { mood: "windup", attack: "flop", moodSteps: 0 })
      Object.assign(bellows, { safeSteps: 0, x: MIDDLE })
      placeHero(run, MIDDLE - 3 * CELL)
      playUntil(run, () => bellows.mood === "strike" && bellows.vy > 0)
      if (isGone) placeHero(run, 29 * CELL)
      playUntil(run, () => bellows.mood === "rest")
      expect(isUnhurt(run)).toBe(isGone)
      expect(stateOf(bellows)).toBe(isGone ? "rest flat" : "rest flop")
    }
  })

  it("can't strike back there what they throw", () => {
    for (const isNear of [true, false]) {
      const run = inFight()
      const bellows = begin(run, "huffkin", "puffs")
      const aside = isNear ? 2 * CELL : 10 * CELL
      placeHero(run, MIDDLE - aside)
      watch(run, 30)
      hurtFoe(run, bellows, 10, 1, { kind: "shot", isMighty: true })
      expect(bellows.attack).toBe(isNear ? "puffs" : "flat")
    }
  })
})

describe("one of the pair is stopped", () => {
  const lose = (foe: Foe, act: () => void) => {
    const { health } = foe
    act()
    return health - foe.health
  }

  it("if he is jumped on while he puffs", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "puffs")
    bellows.mood = "strike"
    placeHero(run, bellows.x)
    run.hero.y = FLOOR - 4 * CELL
    play(run, {}, 2)
    const lost = lose(bellows, () =>
      play(
        run,
        { down: true, attack: true },
        30,
        () => bellows.mood === "rest",
      ),
    )
    expect(bellows.mood).toBe("rest")
    expect(lost).toBeGreaterThan(0)
  })

  it.each(["scale", "yodel"])("if she is jumped on in her %s", (attack) => {
    const run = inFight()
    get(run, "huffkin").x = 27 * CELL
    const pipe = begin(run, "treble", attack, MIDDLE)
    pipe.mood = "strike"
    placeHero(run, pipe.x)
    run.hero.y = FLOOR - 5.5 * CELL
    play(run, {}, 2)
    play(run, { down: true, attack: true }, 40, () => pipe.mood === "rest")
    expect(stateOf(pipe)).toBe("rest flat")
  })

  it("if he is jumped on while he barges", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "barge")
    Object.assign(bellows, { mood: "strike", facing: 1 })
    get(run, "treble").x = 4 * CELL
    placeHero(run, MIDDLE + 4 * CELL)
    run.hero.y = FLOOR - 4 * CELL
    play(run, {}, 2)
    play(run, { down: true, attack: true }, 40, () => bellows.mood === "rest")
    expect(stateOf(bellows)).toBe("rest flat")
    expect(isUnhurt(run)).toBe(true)
  })

  it("but not by any other blow", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "puffs")
    hurtFoe(run, bellows, 10, 1, { kind: "swing" })
    expect(stateOf(bellows)).toBe("windup puffs")
  })

  it("if she is hit in the air as she dives, and then makes no waves", () => {
    const run = inFight()
    const pipe = begin(run, "treble", "dive")
    pipe.y = 5 * CELL
    placeHero(run, 5 * CELL)
    playUntil(run, () => pipe.mood === "strike")
    hurtFoe(run, pipe, 10, 1, { kind: "swing" })
    expect(pipe.mood).toBe("rest")
    play(run, {}, 60, () => pipe.isGrounded)
    expect(run.shots).toHaveLength(0)
  })

  it("if one of her notes is hit back at her, and the rest stay unsung", () => {
    const run = inFight()
    const pipe = begin(run, "treble", "scale", MIDDLE)
    pipe.mood = "strike"
    get(run, "huffkin").x = 27 * CELL
    playUntil(run, ({ shots }) => shots.length > 0)
    const [note] = run.shots.filter(({ x }) => x < MIDDLE - 3 * CELL)
    placeHero(run, note.x - 1.7 * CELL)
    run.hero.facing = 1
    playUntil(run, () => note.y > FLOOR - 7 * CELL)
    play(run, { attack: true }, 60, () => pipe.attack === "flat")
    expect(stateOf(pipe)).toBe("rest flat")
    const unsung = run.shots.filter(
      ({ isFriendly, waits = 0, age }) => !isFriendly && age < waits,
    )
    expect(unsung).toHaveLength(0)
  })

  it("if the high note of her yodel is hit back at her", () => {
    const run = inFight()
    run.rooms[run.at].foes = [get(run, "treble")]
    const [pipe] = run.rooms[run.at].foes
    play(run, {}, 1)
    Object.assign(pipe, { mood: "strike", attack: "yodel", x: MIDDLE })
    Object.assign(pipe, { moodSteps: 2, safeSteps: 0 })
    placeHero(run, MIDDLE - 7 * CELL)
    run.shots = []
    const at = { x: MIDDLE - 3 * CELL, y: FLOOR - 150, vx: -11, vy: 0 }
    launch(run, { look: "squeal", size: 56, damage: 18, gravity: 0, ...at })
    run.hero.facing = 1
    playUntil(run, ({ shots, hero }) => shots[0].x - hero.x < 4 * CELL)
    play(run, { jump: true }, 6)
    play(run, { attack: true }, 40, () => pipe.mood === "rest")
    expect(stateOf(pipe)).toBe("rest flat")
  })

  it("if his pipe is hit from under him while he stands on it", () => {
    const run = inFight()
    run.rooms[run.at].foes = [get(run, "huffkin")]
    const [bellows] = run.rooms[run.at].foes
    play(run, {}, 1)
    Object.assign(bellows, { mood: "strike", attack: "pogo", safeSteps: 0 })
    Object.assign(bellows, { moodSteps: 0, x: MIDDLE })
    placeHero(run, 4 * CELL)
    const hit = () => hurtFoe(run, bellows, 10, 1, { kind: "swing" })
    playUntil(run, () => !bellows.isGrounded)
    hit()
    expect(bellows.mood).toBe("strike")
    playUntil(run, () => bellows.isGrounded)
    hit()
    expect(bellows.mood).toBe("rest")
  })
})

describe("his dust struck back", () => {
  it("chokes him, by any blade", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "puffs", 20 * CELL)
    get(run, "treble").x = 28 * CELL
    placeHero(run, 12 * CELL)
    run.hero.facing = 1
    for (let i = 0; i < 300 && bellows.attack !== "flat"; i += 1) {
      const isNear = run.shots.some(
        ({ x }) => x - run.hero.x < run.stats.reach + 60,
      )
      play(run, { attack: isNear && i % 2 === 0 }, 1)
    }
    expect(stateOf(bellows)).toBe("rest flat")
    expect(isUnhurt(run)).toBe(true)
  })
})

describe("a swing that meets both of the pair", () => {
  it("makes no clang if one of them can be hit", () => {
    const run = inFight()
    const [bellows, pipe] = pairOf(run)
    Object.assign(bellows, { mood: "rest", attack: "barge", x: MIDDLE })
    Object.assign(pipe, { mood: "idle", attack: "ready", x: MIDDLE })
    Object.assign(bellows, { moodSteps: 0 })
    placeHero(run, MIDDLE - 2.5 * CELL)
    run.hero.facing = 1
    const { health } = bellows
    const events = play(run, { attack: true }, 25)
    expect(bellows.health).toBeLessThan(health)
    expect(events.map(({ type }) => type)).not.toContain("clang")
  })
})

describe("Dame Treble harms nobody who touches her while she sings", () => {
  it.each(["scale", "yodel"])("in her %s", (attack) => {
    const run = inFight()
    const foe = begin(run, "treble", attack)
    foe.mood = "strike"
    placeHero(run, foe.x)
    play(run, {}, 3)
    expect(isUnhurt(run)).toBe(true)
  })
})

describe("each hero's knack has its moment with the pair", () => {
  it("the bellguard's ring sends his dust down his own throat", () => {
    const run = inFight()
    const bellows = begin(run, "huffkin", "puffs", 20 * CELL)
    placeHero(run, 12 * CELL)
    const isNear = () =>
      run.shots.some(({ x }) => Math.abs(x - run.hero.x) < 2 * CELL)
    playUntil(run, isNear)
    play(run, { spell: true }, 60, () => bellows.attack === "flat")
    expect(stateOf(bellows)).toBe("rest flat")
  })

  it("a mighty blow knocks one of them out of tune, whatever it does", () => {
    const run = inFight()
    const [bellows] = pairOf(run)
    Object.assign(bellows, { mood: "windup", attack: "barge", moodSteps: 0 })
    if (run.hero.knack?.of !== "bellguard") throw new Error("Not his knack")
    Object.assign(run.hero.knack, { tolls: 1, tollSteps: 100 })
    hurtFoe(run, bellows, 10, 1, { kind: "swing" })
    expect(stateOf(bellows)).toBe("rest flat")
  })

  it("a mighty blow stops nothing while there is nothing to stop", () => {
    const run = inFight()
    const [bellows] = pairOf(run)
    Object.assign(bellows, { mood: "idle", attack: "ready", moodSteps: 0 })
    hurtFoe(run, bellows, 10, 1, { kind: "knack", isMighty: true })
    expect(stateOf(bellows)).toBe("idle ready")
  })

  it("but not from right at its feet", () => {
    const run = inFight()
    const [bellows] = pairOf(run)
    Object.assign(bellows, { mood: "windup", attack: "barge", moodSteps: 0 })
    bellows.crowd = crowded(true)
    hurtFoe(run, bellows, 10, 1, { kind: "knack", isMighty: true })
    expect(stateOf(bellows)).toBe("windup barge")
  })

  it("and does so again only once that one has got to an attack", () => {
    const run = inFight()
    const [bellows] = pairOf(run)
    const isFelledAgain = () => {
      bellows.crowd = crowded(false)
      Object.assign(bellows, { mood: "windup", attack: "barge", moodSteps: 0 })
      hurtFoe(run, bellows, 10, 1, { kind: "knack", isMighty: true })
      return bellows.attack === "flat"
    }
    expect(isFelledAgain()).toBe(true)
    expect(isFelledAgain()).toBe(false)
    placeHero(run, 4 * CELL)
    play(run, {}, 400, () => bellows.mood === "rest")
    expect(stateOf(bellows)).toBe("rest barge")
    expect(isFelledAgain()).toBe(true)
  })

  it("flour that he breathes in makes Huffkin sneeze, and is gone", () => {
    const run = inFight(1, "miller")
    const bellows = begin(run, "huffkin", "puffs")
    if (run.hero.knack?.of !== "miller") throw new Error("Not his knack")
    const at = { x: bellows.x, y: bellows.y - 60, vx: 0, vy: 0 }
    run.hero.knack.clouds.push(createCloud(1, at))
    placeHero(run, 4 * CELL)
    play(run, {}, 100, () => bellows.mood === "rest")
    expect(stateOf(bellows)).toBe("rest flat")
    expect(run.shots).toHaveLength(0)
    expect(run.hero.knack.clouds).toHaveLength(0)
  })

  it("an open foxglove sings her note back", () => {
    const run = inFight(1, "foxglove")
    const pipe = begin(run, "treble", "scale")
    get(run, "huffkin").x = 27 * CELL
    const { knack } = run.hero
    if (knack?.of !== "foxglove") throw new Error("Not her knack")
    placeHero(run, 3 * CELL)
    playUntil(run, ({ shots }) => shots.length > 0)
    const { x } = run.shots.toSorted((a, b) => a.x - b.x)[2]
    const at = { x, y: FLOOR, upX: 0, upY: -1, steps: 100, isOpen: true }
    const holds = { foe: null, holdSteps: 0, holdX: 0, holdY: 0 }
    knack.flowers.push({ id: 90, ...at, ...holds })
    play(run, {}, 160, () => pipe.attack === "flat")
    expect(stateOf(pipe)).toBe("rest flat")
  })
})

it("Huffkin harms nobody who touches him while he only stands and coughs", () => {
  const run = inFight()
  const bellows = begin(run, "huffkin", "puffs")
  playUntil(run, () => bellows.mood === "strike")
  run.shots = []
  // Right in him, where his first ball of dust comes out on the other side.
  placeHero(run, bellows.x)
  play(run, {}, 1)
  run.shots = []
  play(run, {}, 6)
  expect(isUnhurt(run)).toBe(true)
})
