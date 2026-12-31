import { describe, expect, it } from "vitest"
import { castsOf, freshSpell } from "@/src/sim/conjure"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const SPELLS = findNames.filter((name) => findOf(name).theme === "spells")
const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isReady)]
}
const withSpell = (finds: readonly FindName[]) => {
  const run = fieldWith(finds, { ownAttack: null })
  // It harms nobody by itself.
  run.spell = freshSpell("springCabbage")
  return run
}
const cast = (run: Run) => {
  playUntil(run, isReady)
  play(run, { conjure: true }, 1)
  play(run, {}, 1)
}

describe("finds that have to do with spells", () => {
  it.each(SPELLS)("%s brings a spell to whoever has none", (find) => {
    const run = fieldWith([])
    run.spell = null
    giveFind(run, find)
    const [name] = [run.spell].map((spell: Run["spell"]) => spell?.name)
    expect(name).toBeDefined()
    expect(run.unread).not.toContain(name)

    const other = fieldWith([])
    other.spell = { ...freshSpell("springCabbage"), effort: 3 }
    giveFind(other, find)
    expect(other.spell).toEqual({ name: "springCabbage", effort: 3 })
  })

  it("don't turn up where there are no spells to be had", () => {
    const run = fieldWith([])
    expect(findNames.filter((name) => canTurnUp(run, name))).toEqual(
      // Those of one hero turn up for nobody else.
      findNames.filter((name) => !findOf(name).hero),
    )
    Object.assign(run, { spell: null, unread: [] })
    const left = findNames.filter((name) => canTurnUp(run, name))
    const plain = findNames.filter((name) => !findOf(name).hero)
    expect(left).toEqual(plain.filter((name) => !SPELLS.includes(name)))
  })

  it("make hits charge spells faster, if there are two of them", () => {
    const charged = (finds: readonly FindName[]) => {
      const run = withSpell(finds)
      play(run, {}, 2)
      if (run.spell) run.spell.effort = 0
      putFoe(run, 100)
      swing(run)
      return run.spell?.effort ?? 0
    }
    const once = charged(["librariansShush"])
    expect(once).toBe(charged([]))
    expect(charged(["librariansShush", "jamJarEcho"])).toBeGreaterThan(once)
  })
})

describe("the librarian's shush", () => {
  it("has all be still when a spell is cast, and drops their shots", () => {
    const run = withSpell(["librariansShush"])
    const foe = putFoe(run, 400, { isStill: false })
    const boss = putFoe(run, -400, { kind: "moonbob" })
    const shot = { size: 30, damage: 10, gravity: 0, vx: -1, vy: 0 }
    const { x, y } = run.hero
    launch(run, { look: "blot", x: x + 300, y: y - 300, ...shot })
    cast(run)
    expect(foe.heldSteps).toBeGreaterThan(0)
    expect(boss.heldSteps).toBeGreaterThan(0)
    expect(run.shots.filter(({ isFriendly }) => !isFriendly)).toHaveLength(0)
    playUntil(run, () => foe.heldSteps === 0)
  })

  it("lets a chick be, as somebody still plays with it", () => {
    const run = withSpell(["librariansShush"])
    const { id: by } = putFoe(run, 400, { kind: "battledore" })
    const { x, y } = run.hero
    const chick = { size: 30, damage: 10, gravity: 0, vx: 0, vy: 0, by }
    launch(run, { look: "chick", x: x + 300, y: y - 300, ...chick })
    cast(run)
    expect(run.shots.some(({ look }) => look === "chick")).toBe(true)
  })
})

describe("the echo in a jam jar", () => {
  it("has a spell hit all around the hero too", () => {
    const run = withSpell(["jamJarEcho"])
    const near = [putFoe(run, 250), putFoe(run, -250)]
    const far = putFoe(run, 900)
    play(run, {}, 5)
    expect(lossOf(near[0])).toBe(0)
    cast(run)
    for (const foe of near) expect(lossOf(foe)).toBeGreaterThan(0)
    expect(lossOf(far)).toBe(0)
  })
})

describe("the greedy wishbone", () => {
  it("has a spell ready again with each foe that falls", () => {
    const run = withSpell(["greedyWishbone"])
    if (run.spell) run.spell.effort = 0
    putFoe(run, 100)
    swing(run)
    expect(castsOf(run)).toBeLessThan(1)
    run.rooms[run.at].foes = []
    putFoe(run, 500)
    putFoe(run, 100, { health: 1 })
    const events = swing(run)
    expect(castsOf(run)).toBeGreaterThanOrEqual(1)
    const isTold = events.some(
      (one) => one.type === "spell" && one.deed === "ready",
    )
    expect(isTold).toBe(true)
  })
})

describe("applause for a jester", () => {
  const isCrit = (run: Run) => {
    putFoe(run, 100)
    const events = swing(run)
    run.rooms[run.at].foes = []
    return events.some((one) => one.type === "foeHit" && one.isCrit)
  }

  it("makes all hits crits for a while after a spell", () => {
    const run = withSpell(["jestersApplause"])
    expect(isCrit(run)).toBe(false)
    cast(run)
    expect(isCrit(run)).toBe(true)
    expect(isCrit(run)).toBe(true)
    play(run, {}, 600)
    expect(isCrit(run)).toBe(false)
  })
})
