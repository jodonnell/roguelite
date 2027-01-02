import { crowdOf } from "@/test/sim/crowd"
import { foes } from "@/src/sim/foes"
import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { FIRST_CASTLE, FIRST_HEIR } from "@/src/sim/firstCastle"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import type { Input } from "@/src/sim/input"
import { draw, seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "./play"

const begin = (seed = 1) => {
  const run = startRun({
    random: seedRandom(seed),
    heir: FIRST_HEIR,
    stats: statsOf(FIRST_HEIR, {}),
    color: 0,
    gone: 0,
  })
  // Whether it can be survived is not what is asked here.
  run.hero.safeSteps = 1e6
  return run
}
const templateAt = ({ castle, at }: Run): RoomName => castle.rooms[at].template
const numberOf = (template: RoomName) =>
  FIRST_CASTLE.findIndex((spot) => spot.template === template)

/** The first heir, who has just come into this room from the one before. */
const at = (template: RoomName, from: RoomName, seed = 1) => {
  const run = begin(seed)
  const { exits } = run.castle.rooms[numberOf(template)]
  const exit = exits.find(({ to }) => to === numberOf(from))
  if (!exit) throw new Error(`No way from ${from} to ${template}`)
  run.at = numberOf(from)
  enterRoom(run, numberOf(template), exit.door)
  run.hero.safeSteps = 1e6
  return run
}

/** Does what is easiest: runs right, jumps where it gets no further, and hits. */
const goRight = (run: Run, until: (run: Run) => boolean) => {
  const { hero } = run
  let stuck = 0
  for (let i = 0; i < 1500 && !until(run); i += 1) {
    stuck = hero.isGrounded && hero.x === hero.wasX ? stuck + 1 : 0
    const jump = stuck > 1 || (!hero.isGrounded && hero.vy < 0)
    play(run, { right: true, jump, attack: run.step % 24 < 2 }, 1)
  }
  expect(until(run)).toBe(true)
}

/** Goes after the foes of a room and hits, until there are none. */
const fight = (run: Run) => {
  const { hero } = run
  const foes = () => run.rooms[run.at].foes
  goRight(run, () => hero.x > (foes()[0]?.x ?? 0) - 2 * CELL)
  for (let i = 0; i < 1500 && foes().length > 0; i += 1) {
    const isLeft = foes()[0].x < hero.x
    const attack = run.step % 24 < 2
    play(run, { left: isLeft, right: !isLeft, attack }, 1)
  }
  expect(foes()).toEqual([])
}

/** Presses all sorts of keys, but not these, and tells which rooms it has seen. */
const mash = (run: Run, without: readonly (keyof Input)[], steps = 2400) => {
  const keeper = { random: run.random }
  const seen = new Set<RoomName>()
  for (let step = 0; step < steps; step += 12) {
    const held: Record<string, boolean> = {
      right: draw(keeper, 3) > 0,
      left: draw(keeper, 6) === 0,
      jump: draw(keeper, 2) === 0,
      attack: draw(keeper, 2) === 0,
      down: draw(keeper, 3) === 0,
    }
    for (const key of without) held[key] = false
    play(run, held, 12, (now) => {
      seen.add(templateAt(now))
      return false
    })
  }
  return seen
}
const SEEDS = [1, 2, 3, 4, 5, 6]

describe("the castle of the first heir", () => {
  it("is the same whatever the seed", () => {
    const roomsOf = (seed: number) => begin(seed).castle.rooms
    expect(roomsOf(1)).toEqual(roomsOf(2))
    expect(roomsOf(1).map(({ template }) => template)).toEqual([
      ...FIRST_CASTLE.map(({ template }) => template),
      "frontHall",
    ])
  })

  it("has a way to each of its rooms, and the boss at its end", () => {
    const { castle } = begin()
    for (const { exits, away } of castle.rooms) {
      expect(exits).not.toEqual([])
      expect(away).toBeLessThan(Infinity)
    }
    const { away } = castle.rooms[castle.boss]
    expect(Math.max(...castle.rooms.map((room) => room.away))).toBe(away)
  })

  it("has nothing to wear in it, as there is enough to learn", () => {
    for (const seed of [1, 2, 3, 4]) {
      const run = at("longWelcome", "cloakroom", seed)
      expect(run.gear.lying).toEqual([])
      fight(run)
      play(run, {}, 30)
      expect(run.gear.lying).toEqual([])
    }
  })

  it("has each kind of foe alone, before several come at once", () => {
    const { rooms } = begin()
    const kindsIn = (name: RoomName) =>
      rooms[numberOf(name)].foes.map(({ kind }) => kind)
    const alone = (["longWelcome", "pantryDrop", "spareRoom"] as const).map(
      kindsIn,
    )
    const swarm = Array(foes.yolkel.swarm).fill("yolkel")
    expect(alone).toEqual([["candleback"], ["sloshpot"], swarm])
    expect(new Set(kindsIn("guardRoom"))).toEqual(new Set(alone.flat()))
  })

  it("is kind as long as it teaches, and bites after that", () => {
    const { rooms } = begin()
    const roomOf = (name: RoomName) => rooms[numberOf(name)]
    const lessons = ["cloakroom", "longWelcome", "pantryDrop", "spareRoom"]
    for (const name of lessons as RoomName[]) {
      expect(roomOf(name).boldness).toBe(0)
      const kinds = roomOf(name).foes.map(({ kind }) => kind)
      expect(crowdOf(kinds)).toBeLessThan(2)
    }
    expect(roomOf("bandRoom").foes.length).toBeGreaterThan(1)
    for (const name of ["guardRoom", "giantTable"] as const) {
      expect(roomOf(name).boldness).toBeGreaterThan(0)
      expect(roomOf(name).foes.length).toBeGreaterThan(4)
      // They are on several heights: one can't look only ahead.
      const heights = new Set(roomOf(name).foes.map(({ homeY }) => homeY))
      expect(heights.size).toBeGreaterThan(1)
    }
  })
})

describe("the hall that shuts in the first castle", () => {
  const wavesIn = (run: Run, name: RoomName) =>
    run.castle.rooms.flatMap(({ template }, i) =>
      template === name ? [run.rooms[i].siege?.waves.length] : [],
    )

  it("is won in one go, so that many get to see the lord", () => {
    const run = begin()
    const [hall] = run.rooms.filter(
      (_, i) => run.castle.rooms[i].template === "giantTable",
    )
    expect(hall.siege?.gates.length).toBeGreaterThan(0)
    expect(wavesIn(run, "giantTable")).toEqual([0])
  })

  it("holds a second group for those who come later", () => {
    // Not each castle has this hall.
    const halls = Array.from({ length: 30 }, (_, seed) =>
      wavesIn(newRun({ seed, gone: 3 }), "giantTable"),
    ).flat()
    expect(halls.length).toBeGreaterThan(0)
    expect(halls.every((count) => count !== 0)).toBe(true)
  })
})

describe("the first rooms", () => {
  it("are left by running, jumping and hitting", () => {
    const run = begin()
    goRight(run, () => templateAt(run) === "longWelcome")
    fight(run)
    goRight(run, () => templateAt(run) === "pantryDrop")
  })

  it("aren't left without a jump, or without a blow", () => {
    for (const key of ["jump", "attack"] as const) {
      for (const seed of SEEDS) {
        const seen = mash(begin(seed), [key])
        seen.delete("frontHall")
        expect([...seen], key).toEqual(["cloakroom"])
      }
    }
  })

  it("don't let the first charge reach whoever stays on this side", () => {
    const run = at("longWelcome", "cloakroom")
    run.hero.safeSteps = 0
    const { health } = run.hero
    let warnings = 0
    // It goes as far as the ditch.
    playUntil(run, () => run.hero.x > 10 * CELL, { right: true })
    play(run, { left: true }, 5)
    play(run, {}, 60 * 15, () => {
      const [foe] = run.rooms[run.at].foes
      if (foe.mood === "windup" && foe.moodSteps === 1) warnings += 1
      return false
    })
    expect(run.hero.health).toBe(health)
    expect(warnings).toBeGreaterThan(2)
  })

  it("keep the doorman's door shut while there is a foe", () => {
    for (const seed of SEEDS) {
      const run = at("longWelcome", "cloakroom", seed)
      expect(mash(run, ["attack"])).not.toContain("pantryDrop")
    }
  })
})

describe("the pantry", () => {
  const come = (seed?: number) => at("pantryDrop", "longWelcome", seed)

  it("isn't left without down", () => {
    for (const seed of SEEDS) {
      expect(mash(come(seed), ["down"])).not.toContain("bandRoom")
    }
  })

  it("is left by a drop, and a plunge on the lid", () => {
    const run = come()
    const { hero } = run
    playUntil(run, () => hero.x > 15 * CELL, { right: true })
    play(run, {}, 20)
    const high = hero.y
    play(run, { down: true, jump: true }, 2)
    playUntil(run, () => hero.isGrounded && hero.y > high)
    play(run, { jump: true }, 20)
    play(run, { down: true, attack: true }, 2)
    playUntil(run, () => hero.isGrounded && hero.y > 15 * CELL)
    play(run, {}, 10)
    play(run, { down: true, jump: true }, 2)
    playUntil(run, () => templateAt(run) === "bandRoom")
  })
})

describe("the first Sloshpot", () => {
  it("sleeps while one walks over it, and wakes once one is down there", () => {
    const run = at("pantryDrop", "longWelcome")
    const { hero } = run
    const [pot] = run.rooms[run.at].foes
    const { health } = hero
    playUntil(run, () => hero.x > pot.x - CELL / 4, { right: true })
    play(run, {}, 300)
    expect(hero.health).toBe(health)
    expect(pot.isAsleep).toBe(true)
    play(run, { down: true, jump: true }, 2)
    hero.x = pot.x - 4 * CELL
    playUntil(run, () => hero.y === pot.y)
    play(run, {}, 2)
    expect(pot.isAsleep).toBe(false)
    playUntil(run, () => pot.mood === "windup")
  })

  it("falls to whoever drops through the shelf and plunges", () => {
    const run = at("pantryDrop", "longWelcome")
    const { hero } = run
    const [pot] = run.rooms[run.at].foes
    playUntil(run, () => hero.x > pot.x - CELL / 4, { right: true })
    play(run, {}, 20)
    for (const more of [0, 1, 2]) {
      hero.x = pot.x
      if (more === 0) play(run, { down: true, jump: true }, 2)
      play(run, {}, 6)
      const { health } = pot
      play(run, { down: true, attack: true }, 2)
      playUntil(run, () => pot.health < health)
    }
    expect(run.rooms[run.at].foes).toEqual([])
  })
})

describe("the first Yolkels", () => {
  it("do nothing until the hero jumps, and then all of them do", () => {
    const run = at("spareRoom", "bandRoom")
    const { foes: eggs } = run.rooms[run.at]
    play(run, {}, 200)
    for (const { mood } of eggs) expect(mood).toBe("idle")
    play(run, { jump: true }, 2)
    for (const { mood } of eggs) expect(mood).toBe("windup")
  })
})

describe("the band room", () => {
  const come = (seed?: number) => at("bandRoom", "pantryDrop", seed)

  it("gives the map to whoever falls into it", () => {
    const run = come()
    expect(run.hasMap).toBe(false)
    playUntil(run, () => run.hero.isGrounded)
    goRight(run, () => run.hasMap)
  })

  it("isn't left upward without a plunge", () => {
    for (const seed of SEEDS) {
      expect(mash(come(seed), ["down"])).not.toContain("guardRoom")
    }
  })

  it("is left by a plunge on the drum", () => {
    const run = come()
    run.rooms[run.at].foes = []
    const { hero } = run
    const [drum] = run.rooms[run.at].pieces.filter(
      ({ kind }) => kind === "drum",
    )
    goRight(run, () => hero.isGrounded && Math.abs(hero.x - drum.x) < CELL / 2)
    play(run, {}, 30)
    play(run, { jump: true }, 24)
    play(run, { down: true, attack: true }, 2)
    playUntil(run, () => hero.vy < -20)
    goRight(run, () => templateAt(run) === "guardRoom")
  })

  it("has somebody to practice on behind its other door", () => {
    const run = come()
    playUntil(run, () => templateAt(run) === "spareRoom", { left: true })
    expect(run.rooms[run.at].foes.map(({ kind }) => kind)).toContain("yolkel")
  })
})

describe("the first cake", () => {
  const cakesIn = (run: Run, room: number) =>
    run.rooms[room].loot.filter(({ look }) => look === "cake")
  const all = (run: Run) => run.rooms.flatMap((_, room) => cakesIn(run, room))
  const here = (run: Run) => cakesIn(run, run.at)

  it("lies in the band room every time, and only for the first heir", () => {
    for (const seed of SEEDS) {
      const run = begin(seed)
      expect(all(run)).toHaveLength(1)
      expect(cakesIn(run, numberOf("bandRoom"))).toHaveLength(1)
      expect(all(newRun({ seed, gone: 1 }))).toEqual([])
    }
  })

  it("has nothing else lie or stand where it is", () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const run = begin(seed)
      const room = run.rooms[numberOf("bandRoom")]
      const [cake] = cakesIn(run, numberOf("bandRoom"))
      for (const { x, y } of [...room.props, ...room.pieces]) {
        if (Math.abs(y - cake.y) > 2 * CELL) continue
        expect(Math.abs(x - cake.x)).toBeGreaterThan(CELL)
      }
    }
  })

  /** On its way out, where the drum throws whoever plunges on it. */
  const upThere = (seed?: number) => {
    const run = at("bandRoom", "pantryDrop", seed)
    const [cake] = here(run)
    const { hero } = run
    Object.assign(hero, { x: cake.x - 4 * CELL, y: cake.y, isGrounded: true })
    return run
  }

  it("heals whoever is hurt and only walks to the next door", () => {
    const run = upThere()
    run.hero.health = 30
    goRight(run, () => templateAt(run) === "guardRoom")
    expect(run.hero.health).toBeGreaterThan(30)
  })

  it("waits for whoever is whole, and is a walk away from the guards", () => {
    const run = upThere()
    goRight(run, () => templateAt(run) === "guardRoom")
    expect(cakesIn(run, numberOf("bandRoom"))).toHaveLength(1)
    run.hero.health = 30
    playUntil(run, () => templateAt(run) === "bandRoom", { left: true })
    playUntil(run, () => run.hero.health > 30, { left: true })
    expect(here(run)).toEqual([])
  })
})

describe("the guard room", () => {
  it("opens when its guards have fallen", () => {
    const run = at("guardRoom", "bandRoom")
    goRight(run, () => run.hero.x > 23 * CELL)
    expect(templateAt(run)).toBe("guardRoom")
    run.rooms[run.at].foes = []
    goRight(run, () => templateAt(run) === "giantTable")
  })
})
