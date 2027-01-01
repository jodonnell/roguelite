import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { isBat, REACH, vespergilt } from "@/src/sim/foes/vespergilt"
import { holdersOf, isHere } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { onward } from "@/src/sim/descent"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { sillOf } from "@/src/sim/lordDoors"
import { CELL } from "@/src/sim/grid"
import { isWon } from "@/src/sim/room"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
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

  it("gets out of the way of whoever comes in to it", () => {
    const run = chased()
    const hunter = huntOf(run)
    const { room } = hunter
    const [{ door }] = run.castle.rooms[room].exits
    enterRoom(run, room, door)
    Object.assign(hunter.foe, { x: run.hero.x + 100, y: run.hero.y - 20 })
    const events = play(run, {}, STEPS_PER_SECOND)
    expect(whats(events)).toContain("shies")
    expect(isBat(hunter.foe)).toBe(true)
    const { foe } = hunter
    // Aside or up, as the room has it.
    const far = Math.hypot(foe.x - run.hero.x, foe.y - run.hero.y)
    expect(far).toBeGreaterThan(200)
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

  it("is after whoever walks in on it, however little gold they have", () => {
    const run = emptyCastle()
    expect(apart(run, 2)).toBe(true)
    run.gold = 0
    const hunter = huntOf(run)
    expect(hunter.mood).toBe("prowls")
    const [{ door }] = run.castle.rooms[hunter.room].exits
    enterRoom(run, hunter.room, door)
    const events = playUntil(run, () => !isBat(hunter.foe), {}, 3000)
    expect(whats(events)).not.toContain("leaves")
    expect(hunter.mood).toBe("hunts")
  })

  const bitten = (isHungry: boolean, health = Infinity) => {
    const run = emptyCastle()
    apart(run, 2)
    const hunter = huntOf(run)
    if (isHungry) Object.assign(hunter, { mood: "hunts", appetite: 1 })
    const [{ door }] = run.castle.rooms[hunter.room].exits
    enterRoom(run, hunter.room, door)
    Object.assign(run.hero, {
      safeSteps: 0,
      health: Math.min(health, run.stats.health),
    })
    run.stats.weight = 1e6
    const isHit = () => run.events.some(({ type }) => type === "heroHurt")
    playUntil(run, isHit, {}, 60 * STEPS_PER_SECOND)
    run.hero.safeSteps = 1e9
    return { run, hunter }
  }

  it("only has a taste of whoever walks in on it, and is off", () => {
    const { run, hunter } = bitten(false)
    playUntil(run, () => !isHere(run), {}, 30 * STEPS_PER_SECOND)
    expect(hunter.mood).toBe("prowls")
    expect(hunter.appetite).toBeLessThan(0.1)
  })

  it("fells nobody with that taste, and anybody if it is hungry", () => {
    expect(bitten(false, 10).run.hero.health).toBeGreaterThan(0)
    expect(bitten(true, 10).run.ending).toBe("fallen")
  })

  it("stays for more if it came because it was hungry", () => {
    const { run, hunter } = bitten(true)
    play(run, {}, STEPS_PER_SECOND)
    expect(hunter.mood).toBe("hunts")
  })

  it("comes after whoever leaves by a door, if that isn't far ahead", () => {
    const run = chased()
    const hunter = huntOf(run)
    playUntil(run, isHere, {}, 4000)
    const { at, hero } = run
    hero.x = hunter.foe.x + REACH
    const back = run.castle.rooms[at].exits.find(
      ({ to }) => to !== run.castle.boss && to !== run.castle.start,
    )
    if (!back) throw new Error("There is only one way")
    const [door] = run.rooms[at].doors
    const { left, right, top, bottom } = door.box
    Object.assign(hunter.foe, {
      x: Math.max(300, (left + right) / 2),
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

  it("make it break off before long, lighter by some gold", () => {
    const { run, hunter } = met()
    const { foe } = hunter
    hurtFoe(run, foe, vespergilt.health / 10, 1)
    play(run, {}, 5)
    expect(hunter.mood).toBe("hunts")
    // Once it has its own shape, it loses all that a blow takes.
    const minute = 60 * STEPS_PER_SECOND
    playUntil(run, () => foe.attack === "stands", {}, minute)
    hurtFoe(run, foe, vespergilt.health / 2, 1)
    expect(foe.health).toBeGreaterThan(0)
    const events = playUntil(run, () => hunter.mood === "prowls")
    expect(whats(events)).toContain("flees")
    expect(hunter.appetite).toBeLessThan(0.1)
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(0)
    playUntil(run, () => !isHere(run), {}, minute)
    expect(hunter.isBeaten).toBe(false)
  })

  it("don't drive it off as long as the hero is worse off", () => {
    const { run, hunter } = met()
    const { foe } = hunter
    playUntil(run, () => foe.attack === "stands", {}, 60 * STEPS_PER_SECOND)
    run.hero.health = run.stats.health / 4
    hurtFoe(run, foe, vespergilt.health / 2, 1)
    play(run, {}, STEPS_PER_SECOND / 2)
    expect(hunter.mood).toBe("hunts")
    run.hero.health = run.stats.health
    play(run, {}, STEPS_PER_SECOND / 2)
    expect(hunter.mood).toBe("prowls")
  })

  it("end in a hoard, and it is gone for the rest of the run", () => {
    const { run, hunter } = met()
    hurtFoe(run, hunter.foe, 1e6, 1)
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
    const { run, hunter } = met()
    const legacy = createLegacy(1)
    hurtFoe(run, hunter.foe, 1e6, 1)
    play(run, {}, STEPS_PER_SECOND)
    expect(run.deeds.done).toContain("noInterest")
    run.ending = "fallen"
    endRun(legacy, run)
    expect(legacy.hasMetHunter).toBe(true)
    expect(legacy.family.at(-1)?.hasBeatenHunter).toBe(true)
  })
})
