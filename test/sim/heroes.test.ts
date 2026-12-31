import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "./play"

const names = Object.keys(heroes) as HeroName[]

const facing = (name: HeroName, floor = "#..@.c...........#") => {
  const run = runIn(
    `
##################
#................#
#................#
#................#
#................#
${floor}
##################
`,
    {
      heir: { name: "Wren", hero: name, quirk: "storyteller" },
      stats: heroes[name].stats,
    },
  )
  run.hero.safeSteps = 10_000
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const foeOf = (run: Run) => run.rooms[run.at].foes[0]
const isFree = ({ hero }: Run) => hero.move === "free"
const FAR = "#..@.......c.....#"

/** The health that one press of a button takes from the foe. */
const taken = (
  name: HeroName,
  key: "attack" | "spell",
  floor?: string,
): number => {
  const run = facing(name, floor)
  const foe = foeOf(run)
  const { health } = foe
  play(run, { [key]: true }, 1)
  play(run, {}, 90)
  return health - foe.health
}

describe("the heroes", () => {
  it.each(names)("%s hurts a foe that is before it", (name) => {
    expect(taken(name, "attack")).toBeGreaterThan(0)
  })

  it("has a witch who hits from afar, where no other can", () => {
    expect(taken("foxglove", "spell", FAR)).toBeGreaterThan(0)
    for (const name of names) {
      expect(taken(name, "attack", FAR)).toBe(0)
      // The horse gets there, and so does the angler's hook.
      if (["foxglove", "warhorse", "angler"].includes(name)) continue
      expect(taken(name, "spell", FAR)).toBe(0)
    }
  })

  it("lets the witch's light rest before the next", () => {
    const cast = (run: Run) => {
      const before = run.shots.length
      play(run, { spell: true }, 1)
      play(run, {}, 1)
      return run.shots.length - before
    }
    const run = facing("foxglove", "#..@.............#")
    expect(cast(run)).toBe(1)
    expect(cast(run)).toBe(0)
    playUntil(run, ({ hero }) => hero.spellRest === 0)
    expect(cast(run)).toBe(1)
  })

  it("has a light that turns towards a foe", () => {
    const run = facing("foxglove", FAR)
    const foe = foeOf(run)
    // Thrown up, well above the way that the light sets out on.
    foe.y -= foe.height * 3
    foe.vy = -10
    const { health } = foe
    play(run, { spell: true }, 1)
    playUntil(run, () => foe.health < health, {}, 90)
  })

  it("has a thief whose swing hits twice", () => {
    const run = facing("magpie")
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, isFree))
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(2)
  })

  it("has a grandmother who reaches farthest, and a miller who hits hardest", () => {
    const most = (stat: "reach" | "damage" | "health") =>
      [...names].sort(
        (a, b) => heroes[b].stats[stat] - heroes[a].stats[stat],
      )[0]
    expect(most("reach")).toBe("grandmother")
    expect(most("damage")).toBe("miller")
    expect(most("health")).toBe("miller")
  })

  // Whoever plays has approved how these feel: nothing new may change them.
  it("leaves the blows of the first five as they are", () => {
    const blowOf = (name: HeroName) => {
      const { windup, active, recovery, reach, damage } = heroes[name].stats
      return [windup, active, recovery, reach, damage]
    }
    expect(blowOf("bellguard")).toEqual([5, 5, 9, 165, 10])
    expect(blowOf("foxglove")).toEqual([5, 4, 10, 150, 7])
    expect(blowOf("grandmother")).toEqual([5, 3, 9, 240, 9])
    expect(blowOf("magpie")).toEqual([2, 6, 5, 128, 5])
    expect(blowOf("miller")).toEqual([13, 6, 14, 178, 20])
  })
})
