import { takeUp } from "../weapons/wield"
import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import {
  type AnglerKnack,
  BITE_STEPS,
  LANDS_AFTER,
  CARRY_STEPS,
  MOST_ON_BOAT,
  nextUp,
} from "@/src/sim/heroes/knacks/angler"
import { MOAT } from "@/src/sim/heroes/knacks/boat/load"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put, putLord } from "./arena"
import { shoot, whatOf } from "./deeds"
import { shieldTheButtress } from "@/test/sim/standIn"

shieldTheButtress()

const start = (picture?: string) => alone("angler", picture)
const knackOf = (run: Run): AnglerKnack => knackIn(run, "angler")
/** What sits on the boat, from the bottom to the top. */
const boatOf = (run: Run) => knackOf(run).boat.map(({ look }) => look)
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0

/** A foe that waits where it is put, and does nothing. */
const still = (run: Run, kind: FoeName, aside: number, above = 0): Foe => {
  const foe = put(run, kind, aside, above)
  Object.assign(foe, { stunSteps: 1e6, mood: "rest", moodSteps: -1e6 })
  // It has come down already, if it is one that falls in.
  foe.y = run.hero.y - above * CELL
  foe.safeSteps = 0
  return foe
}
/** Presses the button once, and waits until that is over. */
const scoop = (run: Run, keys = {}) => {
  const events = play(run, { ...keys, spell: true }, 1)
  events.push(...play(run, keys, 1))
  events.push(...playUntil(run, isFree))
  return events
}
/** Holds the button until so many things have been fished up, and have landed. */
const fish = (run: Run, count = 1) => {
  const events = playUntil(
    run,
    () => knackOf(run).boat.length === count,
    { spell: true },
    600,
  )
  events.push(...play(run, {}, LANDS_AFTER))
  return events
}
/** Presses the attack, and waits until the boat is heaved and the top of it flies. */
const heave = (run: Run, keys = {}) => {
  const events = play(run, { ...keys, attack: true }, 1)
  events.push(...playUntil(run, () => knackOf(run).tosses.length > 0))
  return events
}
const toss = (run: Run, keys = {}) => {
  const events = heave(run, keys)
  events.push(...playUntil(run, () => knackOf(run).tosses.length === 0))
  return events
}

describe("scooping", () => {
  it("puts a foe that is near onto the boat, where it does no harm", () => {
    const run = start()
    const foe = still(run, "candleback", 2.5)
    foe.stunSteps = 0
    run.hero.safeSteps = 0
    const { health } = run.hero
    scoop(run)
    play(run, {}, 30)
    expect(boatOf(run)).toEqual(["foe"])
    expect(foe.y).toBeLessThan(run.hero.y - run.hero.height * 0.8)
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(run.hero.width)
    play(run, { right: true }, 40)
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(2 * CELL)
    expect(run.hero.health).toBe(health)
  })

  it("piles them up, but no more than so many", () => {
    const run = start()
    const all = [1.5, 2, 2.2, 2.4].map((at) => still(run, "candleback", at))
    for (let i = 0; i < all.length; i += 1) scoop(run)
    play(run, {}, 30)
    const { boat } = knackOf(run)
    expect(boat).toHaveLength(MOST_ON_BOAT)
    const heights = boat.map(
      (load) =>
        all.find(({ id }) => load.look === "foe" && id === load.foe)?.y ?? 0,
    )
    expect(heights).toEqual(heights.toSorted((a, b) => b - a))
    expect(new Set(heights).size).toBe(MOST_ON_BOAT)
  })

  it("reaches up while up is held", () => {
    const run = start()
    still(run, "biter", 0.5, 3.6)
    scoop(run, { up: true })
    expect(boatOf(run)).toEqual(["foe"])
  })

  it("gives back the dash and the jumps in the air", () => {
    const run = start()
    still(run, "biter", 2, 2)
    run.hero.y -= 2 * CELL
    run.hero.isGrounded = false
    run.hero.dashes = 0
    play(run, { spell: true }, 1)
    expect(run.hero.dashes).toBe(run.stats.dashes)
  })

  it("doesn't reach through a wall", () => {
    const run = start(`
################
#..............#
#......#.......#
#......#.......#
#.....@#.......#
################
`)
    still(run, "candleback", 2.4)
    scoop(run)
    expect(boatOf(run)).toEqual([])
  })

  it("only breaks a ward", () => {
    const run = start()
    const foe = still(run, "candleback", 2)
    foe.isWarded = true
    scoop(run)
    expect(foe.isWarded).toBe(false)
    expect(boatOf(run)).toEqual([])
  })

  it("clangs on a guard", () => {
    const run = start()
    Object.assign(still(run, "buttress", 2), { mood: "idle", facing: -1 })
    const events = scoop(run)
    expect(events.map(({ type }) => type)).toContain("clang")
    expect(boatOf(run)).toEqual([])
  })

  it("leaves a champion where it is", () => {
    const run = start()
    putLord(run, "candleback", 2).stunSteps = 1e6
    scoop(run)
    expect(boatOf(run)).toEqual([])
  })

  it("breaks off what a foe was about to do", () => {
    const run = start()
    const foe = still(run, "candleback", 2)
    foe.stunSteps = 0
    setMood(foe, "windup")
    scoop(run)
    expect(foe.mood).toBe("idle")
  })
})

