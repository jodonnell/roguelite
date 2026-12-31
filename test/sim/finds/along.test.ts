import { describe, expect, it } from "vitest"
import { bellguard } from "@/src/sim/heroes/bellguard"
import { findOf, type FindName } from "@/src/sim/finds"
import { BITE_COST } from "@/src/sim/finds/purseWithTeeth"
import { giveFind } from "@/src/sim/finds/bag"
import { createPiece } from "@/src/sim/furniture/piece"
import { APART, BELL_HEIGHT } from "@/src/sim/furniture/twinBells"
import { hitProp } from "@/src/sim/hits"
import { createKnack } from "@/src/sim/knack"
import { launch } from "@/src/sim/shots"
import { spillCake } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

/*
 * Finds that go along with the hero, or have to do with its knack, its spells, its
 * dashes, jars and furniture.
 */

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  return playUntil(run, isReady)
}
const putJar = (run: Run, away: number) => {
  const { x, y } = run.hero
  const room = run.rooms[run.at]
  const jar = { kind: "jar", id: 77, x: x + away, y, hits: 1 } as const
  room.props = [...room.props, { ...jar }]
}
const didIn = (events: Run["events"], find: FindName) =>
  events.filter((event) => event.type === "find" && event.find === find)

describe("a comet on a leash", () => {
  it("goes round the hero and hurts whom it meets, again and again", () => {
    const run = fieldWith(["cometOnALeash"])
    const foe = putFoe(run, 130)
    const far = putFoe(run, 500)
    playUntil(run, () => lossOf(foe) > 0)
    const once = lossOf(foe)
    playUntil(run, () => lossOf(foe) > once)
    expect(lossOf(far)).toBe(0)
    expect(run.finds.things).toHaveLength(1)
  })

  it("runs far ahead with a dash, through all, and comes back", () => {
    const run = fieldWith(["cometOnALeash"])
    const foes = [450, 620].map((away) => putFoe(run, away))
    play(run, {}, 40)
    play(run, { right: true, dash: true }, 1)
    playUntil(run, () => foes.every((foe) => lossOf(foe) > 0), {}, 60)
    for (const foe of foes) foe.x = 60
    play(run, {}, 120)
    const [comet] = run.finds.things
    expect(Math.abs(comet.x - run.hero.x)).toBeLessThan(200)
  })
})

describe("the purse with teeth", () => {
  it("goes after foes by itself and bites them, for gold", () => {
    const run = fieldWith(["purseWithTeeth"])
    const foe = putFoe(run, 300)
    run.gold = 10 * BITE_COST
    const events = playUntil(run, () => lossOf(foe) > 0)
    expect(didIn(events, "purseWithTeeth")).toHaveLength(1)
    expect(run.gold).toBe(9 * BITE_COST)
  })

  it("does nothing for nothing", () => {
    const run = fieldWith(["purseWithTeeth"])
    const foe = putFoe(run, 200)
    run.gold = BITE_COST - 1
    play(run, {}, 300)
    expect(lossOf(foe)).toBe(0)
    expect(run.gold).toBe(BITE_COST - 1)
  })

  it("pays for whoever it fells", () => {
    const run = fieldWith(["purseWithTeeth"])
    putFoe(run, 200, { health: 1 })
    run.gold = BITE_COST
    const goldThere = () =>
      run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, run.gold)
    const plain = fieldWith([])
    putFoe(plain, 100, { health: 1 })
    swing(plain)
    const usual = plain.rooms[plain.at].loot.reduce(
      (sum, { value }) => sum + value,
      plain.gold,
    )
    playUntil(run, () => run.rooms[run.at].foes.length === 0)
    expect(goldThere()).toBeGreaterThan(usual)
  })
})

describe("the quarrelsome kettle", () => {
  it("throws whoever jumps out of its steam higher", () => {
    const highest = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const { x, y } = run.hero
      play(run, { right: true, dash: true }, 1)
      playUntil(run, isReady)
      run.hero.x = x
      run.hero.vx = 0
      let top = y
      play(run, { jump: true }, 1)
      for (let i = 0; i < 50; i += 1) {
        play(run, { jump: true }, 1)
        top = Math.min(top, run.hero.y)
      }
      return y - top
    }
    expect(highest(["quarrelsomeKettle"])).toBeGreaterThan(highest([]) * 1.2)
  })
})

