import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { CALM_STEPS } from "@/src/sim/tricks"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { play, playUntil } from "@/test/sim/play"
import { doneBy, foesOf, isFree, typesOf, wearing } from "./wearing"

/*
 * The last level of each upgrade is worth saving for: it does something that the
 * levels before it don't.
 */

const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]
/** What the same scene comes to at the last level, and at the one before it. */
const atTheEnd = <Result>(
  name: UpgradeName,
  scene: (level: number) => Result,
) => {
  const { levels } = upgrades[name]
  return { last: scene(levels), before: scene(levels - 1) }
}
const plunge = (run: Run) => {
  run.hero.y -= 3 * CELL
  run.hero.isGrounded = false
  play(run, {}, 1)
  play(run, { down: true, attack: true }, 1)
  return playUntil(run, ({ hero }) => hero.isGrounded)
}
const lostBy = (run: Run, act: () => void) => {
  const foes = [...foesOf(run)]
  const before = foes.map(({ health }) => health)
  act()
  return foes.map(({ health }, i) => before[i] - health)
}

describe("the last level", () => {
  it("of the cloud boots kicks what is under a jump in the air", () => {
    const { last, before } = atTheEnd("cloudBoots", (level) => {
      const run = wearing("cloudBoots", { level, floor: "#......c.......#" })
      const [foe] = foesOf(run)
      Object.assign(run.hero, { x: foe.x, y: foe.y - foe.height - 60 })
      run.hero.isGrounded = false
      run.hero.safeSteps = 100
      return lostBy(run, () => {
        play(run, {}, 1)
        play(run, { jump: true }, 1)
        expect(run.hero.vy).toBeLessThan(0)
      })
    })
    expect(before).toEqual([0])
    expect(last[0]).toBeGreaterThan(0)
  })

  it("of the heavy heels throws all who are near into the air", () => {
    const { last, before } = atTheEnd("heavyHeels", (level) => {
      const run = wearing("heavyHeels", { level, floor: "#......@.c.....#" })
      const [foe] = foesOf(run)
      foe.health = 1000
      const { y } = foe
      let top = y
      plunge(run)
      play(run, {}, 60, () => {
        top = Math.min(top, foe.y)
        return false
      })
      return y - top
    })
    expect(last).toBeGreaterThan(before + CELL)
  })

  it("of the garters leaves whoever is dashed through in the thorns", () => {
    const { last, before } = atTheEnd("brambleGarters", (level) => {
      const run = wearing("brambleGarters", {
        level,
        floor: "#..@.c.........#",
      })
      const [foe] = foesOf(run)
      foe.health = 1000
      run.hero.safeSteps = 100
      play(run, { dash: true }, 1)
      playUntil(run, isFree)
      return foe.heldSteps
    })
    expect(before).toBe(0)
    expect(last).toBeGreaterThan(0)
  })

  it("of the match lights flames that no single foe puts out", () => {
    const { last, before } = atTheEnd("carelessMatch", (level) => {
      const run = wearing("carelessMatch", { level, floor: "#......@.....c.#" })
      plunge(run)
      play(run, {}, 10)
      const [foe] = foesOf(run)
      foe.health = 1000
      const { length } = run.shots
      const [flame] = run.shots.filter(({ x }) => x > run.hero.x)
      foe.x = flame.x
      const lost = lostBy(run, () => play(run, {}, 1))
      expect(lost[0]).toBeGreaterThan(0)
      return length - run.shots.length
    })
    expect(before).toBeGreaterThan(0)
    expect(last).toBe(0)
  })

  it("of the jar has its fireflies fly on to a second foe", () => {
    const { last, before } = atTheEnd("fireflyJar", (level) => {
      const run = wearing("fireflyJar", { level, floor: "#.@.........c..#" })
      swing(run)
      return run.shots.map(({ helpings }) => helpings)
    })
    expect(Math.max(...before)).toBe(0)
    expect(Math.min(...last)).toBe(1)
  })

  it("of the charm goes through all that is in its way", () => {
    const { last, before } = atTheEnd("thirdCharm", (level) => {
      const run = wearing("thirdCharm", { level, floor: "#..@....c.c....#" })
      for (const foe of foesOf(run)) foe.health = 1000
      run.hero.swings = 2
      return lostBy(run, () => {
        swing(run)
        playUntil(run, ({ shots }) => shots.length === 0)
      }).filter((lost) => lost > 0).length
    })
    expect(before).toBe(1)
    expect(last).toBe(2)
  })

  it("of the spare egg has the shell fly at all who are near", () => {
    const { last, before } = atTheEnd("spareEgg", (level) => {
      const run = wearing("spareEgg", { level, floor: "#......@.c.....#" })
      foesOf(run)[0].health = 1000
      return lostBy(run, () => {
        hurtHero(run, 10_000, 0)
        playUntil(run, isFree)
      })
    })
    expect(before).toEqual([0])
    expect(last[0]).toBeGreaterThan(0)
  })

  it("of the spare egg is no weaker with a hero of many small stabs", () => {
    const run = wearing("spareEgg", {
      hero: "magpie",
      level: 2,
      floor: "#......@.c.....#",
    })
    foesOf(run)[0].health = 1000
    const [lost] = lostBy(run, () => {
      hurtHero(run, run.hero.health, run.hero.x - CELL)
      play(run, {}, 60)
    })
    // As much as when the foe is open to the stabs.
    expect(lost).toBeGreaterThan(run.stats.damage * run.stats.edge)
  })

  it("of the helm sends shots back as it rings", () => {
    const { last, before } = atTheEnd("politeHelm", (level) => {
      const run = wearing("politeHelm", { level })
      launch(run, {
        look: "blot",
        size: 20,
        damage: 10,
        gravity: 0,
        x: run.hero.x + 2 * CELL,
        y: run.hero.y - 20,
        vx: 0,
        vy: 0,
      })
      hurtHero(run, 5, 0)
      playUntil(run, isFree)
      return run.shots.filter(({ isFriendly }) => isFriendly).length
    })
    expect(before).toBe(0)
    expect(last).toBe(1)
  })

  it("of the second helpings makes each one larger", () => {
    const { last, before } = atTheEnd("secondHelpings", (level) => {
      const run = wearing("secondHelpings", {
        hero: "foxglove",
        level,
        floor: "#..@...c..c....#",
      })
      for (const foe of foesOf(run)) foe.health = 1000
      run.hero.knack = null
      run.stats.fireflies = 1
      return lostBy(run, () => {
        play(run, { spell: true }, 1)
        playUntil(run, ({ shots }) => shots.length === 0)
      })
    })
    expect(before[1]).toBe(before[0])
    expect(last[1]).toBeGreaterThan(last[0])
  })

  it("of the long look goes through whatever guards a foe", () => {
    const { last, before } = atTheEnd("longLook", (level) => {
      const run = wearing("longLook", {
        hero: "grandmother",
        level,
        floor: "#..@..c........#",
      })
      foesOf(run)[0].isWarded = true
      return lostBy(run, () => {
        play(run, {}, CALM_STEPS + 1)
        swing(run)
      })
    })
    expect(before).toEqual([0])
    expect(last[0]).toBeGreaterThan(0)
  })

  it("of the pocket gives the dash back", () => {
    const { last, before } = atTheEnd("backPocket", (level) => {
      const run = wearing("backPocket", {
        hero: "magpie",
        level,
        floor: "#......@.c.....#",
      })
      foesOf(run)[0].facing = 1
      run.hero.dashRest = 30
      const events = play(run, { attack: true }, 1)
      const isPicked = ({ events: now }: Run) =>
        now.some(({ type }) => type === "pocket")
      events.push(...playUntil(run, isPicked))
      expect(typesOf(events)).toContain("pocket")
      return run.hero.dashRest
    })
    expect(before).toBeGreaterThan(0)
    expect(last).toBe(0)
  })

  it("of the spine puts what hits the stone into its blow", () => {
    const { last, before } = atTheEnd("sourdoughSpine", (level) => {
      const lost = (isHit: boolean) => {
        const run = wearing("sourdoughSpine", {
          hero: "miller",
          level,
          floor: "#......@.c.....#",
        })
        foesOf(run)[0].health = 1000
        return lostBy(run, () => {
          play(run, { attack: true }, 3)
          if (isHit) hurtHero(run, 5, 0)
          playUntil(run, isFree)
          run.hero.safeSteps = 100
        })[0]
      }
      return lost(true) / lost(false)
    })
    expect(before).toBe(1)
    expect(last).toBeGreaterThan(1)
  })

  it("is told of where it isn't seen by itself", () => {
    const run = wearing("cloudBoots", { level: 2 })
    run.hero.y -= 2 * CELL
    run.hero.isGrounded = false
    play(run, {}, 1)
    expect(doneBy(play(run, { jump: true }, 1), "cloudBoots")).toEqual(["kick"])
  })
})
