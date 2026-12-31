import { describe, expect, it } from "vitest"
import type { Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { sendHome } from "@/src/sim/stepFoes"
import { CALM_STEPS } from "@/src/sim/tricks"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Input } from "@/src/sim/input"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { play, playUntil, runIn } from "./play"
import { apart, EMPTY, HALL, lostBy, wield } from "./weapons/wield"

/*
 * What the upgrades do that change how one fights, and not only numbers.
 */

const foesOf = (run: Run) => run.rooms[run.at].foes
const isFree = ({ hero }: Run) => hero.move === "free"
const typesOf = (events: ReturnType<typeof play>) =>
  events.map(({ type }) => type)

type Outfit = Readonly<{ hero?: HeroName; level?: number; floor?: string }>

/** A run with an upgrade, among foes that do nothing. */
const wearing = (
  name: UpgradeName,
  { hero = "bellguard", level = 1, floor = "#......@.......#" }: Outfit = {},
): Run => {
  const heir: Heir = { name: "Wren", hero, quirk: "storyteller" }
  const run = runIn(
    `
################
#..............#
#..............#
#..............#
#..............#
#..............#
#..............#
${floor}
################
`,
    { heir, stats: statsOf(heir, { [name]: level }) },
  )
  for (const foe of foesOf(run)) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}

describe("the spare egg", () => {
  const fall = (run: Run) => {
    run.hero.safeSteps = 0
    hurtHero(run, 10_000, 0)
  }

  it("hatches where the hero would fall, once in a run", () => {
    const run = wearing("spareEgg")
    fall(run)
    expect(run.ending).toBe(null)
    expect(run.hero.health).toBeGreaterThan(0)
    expect(run.hero.health).toBeLessThan(run.stats.health)
    expect(typesOf(run.events)).toContain("hatch")
    // What felled the hero can't do so again at once.
    expect(hurtHero(run, 10_000, 0)).toBe(false)
    fall(run)
    expect(run.ending).toBe("fallen")
  })

  it("has more health in it at the next level", () => {
    const healthAfter = (level: number) => {
      const run = wearing("spareEgg", { level })
      fall(run)
      return run.hero.health
    }
    expect(healthAfter(2)).toBeGreaterThan(healthAfter(1))
  })
})

describe("the miller's sourdough spine", () => {
  const hitWhile = (level: number, keys: Parameters<typeof play>[1]) => {
    const run = wearing("sourdoughSpine", { hero: "miller", level })
    play(run, keys, 3)
    const { health } = run.hero
    expect(hurtHero(run, 40, 0)).toBe(true)
    return { run, lost: health - run.hero.health }
  }

  it("lets no hit stop a swing, and makes it cost less", () => {
    const { run, lost } = hitWhile(1, { attack: true })
    expect(run.hero.move).toBe("swing")
    expect(run.hero.vy).toBe(0)
    expect(lost).toBeLessThan(40)
    expect(hitWhile(2, { attack: true }).lost).toBeLessThan(lost)
  })

  it("does nothing while the stone is still", () => {
    const { run, lost } = hitWhile(1, {})
    expect(run.hero.move).toBe("hurt")
    expect(lost).toBe(40)
  })
})

describe("the bellguard's helm that answers", () => {
  const FLOOR = "#....c.@.c....c#"
  const hit = (run: Run, damage = 5) => {
    hurtHero(run, damage, 0)
    return playUntil(run, isFree)
  }

  it("rings back at all foes that are near when the hero is hit", () => {
    const run = wearing("politeHelm", { floor: FLOOR })
    const [left, right, far] = foesOf(run)
    const [{ health }] = [left]
    expect(typesOf(hit(run))).toContain("helm")
    expect(left.health).toBeLessThan(health)
    expect(right.health).toBeLessThan(health)
    expect(far.health).toBe(health)
    // Both are thrown away from the hero.
    expect(left.x).toBeLessThan(left.homeX)
    expect(right.x).toBeGreaterThan(right.homeX)
  })

  it("keeps quiet if nothing got through to the hero", () => {
    const run = wearing("politeHelm", { floor: FLOOR })
    run.hero.moths = 1
    expect(typesOf(hit(run))).not.toContain("helm")
  })
})

