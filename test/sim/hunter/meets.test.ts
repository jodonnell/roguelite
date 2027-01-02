import { describe, expect, it } from "vitest"
import { goesLine } from "@/src/draw/hunter/telling"
import { enterRoom } from "@/src/sim/doors"
import { isBat, REACH, vespergilt } from "@/src/sim/foes/vespergilt"
import { farthestFrom } from "@/src/sim/hunter/flight"
import { holdersOf, isHere, sightOf, WORTH_IT } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { onward } from "@/src/sim/descent"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { sillOf } from "@/src/sim/lordDoors"
import { CELL } from "@/src/sim/grid"
import { isOpenTo } from "@/src/sim/hunter/roads"
import { isWon } from "@/src/sim/room"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isInSight } from "@/src/sim/sight"
import type { Room, Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"
import { apart, chased, emptyCastle, huntOf } from "./hunts"

const SEEDS = [1, 2, 3, 4]

const whats = (events: Run["events"]) =>
  events.flatMap((one) => (one.type === "hunter" ? [one.what] : []))

describe("the hunter in the room of the hero", () => {
  it("comes in by a door, as a bat, and holds no room", () => {
    for (const seed of SEEDS) {
      const run = chased({ seed })
      const hunter = huntOf(run)
      Object.assign(hunter, { hasSeen: false })
      const events = playUntil(run, isHere, {}, 60 * STEPS_PER_SECOND)
      expect(whats(events)).toContain("comes")
      const { foe } = hunter
      expect(isBat(foe)).toBe(true)
      const near = run.rooms[run.at].doors.some(
        ({ box }) =>
          foe.x > box.left - 90 &&
          foe.x < box.right + 90 &&
          foe.y > box.top - 90 &&
          foe.y < box.bottom + 90,
      )
      expect(near).toBe(true)
      expect(run.rooms[run.at].foes).toContain(foe)
      expect(holdersOf(run.rooms[run.at])).toEqual([])
      expect(isWon(run.rooms[run.at])).toBe(true)
    }
  })

  it("finds whoever stands still, and hits nobody who has just come in", () => {
    for (const seed of SEEDS) {
      const run = chased({ seed })
      run.hero.safeSteps = 0
      const { at } = run
      const { health } = run.hero
      Object.assign(huntOf(run), { hasSeen: false })
      playUntil(run, isHere, {}, 60 * STEPS_PER_SECOND)
      let steps = 0
      playUntil(
        run,
        ({ hero }) => {
          steps += 1
          return hero.health < health
        },
        {},
        60 * STEPS_PER_SECOND,
      )
      expect(run.at).toBe(at)
      expect(steps).toBeGreaterThan(STEPS_PER_SECOND)
    }
  })

  it("stays a bat for a while, also if the hero stands by its door", () => {
    const run = chased()
    const { room, foe } = huntOf(run)
    const { exits } = run.castle.rooms[run.at]
    const by = exits.find(({ to }) => to === room)
    if (!by) throw new Error("It isn't next door")
    enterRoom(run, run.at, by.door)
    playUntil(run, isHere)
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(REACH)
    for (let i = 0; i < STEPS_PER_SECOND * 0.9; i += 1) {
      play(run, {}, 1)
      expect(foe.attack).toBe("")
    }
    playUntil(run, () => foe.attack === "dons")
  })

  /** Looks at it for a full second, from the step in which it is first seen there. */
  const seeItNotice = (run: Run) => {
    const { foe } = huntOf(run)
    playUntil(run, () => isInSight(foe, run), {}, 60 * STEPS_PER_SECOND)
    play(run, {}, 1)
    const { x, y } = foe
    run.hero.safeSteps = 0
    const { health } = run.hero
    for (let i = 1; i < STEPS_PER_SECOND - 1; i += 1) {
      play(run, { right: i % 20 < 10, left: i % 20 >= 10 }, 1)
      expect(foe.hunt?.notices).toBe(true)
      expect(isBat(foe)).toBe(true)
      // A bat that is over the edge of a door is put right inside.
      expect(Math.hypot(foe.x - x, foe.y - y)).toBeLessThan(CELL)
      if (foe.x !== run.hero.x)
        expect(foe.facing).toBe(run.hero.x < foe.x ? -1 : 1)
    }
    expect(run.hero.health).toBe(health)
    playUntil(run, () => !foe.hunt?.notices, {}, 10)
  }

  it("stares for a full second as it is first seen in a room", () => {
    for (const seed of SEEDS) {
      const run = chased({ seed })
      Object.assign(huntOf(run), { hasSeen: false })
      playUntil(run, isHere, {}, 60 * STEPS_PER_SECOND)
      seeItNotice(run)
    }
  })

  it("does so each time that somebody comes in to it, also from up close", () => {
    const run = chased()
    const { room, foe } = huntOf(run)
    const from = run.at
    const [{ door, to, by }] = run.castle.rooms[room].exits
    for (let time = 0; time < 2; time += 1) {
      enterRoom(run, room, door)
      Object.assign(huntOf(run), { room, mood: "hunts", lost: 0 })
      Object.assign(foe, { x: run.hero.x + 100, y: run.hero.y - 60 })
      play(run, {}, 1)
      seeItNotice(run)
      enterRoom(run, to, by)
      play(run, {}, 1)
    }
    expect(from).not.toBe(room)
  })

  it("can't hurt anybody before it was seen to stare, wherever it waited", () => {
    for (const seed of SEEDS) {
      const run = emptyCastle({ seed })
      if (!apart(run, 2)) continue
      run.gold = 900
      const hunter = huntOf(run)
      const [{ door }] = run.castle.rooms[hunter.room].exits
      enterRoom(run, hunter.room, door)
      let stared = 0
      playUntil(
        run,
        () => {
          if (hunter.foe.hunt?.notices && isInSight(hunter.foe, run))
            stared += 1
          return hunter.foe.attack === "dons"
        },
        {},
        60 * STEPS_PER_SECOND,
      )
      expect(stared).toBeGreaterThanOrEqual(STEPS_PER_SECOND - 1)
    }
  })

  it("gets out of the way of whoever comes in to it", () => {
    const run = chased()
    const hunter = huntOf(run)
    const { room } = hunter
    const [{ door }] = run.castle.rooms[room].exits
    enterRoom(run, room, door)
    const { foe } = hunter
    Object.assign(foe, { x: run.hero.x + 100, y: run.hero.y - 20 })
    const far = () => Math.hypot(foe.x - run.hero.x, foe.y - run.hero.y)
    const before = far()
    // It notices first, and then it goes.
    const events = play(run, {}, 2 * STEPS_PER_SECOND)
    expect(whats(events)).toContain("shies")
    expect(isBat(foe)).toBe(true)
    // Aside or up, and only as far as the room has it.
    expect(far()).toBeGreaterThan(before * 1.5)
  })

  it("is off by a door if somebody walks in on it that has just driven it off", () => {
    const run = emptyCastle()
    apart(run, 1)
    const hunter = huntOf(run)
    hunter.appetite = 0
    const [{ door }] = run.castle.rooms[hunter.room].exits
    enterRoom(run, hunter.room, door)
    const events = playUntil(run, () => !isHere(run), {}, 3000)
    expect(whats(events)).toContain("leaves")
    expect(hunter.mood).toBe("prowls")
  })

  it("never loses whom it sees, wherever that runs in the room", () => {
    const run = chased()
    const hunter = huntOf(run)
    playUntil(run, isHere, {}, 60 * STEPS_PER_SECOND)
    for (let i = 0; i < 20 * STEPS_PER_SECOND; i += 1) {
      play(run, { right: i % 240 < 120, left: i % 240 >= 120 }, 1)
      if (run.at !== hunter.room) break
      expect(hunter.mood).toBe("hunts")
      expect(sightOf(run)).toBe(1)
    }
  })

  it("has eyes that close once the hero is out of the room, and then gives up", () => {
    const run = chased()
    const hunter = huntOf(run)
    playUntil(run, isHere, {}, 60 * STEPS_PER_SECOND)
    const { at } = run
    const { exits } = run.castle.rooms[at]
    const way = exits.findIndex(({ to }) => isOpenTo(run, to))
    if (way < 0) throw new Error("There is no way out")
    enterRoom(run, exits[way].to, exits[way].by)
    // It is held up, far from the door.
    const { box } = run.rooms[at].doors[way]
    const door = {
      x: (box.left + box.right) / 2,
      y: (box.top + box.bottom) / 2,
    }
    const { x, y } = farthestFrom(run.rooms[at].grid, door)
    let before = sightOf(run)
    const events = playUntil(run, () => {
      Object.assign(hunter.foe, { x, y })
      if (hunter.mood === "hunts") {
        expect(sightOf(run)).toBeLessThanOrEqual(before)
        before = sightOf(run)
      }
      return hunter.mood === "prowls"
    })
    expect(before).toBeLessThan(0.1)
    expect(whats(events)).toContain("loses")
    expect(sightOf(run)).toBe(0)
  })

  it("is still worn out if somebody walks in on it soon after that", () => {
    const run = chased()
    playUntil(run, isHere, {}, 60 * STEPS_PER_SECOND)
    const hunter = huntOf(run)
    hunter.idle = 1e6
    playUntil(run, () => !isHere(run), {}, 60 * STEPS_PER_SECOND)
    const { door } =
      run.castle.rooms[hunter.room].exits.find(({ to }) => to !== run.at) ??
      run.castle.rooms[hunter.room].exits[0]
    enterRoom(run, hunter.room, door)
    const events = play(run, {}, 2)
    expect(whats(events)).toContain("tires")
    expect(whats(events)).not.toContain("comes")
  })

  it("lets whoever has too little gold go by, and says why", () => {
    const run = emptyCastle()
    expect(apart(run, 1)).toBe(true)
    run.gold = WORTH_IT - 1
    const hunter = huntOf(run)
    hunter.appetite = 1
    const [{ door }] = run.castle.rooms[hunter.room].exits
    enterRoom(run, hunter.room, door)
    const events = playUntil(run, () => !isHere(run), {}, 3000)
    expect(whats(events)).toContain("leaves")
    expect(hunter.hunts).toBe(0)
    expect(goesLine(run)).toContain(`${WORTH_IT}`)
  })

  it("is after whoever walks in on it with enough", () => {
    const run = emptyCastle()
    expect(apart(run, 2)).toBe(true)
    run.gold = WORTH_IT
    const hunter = huntOf(run)
    expect(hunter.mood).toBe("prowls")
    const [{ door }] = run.castle.rooms[hunter.room].exits
    enterRoom(run, hunter.room, door)
    const events = playUntil(run, () => !isBat(hunter.foe), {}, 3000)
    expect(whats(events)).not.toContain("leaves")
    expect(hunter.mood).toBe("hunts")
  })

  it("comes after whoever leaves by a door, if that isn't far ahead", () => {
    const run = chased()
    const hunter = huntOf(run)
    playUntil(run, isHere, {}, 4000)
    const { at, hero } = run
    hero.x = hunter.foe.x + REACH
    const { exits } = run.castle.rooms[at]
    const way = exits.findIndex(
      ({ to }) => to !== run.castle.boss && to !== run.castle.start,
    )
    if (way < 0) throw new Error("There is only one way")
    const back = exits[way]
    const door = run.rooms[at].doors[way]
    const { left, right, top, bottom } = door.box
    // Right at the door it would be through it in the next step.
    const middle = (run.rooms[at].grid[0].length * CELL) / 2
    const into = left < middle ? 1 : -1
    Object.assign(hunter.foe, {
      x: (left + right) / 2 + into * 5 * CELL,
      y: (top + bottom) / 2,
    })
    enterRoom(run, back.to, back.by)
    play(run, {}, 1)
    expect(isHere(run)).toBe(false)
    expect(isBat(hunter.foe)).toBe(true)
    expect(run.rooms[at].foes).toEqual([])
    expect(hunter.mood).toBe("hunts")
  })

  const isGated = ({ siege, foes }: Room) =>
    foes.length > 0 && siege !== null && siege.gates.length > 0

  it("doesn't let the gates of a room come down around the two", () => {
    // Not every castle has a room with gates and foes.
    const [run] = [1, 2, 3, 4, 5, 6]
      .map((seed) => newRun({ seed, isHunted: true }))
      .filter(({ rooms }) => rooms.some(isGated))
    const room = run.rooms.findIndex(isGated)
    const [{ door }] = run.castle.rooms[room].exits
    enterRoom(run, room, door)
    const hunter = huntOf(run)
    Object.assign(hunter, { room, mood: "hunts" })
    const [other] = run.rooms[room].foes
    Object.assign(hunter.foe, { x: other.homeX, y: other.homeY })
    run.hero.x += 300
    run.hero.safeSteps = 1e9
    play(run, {}, 60)
    expect(run.rooms[room].siege?.state).toBe("open")
  })
})

describe("the hunter at the great door of a lord", () => {
  it("lets go of whoever has begun to open it", () => {
    const run = emptyCastle()
    const door = run.lordDoors.find(({ to }) => to === run.castle.boss)
    if (!door) throw new Error("The last hall has no door")
    const [{ door: by }] = run.castle.rooms[door.room].exits
    enterRoom(run, door.room, by)
    const { hero } = run
    const way = door.side === "left" ? 1 : -1
    Object.assign(hero, { x: sillOf(door) + way * CELL, y: door.box.bottom })
    Object.assign(hero, { isGrounded: true, safeSteps: 0 })
    const hunter = huntOf(run)
    const { foe } = hunter
    Object.assign(hunter, { room: run.at, mood: "hunts", hasSeen: true })
    play(run, {}, 1)
    Object.assign(foe, { x: hero.x + way * 200, y: hero.y - 60 })
    playUntil(run, () => foe.mood === "windup" && foe.attack !== "dons")
    const { health } = hero
    const events = playUntil(run, () => run.at === door.to, { up: true })
    expect(hero.health).toBe(health)
    expect(hunter.mood).toBe("prowls")
    expect(whats(events)).toContain("loses")
    expect(run.rooms[run.at].foes).not.toContain(foe)
  })
})

describe("the wounds of the hunter", () => {
  const fellIt = (run: Run) => {
    const { foe } = huntOf(run)
    playUntil(run, () => foe.attack === "stands", {}, 60 * STEPS_PER_SECOND)
    hurtFoe(run, foe, 1e6, 1)
  }
  const met = () => {
    const run = chased()
    playUntil(run, isHere, {}, 4000)
    return { run, hunter: huntOf(run) }
  }

  it("stay from one meeting to the next, and into the next part", () => {
    const { run, hunter } = met()
    const { health } = hunter.foe
    hurtFoe(run, hunter.foe, 50, 1)
    const left = hunter.foe.health
    expect(left).toBeLessThan(health)
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    play(run, {}, 30)
    expect(hunter.foe.health).toBe(left)
    run.last = 4
    run.passing = 1e6
    const next = onward(run)
    expect(next).not.toBe(run)
    expect(huntOf(next).foe.health).toBe(left)
  })

  it("mend a little with each hit that it lands, but never beyond whole", () => {
    const { run, hunter } = met()
    const { foe } = hunter
    const minute = 60 * STEPS_PER_SECOND
    const isHit = ({ events }: Run) =>
      events.some(({ type }) => type === "heroHurt")
    // No blow throws it out by the door that it stands at.
    run.stats.weight = 1e6
    const beHit = () => {
      Object.assign(run.hero, { safeSteps: 0, health: run.stats.health })
      const events = playUntil(run, isHit, {}, minute)
      return [...events, ...play(run, {}, 30)]
    }
    expect(whats(beHit())).not.toContain("feeds")
    expect(foe.health).toBe(vespergilt.health)
    foe.health *= 0.8
    const { health } = foe
    expect(whats(beHit())).toContain("feeds")
    expect(foe.health).toBeGreaterThan(health)
    expect(foe.health).toBeLessThan(vespergilt.health)
  })

  it("don't drive it off: it stays until one of them is beaten", () => {
    const { run, hunter } = met()
    const { foe } = hunter
    playUntil(run, () => foe.attack === "stands", {}, 60 * STEPS_PER_SECOND)
    hurtFoe(run, foe, vespergilt.health * 0.7, 1)
    play(run, {}, STEPS_PER_SECOND)
    expect(hunter.mood).toBe("hunts")
  })

  it("knock the bat down in the end, and then it takes one more blow", () => {
    const { run, hunter } = met()
    const { foe } = hunter
    hurtFoe(run, foe, 1e6, 1)
    expect(whats(run.events)).toEqual(expect.arrayContaining(["bursts"]))
    expect(hunter.isBeaten).toBe(false)
    expect(isBat(foe)).toBe(false)
    play(run, {}, STEPS_PER_SECOND / 2)
    hurtFoe(run, foe, 5, 1)
    expect(hunter.isBeaten).toBe(true)
  })

  it("end in a hoard, and it is gone for the rest of the run", () => {
    const { run } = met()
    fellIt(run)
    expect(whats(run.events)).toContain("beaten")
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(5)
    expect(run.rooms[run.at].foes).toEqual([])
    run.last = 4
    run.passing = 1e6
    const next = onward(run)
    next.gold = 1e5
    play(next, {}, 60 * STEPS_PER_SECOND)
    expect(huntOf(next).isBeaten).toBe(true)
    expect(isHere(next)).toBe(false)
  })

  it("are a deed, and are remembered by the family", () => {
    const { run } = met()
    const legacy = createLegacy(1)
    fellIt(run)
    play(run, {}, STEPS_PER_SECOND)
    expect(run.deeds.done).toContain("noInterest")
    run.ending = "fallen"
    endRun(legacy, run)
    expect(legacy.hasMetHunter).toBe(true)
    expect(legacy.family.at(-1)?.hasBeatenHunter).toBe(true)
  })
})