describe("the oar", () => {
  const swing = (run: Run, keys = {}) => {
    play(run, { ...keys, attack: true }, 1)
    playUntil(run, isFree)
  }

  it("flips whom it hits onto the boat, but only one", () => {
    const run = start()
    still(run, "candleback", 1.8)
    still(run, "candleback", 2)
    swing(run)
    expect(boatOf(run)).toEqual(["foe"])
  })

  it("throws a foe with a press that came while it still swung", () => {
    const run = start()
    still(run, "candleback", 1.8)
    play(run, { attack: true }, 1)
    playUntil(run, () => boatOf(run).length > 0)
    play(run, {}, 1)
    expect(whatOf(heave(run))).toContain("throw")
    expect(boatOf(run)).toEqual([])
    expect(run.hero.swings).toBe(1)
  })

  it("throws a foe that isn't up there yet at the next one, not at itself", () => {
    const run = start()
    still(run, "candleback", 1.8)
    const other = still(run, "candleback", 14)
    const { health } = other
    play(run, { attack: true }, 1)
    playUntil(run, () => boatOf(run).length > 0)
    play(run, {}, 1)
    play(run, { attack: true }, 1)
    playUntil(run, () => knackOf(run).tosses.length > 0)
    playUntil(run, () => knackOf(run).tosses.length === 0)
    expect(other.health).toBeLessThan(health)
  })

  it("splashes something out of the moat, where a foe is too heavy", () => {
    const run = start()
    still(run, "tollcrab", 3)
    swing(run)
    expect(boatOf(run)).toEqual([MOAT[0]])
    swing(run)
    playUntil(run, () => knackOf(run).tosses.length === 0)
    expect(boatOf(run)).toEqual([])
    swing(run)
    expect(boatOf(run)).toEqual([MOAT[1]])
  })

  it("is next to nothing against what is thrown", () => {
    const run = start()
    const foe = still(run, "tollcrab", 3)
    swing(run)
    const byOar = 10_000 - foe.health
    toss(run)
    const byThrow = 10_000 - foe.health - byOar
    expect(byOar).toBeGreaterThan(0)
    expect(byThrow).toBeGreaterThan(4 * byOar)
  })

  it("isn't needed for it: another weapon does it too", () => {
    const run = start()
    takeUp(run, "ladle")
    still(run, "candleback", 1.6)
    swing(run)
    expect(boatOf(run)).toEqual(["foe"])
  })
})