describe("the bramble garters", () => {
  /** Dashes through two foes, with nothing that could hurt the hero. */
  const dashThrough = (level: number) => {
    const run = wearing("brambleGarters", { level, floor: "#..@.c..c......#" })
    // A dash that hits nobody by itself.
    Object.assign(run.stats, { dashes: 1, ownDash: null })
    run.hero.safeSteps = 1000
    run.hero.dashes = 1
    const events = play(run, { dash: true }, 1)
    return { run, events: [...events, ...playUntil(run, isFree)] }
  }
  const hits = (level: number) =>
    dashThrough(level).events.flatMap((event) =>
      event.type === "foeHit" ? [event] : [],
    )

  it("hurt each foe that the hero dashes through, once", () => {
    const ids = hits(1).map(({ foe }) => foe)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    expect(hits(0)).toEqual([])
  })

  it("hurt more at each level", () => {
    for (let level = 2; level <= upgrades.brambleGarters.levels; level += 1) {
      expect(hits(level)[0].damage).toBeGreaterThan(hits(level - 1)[0].damage)
    }
  })

  it("don't stop the dash", () => {
    expect(dashThrough(1).run.hero.x).toBe(dashThrough(0).run.hero.x)
  })
})

describe("the careless match", () => {
  const flamesOf = ({ shots }: Run) =>
    shots.filter(({ look }) => look === "flame")
  /** Lets the hero plunge to the floor from where it is. */
  const plungeIn = (floor: string, level = 1) => {
    const run = wearing("carelessMatch", { level, floor })
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, {}, 1)
    play(run, { down: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.isGrounded)
    return run
  }

  it("lights the floor on both sides of where a plunge lands", () => {
    const run = plungeIn("#......@.......#")
    const sides = flamesOf(run).map(({ x }) => Math.sign(x - run.hero.x))
    expect(sides.toSorted()).toEqual([-1, 1])
    expect(flamesOf(plungeIn("#......@.......#", 2)).length).toBeGreaterThan(2)
    expect(flamesOf(plungeIn("#......@.......#", 0))).toEqual([])
  })

  it("burns whoever comes to it, and then it is out", () => {
    const run = plungeIn("#......@.....c.#")
    const [foe] = foesOf(run)
    const { health } = foe
    play(run, {}, 30)
    expect(foe.health).toBe(health)
    const [flame] = flamesOf(run).filter(({ x }) => x > run.hero.x)
    foe.x = flame.x
    play(run, {}, 1)
    expect(foe.health).toBeLessThan(health)
    expect(flamesOf(run)).not.toContain(flame)
  })

  it("goes out after a while, and never burns more than one place", () => {
    const run = plungeIn("#......@.......#", 3)
    const before = flamesOf(run)
    run.hero.x += 2 * CELL
    run.hero.y -= 3 * CELL
    run.hero.isGrounded = false
    play(run, {}, 10)
    play(run, { down: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(flamesOf(run).length).toBeGreaterThan(0)
    for (const flame of flamesOf(run)) expect(before).not.toContain(flame)
    playUntil(run, (now) => flamesOf(now).length === 0)
  })

  it("doesn't burn in the air, nor in walls", () => {
    const run = plungeIn("#@.............#", 3)
    expect(flamesOf(run).every(({ x }) => x > CELL)).toBe(true)
    const above = wearing("carelessMatch", { level: 3 })
    const { grid } = above.rooms[above.at]
    const row = above.hero.y / CELL - 2
    const column = Math.floor(above.hero.x / CELL)
    above.rooms[above.at].grid = grid.map((cells, y) =>
      cells.map((cell, x) => (y === row && x === column ? "platform" : cell)),
    )
    above.hero.y -= 4 * CELL
    above.hero.isGrounded = false
    play(above, {}, 1)
    play(above, { down: true, attack: true }, 1)
    playUntil(above, ({ hero }) => hero.isGrounded)
    expect(above.hero.y).toBe(row * CELL)
    expect(flamesOf(above)).toEqual([])
  })
})

describe("the third time that is a charm", () => {
  /** Which of six swings have flown on. */
  const echoes = (level: number) => {
    const run = wearing("thirdCharm", { level })
    return [1, 2, 3, 4, 5, 6].filter(() => {
      play(run, { attack: true }, 1)
      const isOver = (now: Run) => isFree(now) && now.shots.length === 0
      return typesOf(playUntil(run, isOver)).includes("burst")
    })
  }

  it("lets every third swing fly on by itself", () => {
    expect(echoes(1)).toEqual([3, 6])
    expect(echoes(0)).toEqual([])
  })

  it("hits a foe that the sword doesn't reach", () => {
    const run = wearing("thirdCharm", { level: 3, floor: "#..@.....c.....#" })
    const [foe] = foesOf(run)
    const { health } = foe
    run.hero.swings = 2
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    expect(foe.health).toBeLessThan(health)
  })

  it("gets farther at each level", () => {
    const ages = [1, 2, 3].map((level) => {
      const run = wearing("thirdCharm", { level, floor: "#.@............#" })
      run.hero.swings = 2
      play(run, { attack: true }, 1)
      playUntil(run, ({ shots }) => shots.length > 0)
      const [echo] = run.shots
      playUntil(run, ({ shots }) => shots.length === 0)
      return echo.age
    })
    expect(ages).toEqual(ages.toSorted((a, b) => a - b))
    expect(new Set(ages).size).toBe(3)
  })
})

describe("the jar with a loose lid", () => {
  const flies = ({ shots }: Run) =>
    shots.filter(({ look }) => look === "firefly")
  /** How many come out of the jar with each of these swings. */
  const swingFor = (run: Run, swings: number) =>
    Array.from({ length: swings }, () => {
      run.shots = []
      play(run, { attack: true }, 1)
      playUntil(run, isFree)
      return flies(run).length
    })
  const FAR = "#.@..........c.#"

  it("lets fireflies out by itself, now and then as the hero swings", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const run = wearing("fireflyJar", { hero, floor: FAR })
      // Some heroes hit from afar as well.
      for (const foe of run.rooms[run.at].foes) foe.health = 10_000
      const [first, ...others] = swingFor(run, 12)
      expect(first, hero).toBe(1)
      expect(others, hero).toContain(0)
      expect(others, hero).toContain(1)
    }
    const [more] = swingFor(wearing("fireflyJar", { level: 3, floor: FAR }), 1)
    expect(more).toBe(3)
  })

  it("needs no key, and leaves that of the fireflies alone", () => {
    const run = wearing("fireflyJar", { floor: FAR })
    play(run, { spell: true }, 5)
    expect(run.shots).toHaveLength(0)
    const cast = (level: number) => {
      const witch = wearing("fireflyJar", {
        hero: "foxglove",
        level,
        floor: FAR,
      })
      play(witch, { spell: true }, 1)
      return flies(witch).length
    }
    expect(cast(1)).toBe(cast(0))
  })

  it("keeps them in while there is nobody to fly to", () => {
    expect(swingFor(wearing("fireflyJar"), 5)).not.toContain(1)
  })

  it("lets out no more of them by a faster weapon", () => {
    const count = (weapon: WeaponName) => {
      const run = wield(weapon, HALL, { levels: { fireflyJar: 1 } })
      apart(run, 12 * CELL)
      const events = play(run, { attack: true }, 600)
      return typesOf(events).filter((type) => type === "stray").length
    }
    expect(count("woodpecker")).toBeGreaterThan(1)
    expect(count("woodpecker")).toBeLessThan(10)
  })
})

