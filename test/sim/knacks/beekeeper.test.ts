import { once } from "@/test/once"
import { standIn } from "@/test/sim/standIn"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import {
  type Bee,
  type BeekeeperKnack,
  HONEY_STEPS,
  setTask,
} from "@/src/sim/heroes/knacks/bees/bee"
import { SETTLE_STEPS } from "@/src/sim/heroes/knacks/bees/guard"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import type { Stats } from "@/src/sim/stats"
import { putMightIn } from "@/src/sim/strength"
import { upgrades } from "@/src/sim/upgrades"
import { atBoss, play, playUntil, runIn } from "../play"
import { shieldTheButtress } from "@/test/sim/standIn"

shieldTheButtress()

const BEES = 3
const foesOf = (run: Run) => run.rooms[run.at].foes
const isFree = ({ hero }: Run) => hero.move === "free"
const beesOf = (run: Run) => (run.hero.knack as BeekeeperKnack).bees
const isOut = ({ task }: Bee) => task !== "home"
const outOf = (run: Run) => beesOf(run).filter(isOut)

/** Foes that only stand there, and a hero with bees. */
const facing = (floor = "#..@.c...........#", stats: Partial<Stats> = {}) => {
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
      heir: { name: "Wren", hero: "beekeeper", quirk: "storyteller" },
      stats: {
        ...heroes.beekeeper.stats,
        bees: BEES,
        beeDamage: 1,
        damage: 1,
        ...stats,
      },
    },
  )
  run.hero.safeSteps = 10_000
  for (const foe of foesOf(run)) {
    foe.health = 1000
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const knackOf = (run: Run) => run.hero.knack as BeekeeperKnack
/** Points at somebody, and waits until she can do so again. */
const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, () => knackOf(run).rest === 0),
]
/** What happened. What the bees did goes by its own name. */
const typesOf = (events: ReturnType<typeof play>) =>
  events.map((event) => (event.type === "knack" ? event.what : event.type))
/** Has a bee on the first foe. */
const withBeeOn = (run: Run) => {
  swing(run)
  playUntil(run, () => beesOf(run).some(({ task }) => task === "sting"))
  return foesOf(run)[0]
}