describe("diving", () => {
  const dive = (run: Run, keys = {}) => play(run, { ...keys, dash: true }, 6)

  it("goes under foes and shots, which do no harm there", () => {
    const run = start()
    const foe = still(run, "tollcrab", 4)
    const { x, health } = run.hero
    run.hero.safeSteps = 0
    dive(run)
    shoot(run)
    playUntil(run, isFree, { right: true, dash: true })
    expect(run.hero.health).toBe(health)
    expect(run.hero.x).toBeGreaterThan(x + 5 * CELL)
    expect(run.hero.x).toBeGreaterThan(foe.x)
  })

  it("can turn round down there", () => {
    const run = start()
    const { x } = run.hero
    dive(run, { right: true })
    playUntil(run, isFree, { left: true, dash: true })
    expect(run.hero.x).toBeLessThan(x)
  })

  it("comes up under a foe, which is on the boat then", () => {
    const run = start()
    still(run, "candleback", 3)
    dive(run)
    playUntil(run, () => foesOf(run)[0].x - run.hero.x < 20, { dash: true })
    const events = playUntil(run, isFree)
    expect(whatOf(events)).toContain("surface")
    expect(boatOf(run)).toEqual(["foe"])
  })

  it("brings something up out of the moat under one who is too heavy", () => {
    const run = start()
    const foe = still(run, "tollcrab", 4)
    dive(run, { right: true })
    playUntil(run, () => run.hero.x > foe.x, { right: true, dash: true })
    playUntil(run, isFree)
    expect(boatOf(run)).toEqual([MOAT[0]])
  })

  it("looks at who it has come up under, and so throws at it", () => {
    const run = start()
    const foe = still(run, "tollcrab", 4)
    play(run, { right: true, dash: true }, 1)
    playUntil(run, ({ hero }) => hero.x > foe.x + 20, { dash: true })
    playUntil(run, isFree)
    expect(run.hero.facing).toBe(-1)
    const { health } = foe
    toss(run)
    expect(foe.health).toBeLessThan(health)
  })

  it("brings something up under one that guards itself as well", () => {
    const run = start()
    const foe = still(run, "buttress", 3)
    Object.assign(foe, { mood: "idle", facing: -1 })
    dive(run, { right: true })
    playUntil(run, () => foe.x - run.hero.x < 80, { right: true, dash: true })
    const { health } = foe
    playUntil(run, isFree)
    expect(foe.health).toBe(health)
    expect(boatOf(run)).toEqual([MOAT[0]])
  })

  it("brings nothing up where nobody is", () => {
    const run = start()
    dive(run)
    playUntil(run, isFree)
    expect(boatOf(run)).toEqual([])
  })

  it("hurts those it passes under, with what makes a dash do that", () => {
    const run = start()
    run.stats.dashDamage = 1
    const foe = still(run, "tollcrab", 4)
    const { health } = foe
    dive(run, { right: true })
    playUntil(run, () => run.hero.x > foe.x, { right: true, dash: true })
    expect(foe.health).toBeLessThan(health)
  })

  it("doesn't go on for ever", () => {
    const run = start()
    playUntil(run, isFree, { dash: true }, 1)
    playUntil(run, isFree, { dash: true }, 90)
  })

  it("begins in the air as well, and goes under where it comes down", () => {
    const run = start()
    run.hero.y -= 5 * CELL
    run.hero.isGrounded = false
    play(run, { dash: true }, 1)
    const steps = run.step
    playUntil(run, ({ hero }) => hero.isGrounded, { dash: true })
    expect(run.step - steps).toBeLessThan((5 * CELL) / 15)
    play(run, { dash: true }, 2)
    expect(knackOf(run).phase).toBe("dive")
  })

  it("ends with a jump, if that is what is pressed", () => {
    const run = start()
    dive(run)
    play(run, {}, 4)
    play(run, { jump: true }, 6)
    expect(run.hero.isGrounded).toBe(false)
  })

  it("keeps the load dry", () => {
    const run = start()
    fish(run, 2)
    dive(run)
    playUntil(run, isFree)
    expect(boatOf(run)).toHaveLength(2)
  })
})

