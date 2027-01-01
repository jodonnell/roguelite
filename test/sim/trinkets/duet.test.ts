import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { trinketOf } from "@/src/sim/trinkets"
import { atBoss, play, playUntil } from "../play"
import { collarOf, foesOf, give, knackOf, pressKnack } from "./magpie"

/** No attack of theirs takes longer than this. */
const LONGEST_STRIKE = 60 * 5

const inLoft = (seed = 1): Run => {
  const run = atBoss("organLoft", {
    seed,
    ringer: { name: "Wren", hero: "magpie", quirk: "storyteller" },
    stats: heroes.magpie.stats,
  })
  playUntil(run, (now) =>
    foesOf(now).every(({ attack, safeSteps }) => attack && safeSteps === 0),
  )
  return run
}
const of = (run: Run, kind: FoeName): Foe => {
  const foe = foesOf(run).find((one) => one.kind === kind)
  if (!foe) throw new Error(`There is no ${kind}`)
  return foe
}
/** Plays on until one of the two winds up for this. */
const waitFor = (run: Run, kind: FoeName, attack: string) =>
  playUntil(
    run,
    (now) => {
      now.hero.safeSteps = 100
      const foe = of(now, kind)
      return foe.mood === "windup" && foe.attack === attack
    },
    {},
    20_000,
  )
/** Each of the two still attacks after what was done to them. */
const expectBothToGoOn = (run: Run) => {
  const begun = new Set<string>()
  let was = foesOf(run).map(({ mood }) => mood)
  for (let i = 0; i < 60 * 40; i += 1) {
    run.hero.safeSteps = 100
    play(run, {}, 1)
    foesOf(run).forEach(({ kind, mood }, at) => {
      if (mood === "windup" && was[at] !== "windup") begun.add(kind)
    })
    was = foesOf(run).map(({ mood }) => mood)
    // One that waits for the other to be done would stand there for ever.
    for (const { mood, moodSteps } of foesOf(run)) {
      if (mood === "strike") expect(moodSteps).toBeLessThan(LONGEST_STRIKE)
    }
  }
  expect([...begun].toSorted()).toEqual(["huffkin", "treble"])
}

const SEEDS = [1, 2, 3, 4, 5]

describe("the magpie among the pair", () => {
  it.each(["chord", "skylark"])(
    "robs one of them in their %s, and both go on",
    (attack) => {
      for (const seed of SEEDS) {
        const run = inLoft(seed)
        // Weakened, they know more.
        for (const foe of foesOf(run)) foe.health /= 2
        waitFor(run, "huffkin", attack)
        const { x } = of(run, "huffkin")
        // From its left, unless that is in the wall.
        const facing = x - 170 > 2 * CELL ? 1 : -1
        Object.assign(run.hero, { x: x - facing * 170, facing })
        knackOf(run).collar = []
        pressKnack(run)
        playUntil(run, () => collarOf(run).length > 0)
        expect(foesOf(run).map(({ mood }) => mood)).not.toContain("windup")
        expectBothToGoOn(run)
      }
    },
    20_000,
  )

  it("puts both out of what they do together with a bell", () => {
    for (const seed of SEEDS) {
      const run = inLoft(seed)
      waitFor(run, "huffkin", "chord")
      const all = foesOf(run).map(({ x }) => x)
      const wide = run.rooms[run.at].grid[0].length * CELL
      // Too far off to rob one of them, on the side where there is no wall.
      const right = Math.max(...all) + 330
      const isWall = right > wide - 2 * CELL
      const place = isWall
        ? { x: Math.min(...all) - 330, facing: 1 }
        : { x: right, facing: -1 }
      Object.assign(run.hero, place)
      // Or it would pluck what is in the air instead of throwing.
      run.shots = []
      give(run, "bell")
      pressKnack(run)
      playUntil(run, () => knackOf(run).thrown.length === 0)
      expect(foesOf(run).map(({ mood }) => mood)).not.toContain("windup")
      expectBothToGoOn(run)
    }
  })

  it("takes brass from the bellows, and the voice from the pipe", () => {
    expect(trinketOf("huffkin")).toBe("brass")
    expect(trinketOf("treble")).toBe("bell")
  })
})