describe("bees", () => {
  it("fly around their keeper", () => {
    const run = facing("#..@.............#")
    play(run, { right: true }, 60)
    expect(beesOf(run)).toHaveLength(BEES)
    for (const bee of beesOf(run)) {
      const away = Math.hypot(bee.x - run.hero.x, bee.y - run.hero.y)
      expect(away).toBeLessThan(3 * run.hero.height)
    }
  })

  it("leave one by one, with each stroke, for the foe that it points at", () => {
    const run = facing()
    expect(outOf(run)).toHaveLength(0)
    for (const count of [1, 2]) {
      swing(run)
      expect(outOf(run)).toHaveLength(count)
      expect(outOf(run)[count - 1].foe).toBe(foesOf(run)[0].id)
    }
  })

  it("stay with their keeper when her dipper touches nobody", () => {
    const run = facing("#......@....c....#")
    swing(run)
    expect(outOf(run)).toHaveLength(0)
  })

  it("are sent up, down or behind it with the arrows", () => {
    const run = facing("#......@.c.......#")
    const above = createFoe("moonbob", 70, run.hero.x + 30, run.hero.y - 150)
    foesOf(run).push(above)
    play(run, { up: true, attack: true }, 1)
    playUntil(run, () => knackOf(run).rest === 0)
    expect(outOf(run)[0].foe).toBe(above.id)
    play(run, { right: true, attack: true }, 1)
    expect(beesOf(run)[1].foe).toBe(foesOf(run)[0].id)
  })

  it("all go for another foe that is pointed at", () => {
    const run = facing("#....c.@.c.......#")
    const [left, right] = foesOf(run)
    swing(run)
    swing(run)
    expect(outOf(run).every(({ foe }) => foe === right.id)).toBe(true)
    playUntil(run, ({ hero }) => hero.swings === 3, {
      left: true,
      attack: true,
    })
    expect(outOf(run).map(({ foe }) => foe)).toEqual([
      left.id,
      left.id,
      left.id,
    ])
  })

  it("leave while their keeper runs on, who never stands still for a stroke", () => {
    const run = facing("#......@.........#")
    const foe = standIn(
      createFoe("candleback", 70, run.hero.x + 120, run.hero.y),
    )
    foe.health = 1000
    foesOf(run).push(foe)
    play(run, { right: true }, 10)
    const { vx } = run.hero
    play(run, { right: true, attack: true }, 1)
    expect(outOf(run)).toHaveLength(1)
    expect(run.hero.move).toBe("free")
    expect(run.hero.vx).toBeGreaterThanOrEqual(vx)
  })

  it("aren't needed for what flies at her: her dipper bats it away", () => {
    const run = facing("#..@.............#")
    const { x, y } = run.hero
    const at = { x: x + 260, y: y - 50, vx: -9, vy: 0 }
    launch(run, { look: "blot", size: 30, damage: 9, gravity: 0, ...at })
    play(run, {}, 14)
    play(run, { attack: true }, 12)
    expect(run.shots).toHaveLength(0)
    expect(outOf(run)).toHaveLength(0)
    expect(beesOf(run).every(({ task }) => task === "home")).toBe(true)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("leave jars, chests and levers to her dipper", () => {
    const run = facing("#..@c............#")
    const { x, y } = run.hero
    const jar = { kind: "jar", id: 999, x: x + CELL, y, hits: 9 } as const
    run.rooms[run.at].props = [{ ...jar }]
    swing(run)
    expect(run.rooms[run.at].props[0].hits).toBe(8)
    expect(knackOf(run).rest).toBe(0)
  })

  it("don't keep her from plunging, as all can", () => {
    const run = facing("#..@.............#")
    Object.assign(run.hero, { y: run.hero.y - 3 * CELL, isGrounded: false })
    play(run, { down: true, attack: true }, 1)
    expect(run.hero.move).toBe("plunge")
  })

  it("leave one after the other for as long as she holds the key", () => {
    const run = facing()
    foesOf(run)[0].health = 1e6
    playUntil(run, () => outOf(run).length === BEES, { attack: true }, 120)
  })

  it("go after the same foe as the others, while she runs from it", () => {
    const run = facing("#......@.c.......#")
    swing(run)
    play(run, { left: true }, 5)
    play(run, { left: true, attack: true }, 1)
    expect(outOf(run)).toHaveLength(2)
    expect(outOf(run)[1].foe).toBe(foesOf(run)[0].id)
  })

  it("are home again once there is no honey left", () => {
    const run = facing()
    withBeeOn(run)
    const { step } = run
    playUntil(run, () => outOf(run).length === 0)
    expect(run.step - step).toBeLessThanOrEqual(HONEY_STEPS)
  })

  it("leave a foe as soon as she has gone too far from it", () => {
    const run = facing("#...........@.c..#")
    withBeeOn(run)
    playUntil(run, ({ hero }) => hero.x < 3 * CELL, { left: true })
    playUntil(run, () => outOf(run).length === 0, {}, 60)
    const { health } = foesOf(run)[0]
    play(run, {}, 100)
    expect(foesOf(run)[0].health).toBe(health)
  })

  it("are not kept off by a shield", () => {
    const run = facing("#..@.g...........#")
    const [foe] = foesOf(run)
    foe.mood = "idle"
    const { health } = foe
    swing(run)
    playUntil(run, () => foe.health < health)
  })

  it("sting by themselves, without a stop, and then go home", () => {
    const run = facing()
    const foe = withBeeOn(run)
    play(run, {}, 10)
    foe.stunSteps = 0
    const { health } = foe
    const events = playUntil(run, () => outOf(run).length === 0)
    expect(foe.health).toBeLessThan(health)
    expect(foe.stunSteps).toBe(0)
    expect(typesOf(events)).toContain("sting")
    expect(typesOf(events)).not.toContain("foeHit")
  })

  it("go on to the next one with honey on when theirs has fallen", () => {
    const run = facing("#..@.cc..........#")
    const [first, second] = foesOf(run)
    swing(run)
    first.health = 1
    playUntil(run, () => !foesOf(run).includes(first))
    playUntil(run, () => beesOf(run).some(({ foe }) => foe === second.id))
    const { health } = second
    playUntil(run, () => second.health < health)
  })

  it("fell a foe, which counts as any other", () => {
    const run = facing()
    const foe = withBeeOn(run)
    foe.health = 1
    const events = playUntil(run, () => foesOf(run).length === 0)
    expect(typesOf(events)).toContain("foeFell")
    expect(run.rooms[run.at].fallen).toHaveLength(1)
  })

  /** The foe is up in the air, over its keeper. */
  const lifted = (run: Run) => {
    const foe = withBeeOn(run)
    const events = play(run, { spell: true }, 40)
    expect(typesOf(events)).toContain("lift")
    return foe
  }

  describe("that lift a foe", () => {
    it("carry it over their keeper for as long as the key is held", () => {
      const run = facing()
      const foe = lifted(run)
      expect(foe.y).toBeLessThan(run.hero.y - run.hero.height / 2)
      expect(foe.isGrounded).toBe(false)
      const { x } = foe
      play(run, { spell: true, right: true }, 25)
      expect(foe.x).toBeGreaterThan(x + 80)
    })

    it("hold it higher or lower, as the arrows say", () => {
      const heightWith = (keys: Partial<Input>) => {
        const run = facing("#..@.b...........#")
        const foe = lifted(run)
        play(run, { spell: true, ...keys }, 25)
        return run.hero.y - foe.y
      }
      expect(heightWith({ up: true })).toBeGreaterThan(heightWith({}) + 20)
      expect(heightWith({ down: true })).toBeLessThan(heightWith({}) - 20)
    })

    it("keep it from doing anything, also to who runs into it", () => {
      const run = facing()
      const foe = lifted(run)
      run.hero.safeSteps = 0
      const { health } = run.hero
      run.hero.x = foe.x
      run.hero.y = foe.y
      play(run, { spell: true }, 3)
      expect(run.hero.health).toBe(health)
      expect(foe.mood).toBe("rest")
    })

    it("fling it when the key is let go, and it hits whoever is there", () => {
      const run = facing("#...@.c...c......#")
      const [, other] = foesOf(run)
      const foe = lifted(run)
      foesOf(run).push(foesOf(run).shift()!)
      other.x = run.hero.x + 5 * CELL
      const before = [foe.health, other.health]
      const events = play(run, { right: true }, 40)
      expect(typesOf(events)).toContain("fling")
      expect(typesOf(events)).toContain("crash")
      expect(foe.health).toBeLessThan(before[0])
      expect(other.health).toBeLessThan(before[1])
    })

    it("never bring it higher than their keeper gets herself", () => {
      const run = runIn(
        `
##################
#................#
#................#
#................#
#................#
#................#
#................#
#................#
#................#
#..@.c...........#
##################
`,
        {
          heir: { name: "Wren", hero: "beekeeper", quirk: "storyteller" },
          stats: { bees: 3, beeDamage: 1 },
        },
      )
      const [foe] = foesOf(run)
      foe.health = 1000
      play(run, {}, 1)
      Object.assign(beesOf(run)[0], { task: "sting", foe: foe.id, stings: 9 })
      let highest = run.hero.y
      const watch = () => {
        highest = Math.min(highest, foe.y)
        return false
      }
      play(run, { spell: true, up: true }, 60, watch)
      play(run, { up: true }, 60, watch)
      expect(run.hero.y - highest).toBeGreaterThan(2 * CELL)
      expect(run.hero.y - highest).toBeLessThan(5 * CELL)
    })

    it("hit those who stand next to where it comes down", () => {
      const run = facing("#...@.c...c......#")
      const [, other] = foesOf(run)
      const foe = lifted(run)
      other.x = run.hero.x + 10 * CELL
      play(run, {}, 1)
      playUntil(run, () => foe.y > run.hero.y - foe.height / 2)
      other.x = foe.x + foe.width + 40
      const { health } = other
      play(run, {}, 10)
      expect(other.health).toBeLessThan(health)
    })

    it("fling it after a tap as well", () => {
      const run = facing()
      const foe = withBeeOn(run)
      const { health } = foe
      const events = [
        ...play(run, { spell: true }, 1),
        ...playUntil(run, ({ events: now }) => typesOf(now).includes("crash")),
      ]
      expect(typesOf(events)).toContain("fling")
      expect(foe.health).toBeLessThan(health)
    })

    it("fling it harder the more of them there are", () => {
      const lossWith = (bees: number) => {
        const run = facing(undefined, { bees })
        const foe = lifted(run)
        const { health } = foe
        play(run, {}, 40)
        return health - foe.health
      }
      expect(lossWith(5)).toBeGreaterThan(lossWith(1))
    })

    it("grow tired, and drop it", () => {
      const run = facing()
      const foe = lifted(run)
      playUntil(run, () => foe.isGrounded, { spell: true }, 300)
      expect(outOf(run).length).toBe(0)
    })

    it("have it stop what flies at their keeper", () => {
      const run = facing()
      const foe = lifted(run)
      play(run, { spell: true, down: true }, 25)
      const { health } = foe
      const at = { x: foe.x, y: foe.y - 10, vx: -1, vy: 0 }
      launch(run, { look: "blot", size: 40, damage: 9, gravity: 0, ...at })
      play(run, { spell: true, down: true }, 3)
      expect(run.shots).toHaveLength(0)
      expect(foe.health).toBeLessThan(health)
    })

    it("let go of it when their keeper is hurt", () => {
      const run = facing()
      const foe = lifted(run)
      run.hero.safeSteps = 0
      hurtHero(run, 1, run.hero.x + 1)
      playUntil(run, () => foe.isGrounded, { spell: true }, 60)
    })

    it("get it past its own shield", () => {
      const run = facing("#..@.g...........#")
      const [foe] = foesOf(run)
      const { health } = foe
      foe.stunSteps = 0
      withBeeOn(run)
      foe.mood = "idle"
      const stung = foe.health
      play(run, { spell: true }, 40)
      play(run, {}, 40)
      expect(stung).toBeLessThanOrEqual(health)
      expect(stung - foe.health).toBeGreaterThan(5)
    })
  })

  describe("that are at home", () => {
    const hit = (run: Run) => {
      run.hero.safeSteps = 0
      hurtHero(run, 9, run.hero.x + 1)
      return typesOf(run.events)
    }
    const areDown = (run: Run) =>
      beesOf(run).filter(({ task }) => task === "down").length

    it("take a blow for their keeper, which three of them pay for", () => {
      const run = facing(undefined, { bees: 5 })
      play(run, {}, SETTLE_STEPS + 1)
      const { health } = run.hero
      expect(hit(run)).toContain("guard")
      expect(run.hero.health).toBe(health)
      expect(areDown(run)).toBe(3)
      hit(run)
      expect(areDown(run)).toBe(3)
      expect(run.hero.health).toBeLessThan(health)
    })

    it("can't before they have settled with her", () => {
      const run = facing(undefined, { bees: 5 })
      play(run, {}, SETTLE_STEPS + 1)
      withBeeOn(run)
      // Most of them are with her, and have been all along.
      expect(hit(run)).toContain("guard")
      for (const bee of beesOf(run)) setTask(bee, "home")
      const { health } = run.hero
      hit(run)
      expect(run.hero.health).toBeLessThan(health)
    })

    it("are no wall yet for the next blow, if she picks them up at once", () => {
      const run = facing(undefined, { bees: 5 })
      play(run, {}, SETTLE_STEPS + 1)
      expect(hit(run)).toContain("guard")
      run.freeze = 0
      play(run, {}, 20)
      for (const bee of beesOf(run))
        Object.assign(bee, { x: run.hero.x, y: run.hero.y })
      play(run, {}, 2)
      expect(areDown(run)).toBe(0)
      // So soon a lord strikes again.
      play(run, {}, STEPS_PER_SECOND / 2 + 5)
      const { health } = run.hero
      hit(run)
      expect(run.hero.health).toBeLessThan(health)
    })

    it("stay settled whenever she calls, as they are there", () => {
      const run = facing("#..@.............#", { bees: 5 })
      for (let i = 0; i < SETTLE_STEPS; i += 1) {
        play(run, { spell: i % 2 === 0 }, 2)
      }
      expect(hit(run)).toContain("guard")
    })

    it("can't when fewer than three are left", () => {
      const run = facing(undefined, { bees: 3 })
      play(run, {}, SETTLE_STEPS + 1)
      withBeeOn(run)
      const { health } = run.hero
      hit(run)
      expect(run.hero.health).toBeLessThan(health)
      expect(outOf(run)).toHaveLength(1)
    })

    it("don't keep it from spikes", () => {
      const run = facing()
      play(run, {}, 1)
      const { health } = run.hero
      run.hero.safeSteps = 0
      hurtHero(run, 9, run.hero.x, "spikes")
      expect(run.hero.health).toBeLessThan(health)
    })

    it("lie on the floor until their keeper picks them up", () => {
      const run = facing("#......@.........#")
      play(run, {}, SETTLE_STEPS + 1)
      hit(run)
      run.freeze = 0
      play(run, {}, 40)
      const down = beesOf(run).filter(({ task }) => task === "down")
      expect(down.length).toBeGreaterThan(0)
      for (const bee of down) {
        expect(Math.abs(bee.y - run.hero.y)).toBeLessThan(CELL / 2)
      }
      run.hero.x = down[0].x
      expect(typesOf(play(run, {}, 2))).toContain("picked")
      expect(areDown(run)).toBeLessThan(down.length)
    })

    it("get up by themselves in the end", () => {
      const run = facing("#......@.........#")
      play(run, {}, SETTLE_STEPS + 1)
      hit(run)
      run.freeze = 0
      expect(areDown(run)).toBeGreaterThan(0)
      play(run, {}, 5)
      run.hero.x += 6 * CELL
      playUntil(run, () => areDown(run) === 0, {}, 900)
    })

    it("carry their keeper on after a dash, for as long as its key is held", () => {
      const run = facing("#..@.............#")
      const { x, y } = run.hero
      const events = play(run, { dash: true, up: true, right: true }, 30)
      expect(typesOf(events)).toContain("carry")
      expect(run.hero.move).toBe("knack")
      expect(run.hero.y).toBeLessThan(y - 60)
      expect(run.hero.x).toBeGreaterThan(x + 200)
      play(run, {}, 1)
      expect(run.hero.move).toBe("free")
    })

    it("lift her over a foe that is only a few steps away", () => {
      const run = facing("#..@...c.........#")
      run.hero.safeSteps = 0
      const { health } = run.hero
      const [foe] = foesOf(run)
      play(run, { dash: true, up: true, right: true }, 14)
      playUntil(run, ({ hero }) => hero.x > foe.x + 2 * CELL, {
        dash: true,
        right: true,
      })
      expect(run.hero.health).toBe(health)
      expect(areDown(run)).toBe(0)
    })

    it("guard her in the air as well, and drop her for it", () => {
      const run = facing("#..@.............#")
      play(run, {}, SETTLE_STEPS + 1)
      play(run, { dash: true, up: true }, 20)
      expect(run.hero.move).toBe("knack")
      expect(hit(run)).toContain("guard")
      expect(areDown(run)).toBe(3)
      expect(run.hero.move).toBe("free")
    })

    it("grow tired of it, the sooner the fewer they are", () => {
      const flightOf = (bees: number) => {
        const run = facing("#..@.............#", { bees })
        play(run, {}, 1)
        play(run, { dash: true, up: true }, 12)
        const from = run.step
        playUntil(run, isFree, { dash: true, up: true }, 300)
        return run.step - from
      }
      expect(flightOf(5)).toBeGreaterThan(flightOf(1))
    })

    it("don't lift it again before it has stood", () => {
      const run = facing("#..@.............#")
      play(run, { dash: true, up: true }, 40)
      play(run, {}, 3)
      expect(run.hero.isGrounded).toBe(false)
      const { x } = run.hero
      play(run, { dash: true }, 3)
      expect(run.hero.x).toBe(x)
    })

    it("leave her in the air for a foe, until none is left to carry her", () => {
      const run = facing("#..@.c...........#")
      const [foe] = foesOf(run)
      foe.health = 1e6
      const fly = { dash: true, up: true }
      play(run, fly, 8)
      Object.assign(foe, { y: run.hero.y - 4 * CELL, x: run.hero.x })
      play(run, { ...fly, attack: true }, 1)
      expect(outOf(run).filter(({ task }) => task === "out")).toHaveLength(1)
      expect(run.hero.move).toBe("knack")
      playUntil(run, isFree, { ...fly, attack: true }, 60)
      expect(outOf(run).every(({ task }) => task !== "carry")).toBe(true)
    })

    it("whirl about her as they take her up, so nothing gets at her", () => {
      const run = facing("#..@.............#")
      const { health } = run.hero
      play(run, { dash: true }, 3)
      expect(hit(run)).not.toContain("guard")
      expect(run.hero.health).toBe(health)
      expect(areDown(run)).toBe(0)
      play(run, { dash: true }, SETTLE_STEPS)
      hit(run)
      expect(areDown(run)).toBeGreaterThan(0)
    })

    it("have her off the ground at once", () => {
      const run = facing("#..@.............#")
      const { y } = run.hero
      play(run, { dash: true }, 3)
      expect(run.hero.y).toBeLessThan(y)
      expect(run.hero.move).toBe("knack")
    })

    it("put out what flies at it as they carry it", () => {
      const run = facing("#..@.............#")
      play(run, { dash: true, up: true }, 20)
      const { x, y, height } = run.hero
      const at = { x, y: y - height - 14, vx: 0, vy: 0 }
      launch(run, { look: "blot", size: 60, damage: 9, gravity: 0, ...at })
      play(run, { dash: true, up: true }, 3)
      expect(run.shots).toHaveLength(0)
    })
  })

  it("drop a foe to carry their keeper, if none is home", () => {
    const run = facing()
    play(run, {}, 1)
    playUntil(run, () => outOf(run).length === BEES, { attack: true })
    playUntil(run, ({ hero }) => hero.move === "knack", { dash: true }, 12)
    expect(beesOf(run).filter(({ task }) => task === "carry")).toHaveLength(1)
  })

  it("leave their keeper with a short dash when all of them lie there", () => {
    const wayWith = (areDown: boolean) => {
      const run = facing("#..@.............#")
      play(run, {}, 1)
      if (areDown) {
        for (const bee of beesOf(run)) Object.assign(bee, { task: "down" })
      }
      const { x } = run.hero
      play(run, { dash: true }, 1)
      playUntil(run, isFree, {}, 60)
      return run.hero.x - x
    }
    expect(wayWith(true)).toBeLessThan(wayWith(false) * 0.8)
  })

  describe("that are called from a foe too heavy to lift", () => {
    const calledBy = (bees: number) => {
      const run = facing("#..@.X...........#")
      const [boss] = foesOf(run)
      play(run, {}, 1)
      knackOf(run).honey[boss.id] = run.step + HONEY_STEPS
      for (const bee of beesOf(run).slice(0, bees)) {
        Object.assign(bee, { task: "sting", foe: boss.id })
      }
      const { health } = boss
      const events = play(run, { spell: true }, 1)
      const atOnce = health - boss.health
      events.push(...playUntil(run, () => knackOf(run).swoop === null))
      return { run, events, atOnce, lost: health - boss.health }
    }

    it("rise first, and then strike as one", () => {
      const { events, atOnce, lost } = calledBy(3)
      expect(atOnce).toBe(0)
      expect(lost).toBeGreaterThan(0)
      const hits = typesOf(events).filter((type) => type === "foeHit")
      expect(hits).toHaveLength(1)
    })

    it("strike the harder the more of them there are", () => {
      expect(calledBy(3).lost).toBeCloseTo(3 * calledBy(1).lost)
    })

    it("are home again with that", () => {
      const { run } = calledBy(3)
      expect(outOf(run)).toHaveLength(0)
    })

    it("guard her as soon as they are", () => {
      const { run } = calledBy(3)
      const { health } = run.hero
      run.hero.safeSteps = 0
      hurtHero(run, 9, run.hero.x + 1)
      expect(run.hero.health).toBe(health)
    })
  })

  it("come along into the next room", () => {
    const run = facing()
    withBeeOn(run)
    enterRoom(run, run.castle.boss, 0)
    expect(outOf(run)).toHaveLength(0)
    for (const bee of beesOf(run)) {
      expect(Math.abs(bee.x - run.hero.x)).toBeLessThan(run.hero.height)
      expect(bee.wasX).toBe(bee.x)
    }
  })

  it("leave a foe behind that they carry, when their keeper goes", () => {
    const run = facing()
    lifted(run)
    enterRoom(run, run.castle.boss, 0)
    play(run, { spell: true }, 3)
    expect(outOf(run)).toHaveLength(0)
    expect(foesOf(run).every(({ stunSteps }) => stunSteps === 0)).toBe(true)
  })

  it("sting harder with a whetstone", () => {
    const { stats } = facing()
    const { beeDamage } = stats
    upgrades.whetstone.change?.(stats, 1)
    putMightIn(stats)
    expect(stats.beeDamage).toBeGreaterThan(beeDamage)
  })
})

describe("a keeper who stays at the far wall and only sends bees", () => {
  const isWon = (room: RoomName, seed: number) => {
    const heir = { name: "Wren", hero: "beekeeper", quirk: "storyteller" }
    const run = atBoss(room, {
      seed,
      heir: heir as Run["heir"],
      stats: heroes.beekeeper.stats,
    })
    const middle = (run.rooms[run.at].grid[0].length * CELL) / 2
    for (let i = 0; i < 90 * STEPS_PER_SECOND && !run.ending; i += 1) {
      const [foe] = run.rooms[run.at].foes
      const wall = foe.x > middle ? 2 * CELL : 2 * middle - 2 * CELL
      const way = wall - run.hero.x
      const isThere = Math.abs(way) < CELL
      const ahead = isThere ? foe.x - run.hero.x : way
      const isTurned = isThere && ahead * run.hero.facing > 0
      const keys = {
        right: ahead > 0 && !isTurned,
        left: ahead < 0 && !isTurned,
      }
      play(run, { ...keys, attack: true }, 1)
    }
    return run.ending === "won"
  }

  // Some lords come to her, and then she strikes them in passing: now and then that is enough.
  describe.each(["bellChamber", "organLoft", "dryingLoft"] as const)(
    "in the %s",
    (room) => {
      const THIRDS = [0, 1, 2]
      const winsOf = once(
        (third: number) =>
          [1, 2, 3].filter((seed) => isWon(room, third * 3 + seed)).length,
      )
      it.each(THIRDS)("plays three fights to the end: %i", (third) => {
        expect(winsOf(third)).toBeLessThanOrEqual(3)
      })
      it("loses more often than she wins", () => {
        const won = THIRDS.reduce((sum, third) => sum + winsOf(third), 0)
        expect(won).toBeLessThan((THIRDS.length * 3) / 2)
      })
    },
  )
})