describe("fishing", () => {
  it("brings something up out of the moat, if one waits", () => {
    const run = start()
    play(run, { spell: true }, BITE_STEPS - 5)
    expect(boatOf(run)).toEqual([])
    play(run, { spell: true }, 10)
    expect(boatOf(run)).toHaveLength(1)
    expect(boatOf(run)).not.toContain("foe")
  })

  it("goes on until the boat is full", () => {
    const run = start()
    play(run, { spell: true }, BITE_STEPS * (MOST_ON_BOAT + 3))
    expect(boatOf(run)).toHaveLength(MOST_ON_BOAT)
    expect(run.hero.move).toBe("free")
  })

  it("brings nothing to who lets go too soon, or dashes off", () => {
    const run = start()
    play(run, { spell: true }, BITE_STEPS - 10)
    play(run, {}, BITE_STEPS)
    expect(boatOf(run)).toEqual([])
  })

  it("lets a dash or a jump break it off", () => {
    const run = start()
    play(run, { spell: true }, 10)
    play(run, { spell: true, dash: true }, 2)
    expect(knackOf(run).phase).toBe("dive")
    expect(boatOf(run)).toEqual([])
  })

  it("goes on where it was left off", () => {
    const run = start()
    play(run, { spell: true }, BITE_STEPS - 10)
    play(run, {}, 10)
    play(run, { spell: true }, 15)
    expect(boatOf(run)).toHaveLength(1)
  })

  it("works beside what is too heavy for the boat", () => {
    const run = start()
    still(run, "tollcrab", 3)
    fish(run)
    expect(boatOf(run)).toHaveLength(1)
  })

  it("needs a floor", () => {
    const run = start()
    run.hero.y -= 5 * CELL
    run.hero.isGrounded = false
    play(run, { spell: true }, 8)
    expect(boatOf(run)).toEqual([])
    expect(knackOf(run).phase).not.toBe("fish")
  })
})

describe("throwing", () => {
  it("sends the top one off, and hurts and dazes whom it hits", () => {
    const run = start()
    const thrown = still(run, "candleback", 2)
    scoop(run)
    play(run, {}, 25)
    const others = [5, 7, 9, 11].map((at) => still(run, "candleback", at))
    for (const foe of others) foe.stunSteps = 1
    const before = thrown.health
    expect(whatOf(toss(run))).toEqual(
      expect.arrayContaining(["throw", "crash"]),
    )
    expect(boatOf(run)).toEqual([])
    expect(thrown.health).toBeLessThan(before)
    const hit = others.filter(({ health }) => health < 10_000)
    expect(hit.length).toBeGreaterThan(0)
    for (const foe of hit) expect(foe.dazedSteps).toBeGreaterThan(0)
  })

  it("goes on just as it was with one that is held in the air for a while", () => {
    const run = start()
    const thrown = still(run, "biter", 2)
    scoop(run)
    play(run, { attack: true }, 1)
    playUntil(run, () => knackOf(run).tosses.length > 0)
    play(run, {}, 2)
    const { vy } = knackOf(run).tosses[0]
    thrown.heldSteps = 60
    play(run, {}, 60)
    expect(knackOf(run).tosses[0].vy).toBe(vy)
    playUntil(run, () => knackOf(run).tosses.length === 0)
    const { grid } = run.rooms[run.at]
    expect(isStoneAt(grid, thrown.x, thrown.y - 1)).toBe(false)
  })

  it("takes them from the top", () => {
    const run = start()
    fish(run, 2)
    const [bottom] = boatOf(run)
    toss(run)
    expect(boatOf(run)).toEqual([bottom])
  })

  it("tips the whole boat over while down is held", () => {
    const run = start()
    fish(run, 3)
    const foe = still(run, "tollcrab", 3)
    const events = toss(run, { down: true })
    expect(boatOf(run)).toEqual([])
    expect(whatOf(events).filter((what) => what === "crash")).toHaveLength(3)
    expect(foe.health).toBeLessThan(10_000)
  })

  it("gets to what flies overhead while up is held", () => {
    const run = start()
    const foe = still(run, "biter", 1.2, 6)
    fish(run)
    toss(run, { up: true })
    expect(foe.health).toBeLessThan(10_000)
  })

  it("meets a lord whose body the angler stands at, wherever his middle is", () => {
    const run = start()
    fish(run)
    const foe = still(run, "tollcrab", 0)
    foe.x = run.hero.x - foe.width * 0.4
    toss(run)
    expect(foe.health).toBeLessThan(10_000)
  })

  it("harms the bosses, but doesn't daze them", () => {
    const run = start()
    const foe = still(run, "tollcrab", 6)
    fish(run)
    toss(run)
    expect(foe.health).toBeLessThan(10_000)
    expect(foe.dazedSteps).toBe(0)
  })

  it.each([1.5, 4, 9])("meets a low foe %s cells ahead", (aside) => {
    const run = start()
    fish(run)
    const foe = still(run, "leaflet", aside)
    toss(run)
    expect(foe.health).toBeLessThan(10_000)
  })

  it("gets through a guard with the third thing out of the moat", () => {
    const run = start()
    const foe = still(run, "buttress", 5)
    Object.assign(foe, { mood: "idle", facing: -1 })
    fish(run, 3)
    expect(boatOf(run)).toEqual([...MOAT])
    toss(run)
    expect(foe.health).toBeLessThan(10_000)
    const { health } = foe
    Object.assign(foe, { mood: "idle", stunSteps: 1e6, facing: -1 })
    toss(run)
    expect(foe.health).toBe(health)
  })

  it("comes before the oar, and the oar swings again after it", () => {
    const run = start()
    fish(run)
    heave(run)
    expect(run.hero.move).toBe("free")
    expect(run.hero.swings).toBe(0)
    play(run, {}, 10)
    play(run, { attack: true }, 1)
    expect(run.hero.move).toBe("swing")
  })

  it("lets who was thrown get up again in the room", () => {
    const run = start()
    const foe = still(run, "candleback", 2)
    scoop(run)
    foe.stunSteps = 0
    toss(run)
    playUntil(run, () => foe.dazedSteps === 0 && foe.stunSteps === 0)
    expect(foe.y).toBe(run.hero.y)
  })
})

