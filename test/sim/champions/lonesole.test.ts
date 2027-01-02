import { describe, expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import { TRICK } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { sendHome } from "@/src/sim/stepFoes"
import { dodges } from "../dodger"
import { play, playUntil } from "../play"
import { foesOf, isAt, meet } from "./arena"

/** Both boots, once the other one is there too. */
const meetBoth = () => {
  const met = meet("lonesole", { aside: 6 })
  play(met.run, {}, 1)
  met.hero.safeSteps = 1e6
  const [left, right] = foesOf(met.run)
  return { ...met, left, right }
}

/** There are three cells between the ledge and the ceiling, and the boots are higher. */
const LOW = `
################################
#..............................#
#..............................#
#..............................#
#------------------------------#
#..............................#
#..............@...............#
################################
`

const isUp = ({ mood, attack }: Foe) =>
  mood === "windup" || mood === "strike" || attack === "lifted"

const untilUp = (run: Run) => {
  playUntil(run, () => foesOf(run).some(isAtTop))
  return foesOf(run).find(isAtTop)!
}
const isAtTop = (foe: Foe) => foe.attack === TRICK && foe.mood === "windup"

/** The ceiling comes down on both sides of the first boot. */
const NARROW = String.raw`
################################
#........##/........\##........#
#........#/..........\#........#
#........#............#........#
#........#............#........#
#..............................#
#..............................#
#..............................#
#...............@..............#
################################
`

describe("Left and Right", () => {
  it("come in with neither of them in a wall", () => {
    for (let aside = -6; aside <= 6; aside += 1) {
      const { run } = meet("lonesole", { aside, picture: NARROW })
      const { grid } = run.rooms[run.at]
      if (!isClear(foesOf(run)[0], grid)) continue
      play(run, {}, 1)
      expect(foesOf(run)).toHaveLength(2)
      for (const foe of foesOf(run)) expect(isClear(foe, grid)).toBe(true)
    }
  })

  it("are two, and only one of them has been counted before", () => {
    const { run, left, right } = meetBoth()
    expect(foesOf(run)).toHaveLength(2)
    expect(right.reign).not.toBeNull()
    expect(right.id).not.toBe(left.id)
    expect(run.rooms[run.at].lostFoes).toBe(2)
    run.rooms[run.at].foes = sendHome(foesOf(run))
    play(run, {}, 1)
    expect(foesOf(run)).toHaveLength(2)
  })

  it("walk: while one is up, the other one stands and does no harm", () => {
    const { run, hero, left, right } = meetBoth()
    let turns = 0
    let last: Foe | null = null
    playUntil(run, () => {
      const up = [left, right].filter(isUp)
      expect(up.length).toBeLessThan(2)
      if (up[0] && up[0] !== last) turns += 1
      last = up[0] ?? last
      return turns >= 3
    })
    const stands = last === left ? right : left
    Object.assign(hero, { x: stands.x, y: stands.y, safeSteps: 0 })
    const { health } = hero
    play(run, {}, 5)
    expect(hero.health).toBe(health)
  })

  it("come down on who stands still, and miss who walks well", () => {
    const hits = [0, 1].map((dodging) => {
      const { run, hero, foe } = meet("lonesole", { aside: 6 })
      let landed = 0
      const isOver = () => {
        landed += run.events.filter(
          (event) => event.type === "antic" && event.what === "treads",
        ).length
        return landed >= 5
      }
      foe.health = 1e4
      if (dodging) return dodges(run, isOver, 1500)
      playUntil(run, isOver)
      return hero.health === run.stats.health
    })
    expect(hits).toEqual([false, true])
  })

  it("leap both at once now and then, with room for one between them", () => {
    const { run, hero, left, right } = meetBoth()
    const both = [left, right]
    playUntil(run, () => both.every((one) => isAt(one, "windup")()), {}, 3000)
    // Whoever stands in the middle is left alone.
    hero.safeSteps = 0
    hero.x = (left.x + right.x) / 2
    const { health } = hero
    playUntil(run, () => !isUp(left) && !isUp(right))
    expect(hero.health).toBe(health)
  })

  it("tread through a ledge that is too near the ceiling to stand on", () => {
    const { run, hero } = meet("lonesole", { aside: 6, picture: LOW })
    hero.safeSteps = 1e6
    const [boot] = foesOf(run)
    playUntil(run, isAt(boot, "rest"))
    expect(boot.y).toBe(hero.y)
    playUntil(run, () => foesOf(run).every((foe) => foe.y === hero.y))
  })

  it("trip over each other if the one in the air is hit twice", () => {
    const { run, left, right } = meetBoth()
    const up = untilUp(run)
    hurtFoe(run, up, 1, 1)
    expect(up.attack).toBe(TRICK)
    hurtFoe(run, up, 1, 1)
    playUntil(run, () => left.dazedSteps > 0 && right.dazedSteps > 0)
    expect(left.y).toBe(right.y)
    const { health } = left
    hurtFoe(run, left, 10, 1)
    expect(health - left.health).toBeGreaterThan(10)
  })

  it("leave their gold only when both have fallen, and one goes on alone", () => {
    const { run, left, right } = meetBoth()
    const { loot } = run.rooms[run.at]
    play(run, {}, CELL)
    hurtFoe(run, left, 1e4, 1)
    const kinds = () => run.events.map(({ type }) => type)
    expect(kinds()).toContain("foeFell")
    expect(kinds()).not.toContain("crownFell")
    const few = loot.length
    playUntil(run, isAt(right, "strike"))
    hurtFoe(run, right, 1e4, 1)
    expect(kinds()).toContain("crownFell")
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(few + 2)
  })
})