describe("the witch's second helpings", () => {
  /** Sends one firefly to the right, and tells which foes it has hit. */
  const send = (level: number) => {
    const run = wearing("secondHelpings", {
      hero: "foxglove",
      level,
      floor: "#..@...c..c..c.#",
    })
    // Her knack sends them out in its own way.
    run.hero.knack = null
    run.stats.fireflies = 1
    const events = play(run, { spell: true }, 1)
    events.push(...playUntil(run, ({ shots }) => shots.length === 0))
    return events.flatMap((event) =>
      event.type === "foeHit" ? [event.foe] : [],
    )
  }

  it("send a firefly on from one foe to the next, but never back", () => {
    expect(send(0)).toHaveLength(1)
    expect(new Set(send(1)).size).toBe(2)
    expect(new Set(send(2)).size).toBe(3)
    expect(send(2)).toHaveLength(3)
  })
})

describe("grandmother's long look", () => {
  const FLOOR = "#..@..c........#"
  const thrust = (level: number, stillFor: number, keys = {}) => {
    const run = wearing("longLook", {
      hero: "grandmother",
      level,
      floor: FLOOR,
    })
    const waited = play(run, keys, stillFor)
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, isFree))
    const [hit] = events.flatMap((event) =>
      event.type === "foeHit" ? [event] : [],
    )
    return { run, waited, damage: hit?.damage }
  }

  it("makes the thrust after a moment of standing still much harder", () => {
    const { waited, damage } = thrust(1, CALM_STEPS + 1)
    const plain = thrust(1, 1).damage
    expect(damage).toBeGreaterThan(2 * plain)
    // It is told once, so that one knows when.
    expect(typesOf(waited).filter((type) => type === "calm")).toHaveLength(1)
    expect(thrust(2, CALM_STEPS + 1).damage).toBeGreaterThan(damage)
    expect(thrust(0, CALM_STEPS + 1).damage).toBe(plain)
  })

  it("is over after that thrust, and whenever she walks", () => {
    const { run, damage } = thrust(1, CALM_STEPS + 1)
    const [foe] = foesOf(run)
    foe.x = run.hero.x + 2 * CELL
    const again = play(run, { attack: true }, 1)
    again.push(...playUntil(run, isFree))
    const [hit] = again.flatMap((event) =>
      event.type === "foeHit" ? [event] : [],
    )
    expect(hit.damage).toBeLessThan(damage)

    const walking = wearing("longLook", { hero: "grandmother", floor: FLOOR })
    play(walking, {}, CALM_STEPS - 1)
    play(walking, { left: true }, 5)
    expect(typesOf(play(walking, {}, 5))).not.toContain("calm")
  })
})