describe("a full boat", () => {
  const full = () => {
    const run = start()
    fish(run, MOST_ON_BOAT)
    return run
  }

  it("is turned with the button: what was on top goes to the bottom", () => {
    const run = full()
    const [bottom, middle, top] = boatOf(run)
    const events = play(run, { spell: true }, 1)
    expect(whatOf(events)).toContain("turn")
    expect(boatOf(run)).toEqual([top, bottom, middle])
    expect(run.hero.move).toBe("free")
  })

  it("so has whatever one wants on top, and throws that", () => {
    for (const wanted of MOAT) {
      const run = full()
      for (let i = 0; boatOf(run).at(-1) !== wanted && i < 9; i += 1) {
        play(run, { spell: true }, 1)
        play(run, {}, 1)
      }
      heave(run)
      const [thrown] = knackOf(run).tosses
      expect(thrown.look).toBe(wanted)
    }
  })
})

describe("a boat with two things on it", () => {
  const two = () => {
    const run = start()
    fish(run, 2)
    return run
  }

  it("is turned by a tap, which is over at once", () => {
    const run = two()
    const [bottom, top] = boatOf(run)
    const events = scoop(run)
    expect(whatOf(events)).toContain("turn")
    expect(boatOf(run)).toEqual([top, bottom])
  })

  it("is filled up while the button is held, and not turned", () => {
    const run = two()
    const had = boatOf(run)
    const events = fish(run, 3)
    expect(whatOf(events)).not.toContain("turn")
    expect(boatOf(run).slice(0, 2)).toEqual(had)
  })

  it("isn't turned by who only jumps out of it", () => {
    const run = two()
    const had = boatOf(run)
    play(run, { spell: true }, 2)
    const events = play(run, { jump: true }, 4)
    expect(whatOf(events)).not.toContain("turn")
    expect(boatOf(run)).toEqual(had)
  })
})

describe("a tap with little on the boat", () => {
  it("changes nothing", () => {
    for (const count of [0, 1]) {
      const run = start()
      if (count > 0) fish(run, count)
      const had = boatOf(run)
      const next = nextUp(knackOf(run))
      expect(whatOf(scoop(run))).not.toContain("turn")
      expect(boatOf(run)).toEqual(had)
      expect(nextUp(knackOf(run))).toBe(next)
    }
  })

  it("doesn't stop who runs", () => {
    const run = start()
    play(run, { right: true }, 20)
    const pace = run.hero.vx
    play(run, { right: true, spell: true }, 4)
    play(run, { right: true }, 1)
    expect(run.hero.vx).toBeGreaterThan(pace * 0.8)
  })
})

