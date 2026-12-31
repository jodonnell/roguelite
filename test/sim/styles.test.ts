import { afterEach, describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import {
  blowStats,
  isPlunging,
  startBlow,
  startMove,
  startPlunge,
} from "@/src/sim/hero"
import { allStyles } from "@/src/sim/heroes/styles"
import type { Style } from "@/src/sim/heroes/styles/style"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { launch } from "@/src/sim/shots"
import { PLAIN_STATS, type Stats } from "@/src/sim/stats"
import { heroes } from "@/src/sim/heroes"
import { wield } from "@/src/sim/weapons/wield"
import { weapons } from "@/src/sim/weapons"
import { play, playUntil, runIn } from "./play"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.......@......................#
################################
`
/** Nobody in here has an attack or a dash of its own, if a test doesn't say so. */
const { dashSpeed, dashSteps, dashRest, ownAttack, ownDash } = PLAIN_STATS
const PLAIN = { dashSpeed, dashSteps, dashRest, ownAttack, ownDash }
const hall = (stats: Partial<Stats> = {}) => {
  const run = runIn(HALL, { stats: { ...PLAIN, ...stats } })
  run.hero.safeSteps = 1e6
  return run
}

describe("how each hero moves", () => {
  const heightOf = (stats: Partial<Stats>) => {
    const run = hall(stats)
    const { y } = run.hero
    playUntil(run, ({ hero }) => hero.vy > 0, { jump: true })
    return y - run.hero.y
  }
  const stepsToFall = (stats: Partial<Stats>) => {
    const run = hall(stats)
    run.hero.y -= 6 * CELL
    run.hero.isGrounded = false
    const { step } = run
    playUntil(run, ({ hero }) => hero.isGrounded)
    return run.step - step
  }
  const dashOf = (stats: Partial<Stats>) => {
    const run = hall(stats)
    const { x } = run.hero
    play(run, { dash: true }, 1)
    const { step } = run
    playUntil(run, ({ hero }) => hero.move !== "dash")
    return { far: run.hero.x - x, steps: run.step - step }
  }

  it("jumps higher the faster it leaves the ground", () => {
    expect(heightOf({ jumpSpeed: 24 })).toBeGreaterThan(heightOf({}) + CELL / 2)
  })

  it("jumps lower and falls sooner with more gravity", () => {
    expect(heightOf({ gravity: 1.3 })).toBeLessThan(heightOf({}))
    expect(stepsToFall({ gravity: 1.3 })).toBeLessThan(stepsToFall({}))
  })

  it("falls no faster than it can", () => {
    const run = hall({ fallSpeed: 8 })
    run.hero.y -= 6 * CELL
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded, {}, 600)
    expect(stepsToFall({ fallSpeed: 8 })).toBeGreaterThan(stepsToFall({}))
  })

  it("turns sooner in the air the better it can steer there", () => {
    const speedAfter = (airControl: number) => {
      const run = hall({ airControl })
      play(run, { jump: true }, 4)
      play(run, { jump: true, right: true }, 3)
      return run.hero.vx
    }
    expect(speedAfter(0.4)).toBeGreaterThan(0)
    expect(speedAfter(0.4)).toBeLessThan(speedAfter(1))
  })

  it("dashes as fast and as long as it can, and rests after it", () => {
    const plain = dashOf({})
    expect(dashOf({ dashSpeed: 30 }).far).toBeGreaterThan(plain.far)
    expect(dashOf({ dashSteps: 20 }).steps).toBe(plain.steps + 8)

    const dashesIn = (dashRest: number) => {
      const run = hall({ dashRest })
      let dashes = 0
      for (let i = 0; i < 60; i += 1) {
        const events = play(run, { dash: i % 2 === 0 }, 1)
        dashes += events.filter(({ type }) => type === "dash").length
      }
      return dashes
    }
    expect(dashesIn(60)).toBeLessThan(dashesIn(20))
  })
})

/** Nobody has a style in these tests but whoever is given one here. */
const own = { ...allStyles() }
afterEach(() => {
  const styles = allStyles()
  delete styles.bellguard
  Object.assign(styles, own)
})
const hallWith = (style: Style, stats: Partial<Stats> = {}) => {
  allStyles().bellguard = style
  return hall({
    ownAttack: style.attack ? "bellguard" : null,
    ownDash: style.dash ? "bellguard" : null,
    ...stats,
  })
}
const putFoe = (run: Run, ahead: number) => {
  const { x, y } = run.hero
  const foe = createFoe("candleback", 900, x + ahead, y)
  Object.assign(foe, { health: 1000, mood: "rest", moodSteps: -10_000 })
  run.rooms[run.at].foes = [foe]
  return foe
}
const damages = (events: ReturnType<typeof play>) =>
  events.flatMap((event) => (event.type === "foeHit" ? [event.damage] : []))
const isFree = ({ hero }: Run) => hero.move === "free"

describe("an attack of its own", () => {
  /** Two blows in a row, each its own, and a third thing in the air. */
  const chain: Style = {
    attack: {
      press(now) {
        const { hero, stats } = now
        if (hero.attackWait === 0 || hero.move !== "free") return
        if (!hero.isGrounded) {
          startPlunge(now, { plunge: 5 })
          return
        }
        const isSecond = hero.chain === 1
        startBlow(
          now,
          isSecond ? { damage: stats.damage * 3, windup: 20 } : { reach: 300 },
        )
        hero.chain = isSecond ? 0 : 1
        hero.chainLeft = 60
      },
    },
  }
  const blow = (run: Run) => {
    const { step } = run
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, isFree))
    return { events, steps: run.step - step }
  }

  it("strikes each blow by the stats of that blow", () => {
    const run = hallWith(chain)
    const { damage } = run.stats
    putFoe(run, 280)
    const first = blow(run)
    expect(damages(first.events)).toEqual([damage])
    putFoe(run, 100)
    const second = blow(run)
    expect(damages(second.events)).toEqual([damage * 3])
    expect(second.steps).toBeGreaterThan(first.steps)
    // Once it is over, all is as before.
    expect(blowStats(run.hero, run.stats)).toBe(run.stats)
  })

  it("forgets the chain after a while", () => {
    const run = hallWith(chain)
    blow(run)
    expect(run.hero.chain).toBe(1)
    play(run, {}, 60)
    expect(run.hero.chain).toBe(0)
  })

  it("plunges by stats of its own as well", () => {
    const run = hallWith(chain)
    putFoe(run, 0)
    run.hero.y -= 4 * CELL
    run.hero.isGrounded = false
    play(run, {}, 10)
    const events = play(run, { attack: true }, 30, ({ freeze }) => freeze > 0)
    expect(damages(events)).toEqual([run.stats.damage * 5])
  })

  it("can be held back, and steers as it likes", () => {
    const run = hallWith({
      attack: {
        press(now) {
          if (now.hero.attackWait > 0 && now.hero.move === "free")
            startBlow(now)
        },
        during({ hero, stats }) {
          if (hero.held.attack && hero.moveSteps === stats.windup)
            hero.moveSteps -= 1
        },
      },
    })
    putFoe(run, 100)
    expect(damages(play(run, { attack: true }, 60))).toEqual([])
    expect(damages(play(run, {}, 5))).toHaveLength(1)
  })

  it("can shoot, as the blow begins to hit", () => {
    let shots = 0
    const run = hallWith({
      attack: {
        ...chain.attack!,
        strike(run) {
          shots += 1
          const { x, y } = run.hero
          launch(run, {
            look: "charm",
            isFriendly: true,
            damage: 4,
            gravity: 0,
            size: 40,
            x,
            y,
            vx: 20,
            vy: 0,
          })
        },
      },
    })
    putFoe(run, 600)
    const { events } = blow(run)
    events.push(...play(run, {}, 60))
    expect(shots).toBe(1)
    expect(damages(events)).toEqual([4])
  })

  it("can be steadier in one blow than in the others", () => {
    const run = hallWith({
      attack: {
        press(now) {
          if (now.hero.attackWait > 0 && now.hero.move === "free")
            startBlow(now, { steadiness: 0.5 })
        },
      },
    })
    play(run, { attack: true }, 1)
    run.hero.safeSteps = 0
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.move).toBe("swing")
  })

  it("is left with the weapon that it belongs to", () => {
    const { bellguard } = heroes
    const kind = {
      ...bellguard,
      stats: { ...bellguard.stats, ownAttack: "bellguard" as const },
    }
    for (const weapon of Object.values(weapons)) {
      expect(wield(kind, weapon).ownAttack).toBeNull()
    }
  })
})

describe("a dash of its own", () => {
  const roll: Style = {
    dash: {
      falls: true,
      step({ hero }) {
        hero.vx = hero.facing * 15
        if (hero.moveSteps >= 40) startMove(hero, "free")
      },
    },
  }

  it("goes on for as long as it says", () => {
    const run = hallWith(roll)
    const { x, step } = { ...run.hero, step: run.step }
    play(run, { dash: true }, 1)
    expect(run.hero.move).toBe("dash")
    playUntil(run, isFree)
    expect(run.step - step).toBeGreaterThan(40)
    expect(run.hero.x).toBeGreaterThan(x + 8 * CELL)
  })

  it("falls if it says so", () => {
    const run = hallWith(roll)
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, { dash: true }, 1)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.move).toBe("dash")
  })

  it("can hit what is on its way", () => {
    let steps = 0
    const run = hallWith({
      dash: { ...roll.dash!, strike: () => (steps += 1) },
    })
    play(run, { dash: true }, 1)
    playUntil(run, isFree)
    play(run, {}, 10)
    expect(steps).toBeGreaterThan(30)
  })
})

describe("a plunge", () => {
  it("lands with the stats of that plunge", () => {
    const run = hallWith({
      attack: {
        press(now) {
          if (now.hero.attackWait > 0 && !now.hero.isGrounded)
            startPlunge(now, { slamReach: 300 })
        },
      },
    })
    putFoe(run, 200)
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, {}, 10)
    play(run, { attack: true }, 1)
    expect(isPlunging(run.hero)).toBe(false)
    expect(damages(play(run, {}, 40))).toHaveLength(1)
  })
})
