import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { isWinded } from "@/src/sim/foes/outOfBreath"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { chaseDown } from "@/test/bot/reach"
import { play, runIn } from "../play"

/*
 * Going after something that hovers, hangs or runs is no chore: whoever keeps at it has
 * it on the floor before long.
 */

/** Nobody is out of reach for longer than this on end, and in all, in seconds. */
const ON_END = 3
const IN_ALL = 6
/** A champion takes far longer to fell. It may make a little more of it, or this part. */
const OF_CHAMPION = 7
const PART_OF_FIGHT = 1 / 3

const common = (Object.entries(foes) as [FoeName, FoeKind][])
  .filter(([kind, { isBoss }]) => !isBoss && !isHunter({ kind }))
  .map(([kind]) => kind)
const all = [
  ...common.map((foe) => ({ foe, isCrowned: false })),
  ...(Object.keys(champions) as FoeName[]).map((foe) => ({
    foe,
    isCrowned: true,
  })),
]

describe.each(all)("the $foe, crowned: $isCrowned", ({ foe, isCrowned }) => {
  it("isn't long out of reach of any hero that goes after it", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const chased = chaseDown({ foe, hero, seed: 11, isCrowned })
      if (!chased) continue
      expect(chased.longest, hero).toBeLessThan(ON_END)
      const most = Math.max(OF_CHAMPION, chased.seconds * PART_OF_FIGHT)
      expect(chased.out, hero).toBeLessThan(isCrowned ? most : IN_ALL)
    }
  })
})

const HALL = [
  "#".repeat(32),
  ...Array.from({ length: 15 }, () => `#${".".repeat(30)}#`),
  `#....@${".".repeat(25)}#`,
  "#".repeat(32),
].join("\n")

/** One that always stays right over the hero, where no blow gets. */
const hover = () => {
  const run = runIn(HALL)
  run.hunter = null
  const foe = createFoe("sockdolager", 50, run.hero.x, run.hero.y - 9 * CELL)
  run.rooms[run.at].foes = [foe]
  const keep = () => {
    run.hero.safeSteps = 9
    if (isWinded(foe)) return
    Object.assign(foe, { mood: "idle", moodSteps: 0 })
    Object.assign(foe, { x: run.hero.x, y: run.hero.y - 9 * CELL })
  }
  return { run, foe, keep }
}

describe("one that hovers out of reach", () => {
  it("runs out of breath if somebody goes after it, and lies on the floor", () => {
    const { run, foe, keep } = hover()
    let wasTold = false
    for (let i = 0; i < ON_END * STEPS_PER_SECOND && !isWinded(foe); i += 1) {
      keep()
      play(run, { right: i % 60 < 30, left: i % 60 >= 30 }, 1)
      wasTold ||= run.events.some(({ type }) => type === "winded")
    }
    expect(isWinded(foe)).toBe(true)
    expect(wasTold).toBe(true)
    play(run, {}, STEPS_PER_SECOND)
    expect(foe.isGrounded).toBe(true)
    expect(isWinded(foe)).toBe(true)
    play(run, {}, 4 * STEPS_PER_SECOND)
    expect(isWinded(foe)).toBe(false)
  })

  it("has all the breath it needs if the hero only waits", () => {
    const { run, foe, keep } = hover()
    for (let i = 0; i < 20 * STEPS_PER_SECOND; i += 1) {
      keep()
      play(run, {}, 1)
      expect(isWinded(foe)).toBe(false)
    }
  })
})