describe("the fuller the boat", () => {
  /** What a throw of this does, from the top of so many. */
  const takenBy = (look: (typeof MOAT)[number], count: number) => {
    const run = start()
    knackOf(run).fished = MOAT.indexOf(look) + MOAT.length * count - (count - 1)
    fish(run, count)
    expect(boatOf(run).at(-1)).toBe(look)
    const foe = still(run, "tollcrab", 6)
    const events = toss(run)
    const crash = events.find(
      (event) => event.type === "knack" && event.what === "crash",
    )
    return { taken: 10_000 - foe.health, crash }
  }

  it.each(MOAT)("the harder it throws the %s, which is felt", (look) => {
    const all = [1, 2, 3].map((count) => takenBy(look, count))
    const [one, two, three] = all.map(({ taken }) => taken)
    expect(two).toBeGreaterThan(one * 1.3)
    expect(three).toBeGreaterThan(two * 1.3)
    const forces = all.map(({ crash }) => (crash as { force: number }).force)
    expect(forces).toEqual(forces.toSorted((a, b) => a - b))
    expect(new Set(forces).size).toBe(3)
  })

  it("the more it pays to fill it, and not to throw each thing at once", () => {
    const after = (empties: readonly number[]) => {
      const run = start()
      const foe = still(run, "tollcrab", 6)
      for (const count of empties) {
        fish(run, count)
        for (let i = 0; i < count; i += 1) toss(run)
      }
      return 10_000 - foe.health
    }
    expect(after([3])).toBeGreaterThan(after([1, 1, 1]) * 1.4)
  })
})

describe("a throw", () => {
  it("is seen to begin: the load goes back before it flies", () => {
    const run = start()
    fish(run, 2)
    play(run, {}, 20)
    play(run, { attack: true }, 1)
    play(run, {}, 3)
    expect(knackOf(run).phase).toBe("heave")
    const load = knackOf(run).boat.at(-1)
    const body = load && load.look !== "foe" ? load.body : undefined
    expect(body?.x).toBeLessThan(run.hero.x)
  })

  it("turns round if everybody is behind, but not against a held key", () => {
    for (const keys of [{}, { right: true }]) {
      const run = start()
      fish(run)
      const foe = still(run, "tollcrab", -6)
      toss(run, keys)
      expect(foe.health < 10_000).toBe(!("right" in keys))
    }
  })

  it.each([2, 7, 11])("of the whole boat meets who is %s cells ahead", (at) => {
    const run = start()
    fish(run, 3)
    const foe = still(run, "tollcrab", at)
    const events = toss(run, { down: true })
    const hits = events.filter(({ type }) => type === "foeHit")
    expect(hits.length).toBeGreaterThanOrEqual(3)
    expect(foe.health).toBeLessThan(10_000)
  })

  it("comes to nothing if it is hit off the boat just then", () => {
    const run = start()
    fish(run)
    play(run, { attack: true }, 1)
    run.hero.safeSteps = 0
    hurtHero(run, 20, run.hero.x + 10)
    playUntil(run, isFree)
    expect(knackOf(run).tosses).toEqual([])
    expect(run.hero.move).toBe("free")
  })

  it.each([
    [0.2, 7],
    [4, 6],
    [8, 5],
  ])("meets a flier %s cells ahead and %s up, with up", (aside, above) => {
    const run = start()
    const foe = still(run, "biter", aside, above)
    fish(run)
    toss(run, { up: true })
    expect(foe.health).toBeLessThan(10_000)
  })

  it.each([0, 3])("with down in the air meets who is under it", (aside) => {
    const run = start()
    fish(run)
    play(run, { jump: true }, 14)
    const foe = still(run, "candleback", aside)
    foe.y = run.hero.y + 5 * CELL
    toss(run, { down: true })
    expect(foe.health).toBeLessThan(10_000)
  })
})