describe("the magpie's hand in somebody else's pocket", () => {
  /** Swings once at a foe that looks this way, and gives back what it cost. */
  const stab = (facing: Direction, level = 1) => {
    const run = wearing("backPocket", {
      hero: "magpie",
      level,
      floor: "#......@.c.....#",
    })
    const [foe] = foesOf(run)
    foe.facing = facing
    const { health } = foe
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    return { run, foe, lost: health - foe.health }
  }
  const coins = ({ rooms, at }: Run) => rooms[at].loot.length

  it("hits a foe harder from behind, and spills its gold", () => {
    const behind = stab(1)
    const before = stab(-1)
    expect(behind.lost).toBeGreaterThan(before.lost)
    expect(coins(behind.run)).toBeGreaterThan(0)
    expect(coins(before.run)).toBe(0)
    expect(stab(1, 2).lost).toBeGreaterThan(behind.lost)
  })

  it("finds each pocket full only once, even by coming back later", () => {
    const { run, foe } = stab(1)
    const had = coins(run)
    const [sent] = sendHome([foe])
    for (const again of [foe, sent]) {
      run.rooms[run.at].foes = [again]
      again.x = run.hero.x + 2 * CELL
      again.facing = 1
      again.health = 1000
      again.mood = "rest"
      again.moodSteps = -10_000
      const spilled = play(run, { attack: true }, 1)
      spilled.push(...playUntil(run, isFree))
      expect(typesOf(spilled)).toContain("foeHit")
      expect(typesOf(spilled)).not.toContain("pocket")
    }
    expect(coins(run)).toBeLessThanOrEqual(had)
  })
})

describe("the upgrades in a hand that holds something it has found", () => {
  const names = Object.keys(weapons) as WeaponName[]
  const flownWith = (
    weapon: WeaponName,
    keys: Partial<Input>,
    steps: number,
  ) => {
    const run = wield(weapon, EMPTY, { levels: { thirdCharm: 1 } })
    run.hero.swings = 2
    play(run, keys, steps)
    playUntil(run, ({ shots }) => shots.length > 0)
    return run.shots[0]
  }

  it("the third swing flies on, whatever is swung", () => {
    for (const name of names) {
      expect(flownWith(name, { attack: true }, 1).look).toBe("charm")
    }
  })

  it("it flies up from a thrust that goes up", () => {
    const { vx, vy } = flownWith("weathercock", { attack: true, up: true }, 1)
    expect(vx).toBe(0)
    expect(vy).toBeLessThan(0)
  })

  it("it hits as hard as the blow that it comes from", () => {
    const quick = flownWith("clapper", { attack: true }, 1)
    const { stats } = wield("clapper", EMPTY)
    const long = stats.windup + stats.chargeSteps + 1
    const held = flownWith("clapper", { attack: true }, long)
    expect(held.damage).toBeGreaterThan(2 * quick.damage)
  })

  it("a pretzel picks a pocket on its way home", () => {
    const run = wield("pretzel", HALL, {
      hero: "magpie",
      levels: { backPocket: 1 },
    })
    const foe = apart(run, 2 * CELL)
    foe.facing = -1
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, ({ hero }) => hero.thrown !== null))
    events.push(...playUntil(run, ({ hero }) => hero.thrown === null))
    expect(typesOf(events).filter((type) => type === "pocket")).toHaveLength(1)
  })

  it("her patience lasts for as long as a blow is held back", () => {
    const blow = (level: number) => {
      const run = wield("clapper", HALL, {
        hero: "grandmother",
        levels: { longLook: level },
      })
      apart(run, CELL)
      play(run, {}, CALM_STEPS + 1)
      play(run, { attack: true }, 3 * CALM_STEPS)
      playUntil(run, isFree)
      return lostBy(run)
    }
    expect(blow(1)).toBeGreaterThan(1.5 * blow(0))
  })
})