describe("the potter's apology", () => {
  it("leaves a jar where a foe fell, and not for a copy", () => {
    const run = fieldWith(["pottersApology"])
    putFoe(run, 100, { health: 1 }).isCopy = true
    swing(run)
    expect(run.rooms[run.at].props).toHaveLength(0)
    putFoe(run, 100, { health: 1 })
    swing(run)
    expect(run.rooms[run.at].props.map(({ kind }) => kind)).toEqual(["jar"])
  })

  it("has a jar that is hit fly at the next foe", () => {
    const run = fieldWith(["pottersApology"])
    const foe = putFoe(run, 500)
    putJar(run, 100)
    swing(run)
    playUntil(run, () => lossOf(foe) > 0, {}, 90)
    play(run, {}, 5)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("the echo in a jam jar", () => {
  const ring = (run: Run) => {
    playUntil(run, isReady)
    const events = play(run, { spell: true }, 1)
    events.push(...play(run, {}, 60))
    return didIn(events, "jamJarEcho").length
  }
  const withKnack = () => {
    const run = fieldWith(["jamJarEcho"], bellguard.stats)
    run.hero.knack = createKnack("bellguard", run.stats)
    return run
  }

  it("keeps blows, until the knack lets them all out around the hero", () => {
    const run = withKnack()
    const foe = putFoe(run, 100)
    expect(ring(run)).toBe(0)
    for (let i = 0; i < 3; i += 1) {
      foe.x = run.hero.x + 100
      swing(run)
    }
    const { count } = findOf("jamJarEcho")
    expect(count?.(run)).toBeGreaterThan(0)
    const behind = putFoe(run, -200)
    const before = foe.health
    foe.x = run.hero.x + 150
    expect(ring(run)).toBe(1)
    expect(foe.health).toBeLessThan(before)
    expect(lossOf(behind)).toBeGreaterThan(0)
    expect(count?.(run)).toBe(0)
  })

  it("wastes them on nobody", () => {
    const run = withKnack()
    const foe = putFoe(run, 100)
    swing(run)
    swing(run)
    foe.x = run.hero.x + 900
    expect(ring(run)).toBe(0)
  })
})

describe("the librarian's shush", () => {
  it("brings a spell for whoever has none, and leaves one that is there", () => {
    const run = fieldWith([])
    run.spell = null
    giveFind(run, "librariansShush")
    const names = [run.spell].map((spell: Run["spell"]) => spell?.name)
    expect(names).not.toContain(undefined)
    expect(run.unread).not.toContain(names[0])

    const other = fieldWith([])
    other.spell = { name: "springCabbage", effort: 3 }
    giveFind(other, "librariansShush")
    expect(other.spell).toEqual({ name: "springCabbage", effort: 3 })
  })

  it("has all be still when a spell is cast, and drops their shots", () => {
    const run = fieldWith(["librariansShush"])
    run.spell = { name: "springCabbage", effort: 1000 }
    const foe = putFoe(run, 400, { isStill: false })
    const boss = putFoe(run, -400, { kind: "moonbob" })
    const shot = { size: 30, damage: 10, gravity: 0, vx: -1, vy: 0 }
    const { x, y } = run.hero
    launch(run, { look: "blot", x: x + 300, y: y - 300, ...shot })
    play(run, { conjure: true }, 2)
    expect(foe.heldSteps).toBeGreaterThan(boss.heldSteps)
    expect(boss.heldSteps).toBeGreaterThan(0)
    expect(run.shots.filter(({ isFriendly }) => !isFriendly)).toHaveLength(0)
    playUntil(run, () => foe.heldSteps === 0)
  })

  it("lets a chick be, as somebody still plays with it", () => {
    const run = fieldWith(["librariansShush"])
    run.spell = { name: "springCabbage", effort: 1000 }
    const { id: by } = putFoe(run, 400, { kind: "battledore" })
    const { x, y } = run.hero
    const chick = { size: 30, damage: 10, gravity: 0, vx: 0, vy: 0, by }
    launch(run, { look: "chick", x: x + 300, y: y - 300, ...chick })
    play(run, { conjure: true }, 2)
    expect(run.shots.some(({ look }) => look === "chick")).toBe(true)
  })
})

describe("a ghost in the removal trade", () => {
  it("throws chairs when furniture is struck", () => {
    const run = fieldWith(["movingGhost"])
    const { x, y } = run.hero
    run.rooms[run.at].pieces.push(
      createPiece("twinBells", 900, x + APART, y - BELL_HEIGHT),
    )
    const foe = putFoe(run, 500)
    run.events = []
    swing(run)
    playUntil(run, () => lossOf(foe) > 0, {}, 200)
  })

  it("comes when a jar breaks, but not if nobody is there", () => {
    const run = fieldWith(["movingGhost"])
    putJar(run, 100)
    swing(run)
    play(run, {}, 5)
    expect(run.finds.things).toHaveLength(0)
    const foe = putFoe(run, -400)
    putJar(run, 100)
    hitProp(run, run.rooms[run.at].props[0])
    putJar(run, 100)
    swing(run)
    playUntil(run, () => lossOf(foe) > 0, {}, 100)
    play(run, {}, 100)
    expect(run.finds.things).toHaveLength(0)
  })
})

describe("a table for one", () => {
  const eat = (run: Run) => {
    spillCake(run, run.hero.x, run.hero.y - 40)
    playUntil(run, () => run.rooms[run.at].loot.length === 0)
    play(run, {}, 1)
  }

  it("makes whoever eats without being hungry large and strong", () => {
    const blow = (hunger: number) => {
      const run = fieldWith(["tableForOne"])
      const { reach } = run.stats
      const foe = putFoe(run, 600)
      run.hero.health -= hunger
      play(run, {}, 2)
      eat(run)
      foe.x = run.hero.x + reach * 1.15 + foe.width / 2
      swing(run)
      return { loss: lossOf(foe), run }
    }
    expect(blow(10).loss).toBe(0)
    const { loss, run } = blow(0)
    expect(loss).toBeGreaterThan(0)
    // It lasts only while there is somebody to fight.
    const { count } = findOf("tableForOne")
    const left = count?.(run) ?? 0
    expect(left).toBeGreaterThan(0)
    playUntil(run, () => count?.(run) === 0, {}, 2000)
    play(run, {}, 2)
    expect(run.finds.force).toBe(1)
  })
})