describe("what each of them is good for", () => {
  /** Only this one is on the boat. */
  const withOne = (look: (typeof MOAT)[number]) => {
    const run = start()
    knackOf(run).fished = MOAT.indexOf(look)
    fish(run)
    return run
  }

  it("has the pike eat what flies at the angler", () => {
    const eaten = (look: (typeof MOAT)[number]) => {
      const run = withOne(look)
      still(run, "tollcrab", 9)
      const { x, y } = run.hero
      const at = { x: x + 5 * CELL, y: y - 70, vx: -1, vy: 0 }
      launch(run, { look: "blot", size: 40, damage: 9, gravity: 0, ...at })
      toss(run)
      return run.shots.length === 0
    }
    expect(eaten("pike")).toBe(true)
    expect(eaten("boot")).toBe(false)
  })

  it("has the boot kick one who is broad once more for each thing under it", () => {
    const kicks = [1, 2, 3].map((count) => {
      const run = start()
      knackOf(run).fished = MOAT.indexOf("boot") + MOAT.length - count + 1
      fish(run, count)
      still(run, "tollcrab", 6)
      const hits = toss(run).filter(({ type }) => type === "foeHit")
      return hits.length
    })
    expect(kicks).toEqual(kicks.toSorted((a, b) => a - b))
    expect(new Set(kicks).size).toBe(3)
  })

  it("has the helmet stop one of the two singers in the middle of a tune", () => {
    const moodAfter = (look: (typeof MOAT)[number]) => {
      const run = withOne(look)
      const foe = still(run, "huffkin", 5)
      Object.assign(foe, { mood: "windup", attack: "puffs", moodSteps: 0 })
      play(run, { attack: true }, 1)
      playUntil(run, () => foe.health < 10_000, {}, 90)
      return foe.attack
    }
    expect(moodAfter("helmet")).toBe("flat")
    expect(moodAfter("pike")).not.toBe("flat")
  })
})

describe("what is hit on the boat", () => {
  const struckBy = (run: Run, foe: Foe) => {
    run.hero.safeSteps = 0
    hurtHero(run, 20, foe.x, { foe })
  }

  it("flies at who did that, ahead or behind", () => {
    for (const aside of [-4, 4]) {
      const run = start()
      fish(run)
      const foe = still(run, "tollcrab", aside)
      struckBy(run, foe)
      expect(boatOf(run)).toEqual([])
      playUntil(run, () => knackOf(run).tosses.length === 0)
      expect(foe.health).toBeLessThan(10_000)
    }
  })

  it("isn't hit before it has landed there", () => {
    const run = start()
    playUntil(run, () => knackOf(run).boat.length > 0, { spell: true }, 600)
    const { health } = run.hero
    struckBy(run, still(run, "tollcrab", 4))
    expect(run.hero.health).toBeLessThan(health)
  })

  it("does less than one that is thrown", () => {
    const taken = (act: (run: Run, foe: Foe) => void) => {
      const run = start()
      fish(run)
      const foe = still(run, "tollcrab", 4)
      act(run, foe)
      playUntil(run, () => knackOf(run).tosses.length === 0)
      return 10_000 - foe.health
    }
    const thrown = taken((run) => heave(run))
    const answered = taken(struckBy)
    expect(answered).toBeLessThan(thrown)
  })

  describe("once stays there, if it is made for that", () => {
    const withTop = (look: (typeof MOAT)[number]) => {
      const run = start()
      knackOf(run).fished = MOAT.indexOf(look)
      fish(run)
      still(run, "tollcrab", 4)
      return run
    }
    const shot = (run: Run) => {
      run.hero.safeSteps = 0
      shoot(run)
      return whatOf(play(run, {}, 12))
    }
    const blow = (run: Run) => {
      struckBy(run, foesOf(run)[0])
      return whatOf(run.events)
    }

    it.each([
      ["the pike eats a shot", "pike", shot, blow],
      ["the helmet takes a blow", "helmet", blow, shot],
    ] as const)("%s", (_, look, good, other) => {
      const run = withTop(look)
      const { health } = run.hero
      expect(good(run)).toContain("holds")
      expect(boatOf(run)).toEqual([look])
      good(run)
      expect(boatOf(run)).toEqual([])
      expect(run.hero.health).toBe(health)
      const unfit = withTop(look)
      other(unfit)
      expect(boatOf(unfit)).toEqual([])
    })

    it("but nothing else does", () => {
      for (const hit of [shot, blow]) {
        const run = withTop("boot")
        hit(run)
        expect(boatOf(run)).toEqual([])
      }
    })
  })

  it("only takes the hit, where nobody is there to fly at", () => {
    const run = start()
    fish(run)
    run.hero.safeSteps = 0
    hurtHero(run, 20, run.hero.x + 10)
    expect(boatOf(run)).toEqual([])
    expect(knackOf(run).tosses).toEqual([])
  })
})

describe("the load", () => {
  it("kicks before it wriggles off, and there is time to throw it", () => {
    const run = start()
    const foe = still(run, "candleback", 2)
    scoop(run)
    play(run, {}, 30)
    const swayOf = (steps: number) => {
      const places = Array.from({ length: steps }, () => {
        play(run, {}, 1)
        return foe.x - run.hero.x
      })
      return Math.max(...places) - Math.min(...places)
    }
    const calm = swayOf(60)
    const events = playUntil(run, ({ events: now }) =>
      whatOf(now).includes("kick"),
    )
    expect(whatOf(events)).not.toContain("slip")
    expect(swayOf(20)).toBeGreaterThan(calm + 4)
    expect(boatOf(run)).toEqual(["foe"])
    expect(whatOf(toss(run))).toContain("throw")
  })

  it("wriggles off after a while, if it is alive", () => {
    const run = start()
    still(run, "candleback", 2)
    scoop(run)
    const events = play(run, {}, CARRY_STEPS + 5)
    expect(whatOf(events)).toContain("slip")
    expect(boatOf(run)).toEqual([])
    foesOf(run).length = 0
    fish(run)
    play(run, {}, CARRY_STEPS + 5)
    expect(boatOf(run)).toHaveLength(1)
  })

  it("takes hits in place of the angler, one thing for each", () => {
    const run = start()
    const foe = still(run, "candleback", 2)
    scoop(run)
    fish(run, 3)
    foe.stunSteps = 0
    const { health } = run.hero
    for (const left of [2, 1, 0]) {
      run.hero.safeSteps = 0
      const events = run.events.length
      hurtHero(run, 50, run.hero.x + 10)
      expect(whatOf(run.events.slice(events))).toContain("shield")
      expect(boatOf(run)).toHaveLength(left)
      expect(run.hero.safeSteps).toBeGreaterThan(0)
      expect(run.hero.move).toBe("free")
    }
    expect(run.hero.health).toBe(health)
    run.hero.safeSteps = 0
    hurtHero(run, 5, run.hero.x + 10)
    expect(run.hero.health).toBeLessThan(health)
    play(run, {}, 60)
    expect(foe.y).toBe(run.hero.y)
  })

  it("loses a foe that falls, and keeps the others", () => {
    const run = start()
    const foe = still(run, "candleback", 2)
    scoop(run)
    fish(run, 2)
    foesOf(run).splice(foesOf(run).indexOf(foe), 1)
    play(run, {}, 2)
    expect(boatOf(run)).toHaveLength(1)
    expect(boatOf(run)).not.toContain("foe")
  })
})

describe("every kind of foe", () => {
  it.each(Object.keys(foes) as FoeName[])(
    "can be scooped up or fished beside: a %s",
    (kind) => {
      const run = start()
      const foe = put(run, kind, 3)
      // Some can't be touched until they have made their entrance.
      play(run, {}, 1)
      playUntil(run, () => foe.safeSteps === 0, {}, 600)
      foe.x = run.hero.x + 2.5 * CELL
      foe.y = run.hero.y - (kindOf(kind).flies ? 20 : 0)
      // It looks away, or it might be on its guard.
      Object.assign(foe, { facing: 1, stunSteps: 20 })
      scoop(run)
      expect(boatOf(run)).toHaveLength(isHeavy(foe) ? 0 : 1)
      play(run, {}, 20)
      play(run, { attack: true }, 1)
      play(run, {}, 200)
      expect(knackOf(run).tosses).toEqual([])
      // From what is heavy, the oar brings something else up.
      expect(boatOf(run)).not.toContain("foe")
      expect(foe.y).toBeLessThanOrEqual(run.hero.y + 1)
      expect(Number.isFinite(foe.x)).toBe(true)
    },
  )
})
