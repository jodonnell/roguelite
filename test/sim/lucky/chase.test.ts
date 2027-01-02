import { WORTH_IT } from "@/src/sim/hunter/hunter"
import { describe, expect, it } from "vitest"
import { goDeeper } from "@/src/sim/descent"
import { enterRoom } from "@/src/sim/doors"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"
import { boxOf } from "@/src/sim/body"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { isFit } from "@/src/sim/lucky/rooms"
import { NO_INPUT } from "@/src/sim/input"
import { isWon } from "@/src/sim/room"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  castleWith,
  chaseIt,
  luckWith,
  luckyOf,
  meetIt,
  ordinary,
} from "./chases"

describe("the lucky one", () => {
  it.each(ordinary)(
    "gasps, runs, is cornered and beaten as a %s",
    (kind) => {
      const run = castleWith(luckWith(kind))
      meetIt(run)
      const lucky = luckyOf(run)
      const moods = new Set<string>()
      let fled = 0
      for (let step = 0; step < 90 * STEPS_PER_SECOND; step += 1) {
        moods.add(lucky.mood)
        if (lucky.mood === "fights") break
        if (lucky.mood === "flees") fled += 1
        chaseIt(run)
        expect(isFit(run, lucky.room)).toBe(true)
        // What the hero is to follow can't be far out of its sight.
        const { grid } = run.rooms[lucky.room]
        const { left, right, bottom } = boxOf(lucky.foe)
        expect((left + right) / 2).toBeGreaterThan(0)
        expect((left + right) / 2).toBeLessThan(grid[0].length * 60)
        expect(bottom).toBeLessThan((grid.length + 1) * 60)
      }
      expect([...moods]).toEqual([
        "struts",
        "gasps",
        "flees",
        "pants",
        "fights",
      ])
      expect(fled).toBeLessThan(45 * STEPS_PER_SECOND)
      const gold = () =>
        run.gold +
        run.rooms
          .flatMap(({ loot }) => loot)
          .reduce((sum, { value }) => sum + value, 0)
      for (
        let blow = 0;
        blow < 400 && run.lucky?.mood !== "beaten";
        blow += 1
      ) {
        lucky.foe.safeSteps = 0
        hurtFoe(run, lucky.foe, 12, 1, { isMighty: true })
        stepRun(run, NO_INPUT)
      }
      expect(lucky.mood).toBe("beaten")
      expect(gold()).toBeGreaterThanOrEqual(200)
      // The chase has cost something, and it has brought cake.
      expect(run.rooms[run.at].loot.some(({ look }) => look === "cake")).toBe(
        true,
      )
      expect(run.rooms[run.at].foes).not.toContain(lucky.foe)
    },
    20_000,
  )

  it("is hunted alone: the hunter waits until that is over", () => {
    const run = castleWith(luckWith("biter"), { isHunted: true })
    meetIt(run)
    const { hunter } = run
    if (!hunter) throw new Error("There is no hunter")
    while (luckyOf(run).mood === "struts") chaseIt(run)
    // All that the hunter needs is there.
    Object.assign(hunter, { mood: "prowls", appetite: 1 })
    run.gold += WORTH_IT
    while (luckyOf(run).mood !== "fights") {
      chaseIt(run)
      expect(hunter.mood).toBe("prowls")
    }
    luckyOf(run).mood = "beaten"
    for (let i = 0; i < 9e3 && hunter.mood === "prowls"; i += 1)
      stepRun(run, NO_INPUT)
    expect(hunter.mood).toBe("hunts")
  }, 20_000)

  it("doesn't hold up the clearing of a room", () => {
    const run = castleWith(luckWith("biter"))
    meetIt(run)
    expect(run.rooms[run.at].foes).toHaveLength(1)
    expect(isWon(run.rooms[run.at])).toBe(true)
  })

  it("harms nobody and isn't felled as long as it runs", () => {
    const run = castleWith(luckWith("gavelkind"))
    meetIt(run)
    const lucky = luckyOf(run)
    while (lucky.mood !== "flees") stepRun(run, NO_INPUT)
    run.hero.safeSteps = 0
    const { health } = run.hero
    Object.assign(run.hero, { x: lucky.foe.x, y: lucky.foe.y })
    hurtFoe(run, lucky.foe, 1e6, 1, { isMighty: true })
    stepRun(run, NO_INPUT)
    expect(run.hero.health).toBe(health)
    expect(lucky.foe.health).toBeGreaterThan(0)
  })

  it("has more to it than others of its kind", () => {
    const run = castleWith(luckWith("pewter"))
    expect(luckyOf(run).foe.health).toBeGreaterThan(kindOf("pewter").health)
  })

  it("keeps its wounds once it is cornered", () => {
    const run = castleWith(luckWith("pewter"))
    meetIt(run)
    const lucky = luckyOf(run)
    const { health: whole } = lucky.foe
    for (let step = 0; step < 90 * STEPS_PER_SECOND; step += 1) {
      if (lucky.mood === "fights") break
      const isHit = lucky.mood === "flees" && lucky.room === run.at
      if (isHit && step % STEPS_PER_SECOND === 0)
        hurtFoe(run, lucky.foe, whole / 20, 1)
      const { health } = lucky.foe
      chaseIt(run)
      expect(lucky.foe.health).toBeLessThanOrEqual(health)
    }
    expect(lucky.mood).toBe("fights")
    expect(lucky.foe.health).toBeLessThan(whole)
    expect(lucky.foe.health).toBeGreaterThanOrEqual(kindOf("pewter").health)
  })

  it("is too frightened to guard itself", () => {
    const run = castleWith(luckWith("pewter"))
    meetIt(run)
    const { foe } = luckyOf(run)
    for (const luck of ["runs", "fights"] as const) {
      Object.assign(foe, { luck, mood: "idle", safeSteps: 0 })
      Object.assign(run.hero, { x: foe.x - foe.width, y: foe.y })
      const { health } = foe
      hurtFoe(run, foe, 5, 1)
      expect(foe.health).toBeLessThan(health)
    }
  })

  /** One that has just run out by a door, with the hero left behind. */
  const gone = () => {
    for (let seed = 1; seed < 20; seed += 1) {
      const run = castleWith(luckWith("biter"), { seed })
      meetIt(run)
      const lucky = luckyOf(run)
      for (let step = 0; step < 30 * STEPS_PER_SECOND; step += 1) {
        chaseIt(run)
        if (lucky.mood === "flees" && lucky.room !== run.at) return run
      }
    }
    throw new Error("It never goes out by a door")
  }
  const sayings = (run: Run, steps: number) => {
    const all: string[] = []
    for (let step = 0; step < steps; step += 1) {
      stepRun(run, NO_INPUT)
      for (const event of run.events)
        if (event.type === "lucky") all.push(event.what)
    }
    return all
  }

  it("triumphs once over a hero that falls to it", () => {
    const run = castleWith(luckWith("biter"))
    meetIt(run)
    const { foe } = luckyOf(run)
    while (luckyOf(run).mood !== "fights") chaseIt(run)
    Object.assign(run.hero, { health: 1, eggs: 0, safeSteps: 0 })
    hurtHero(run, 5, 1, { foe })
    expect(run.ending).toBe("fallen")
    const said = sayings(run, 10 * STEPS_PER_SECOND)
    expect(said).toEqual(["triumphs"])
  })

  it("waits in the next room, and is heard from there", () => {
    const run = gone()
    const lucky = luckyOf(run)
    const { room } = lucky
    const said = sayings(run, 60 * STEPS_PER_SECOND)
    expect(said.filter((what) => what === "shouts").length).toBeGreaterThan(1)
    expect(said.length).toBeLessThan(10)
    expect(lucky).toMatchObject({ room, mood: "flees" })
  })

  it("is met again by who has lost it", () => {
    const run = gone()
    const lucky = luckyOf(run)
    // Somewhere else, a long way off.
    enterRoom(run, run.castle.boss, 0)
    run.rooms[run.at].foes = []
    stepRun(run, NO_INPUT)
    expect(lucky.mood).toBe("hides")
    meetIt(run)
    const said = sayings(run, 3 * STEPS_PER_SECOND)
    expect(said).toContain("again")
  })

  it("loses coins as it runs, but keeps most for the end", () => {
    const run = castleWith(luckWith("biter"))
    meetIt(run)
    const lucky = luckyOf(run)
    while (lucky.mood !== "pants") chaseIt(run)
    expect(lucky.gold).toBeLessThan(200)
    expect(lucky.gold).toBeGreaterThanOrEqual(100)
  })

  it.each([1, 2, 3])("has each of %i hats slip over its eyes", (count) => {
    const hat = { hero: "miller", name: "Ada" } as const
    const hats = Array.from({ length: count }, () => hat)
    const run = castleWith(luckWith("gavelkind", { hats }))
    meetIt(run)
    const lucky = luckyOf(run)
    while (lucky.mood !== "fights") chaseIt(run)
    run.hero.x = -1e4
    let slips = 0
    while (lucky.foe.health > 1) {
      lucky.foe.health -= 1
      for (let step = 0; step < 4; step += 1) {
        const wasBlind = lucky.blindSteps > 0
        stepRun(run, NO_INPUT)
        if (!wasBlind && lucky.blindSteps > 0) slips += 1
      }
    }
    expect(slips).toBe(count)
  })

  it("goes along into the next part, with what it has", () => {
    const run = castleWith(luckWith("biter"), { last: 1 })
    luckyOf(run).gold = 120
    const next = goDeeper(run)
    expect(luckyOf(next)).toMatchObject({ gold: 120, mood: "hides" })
  })

  it("leaves the castle as it would be without it", () => {
    const [there, without] = [luckWith("biter"), undefined].map((luck) => {
      const { castle, rooms, random } = newRun({ seed: 4, luck })
      return { castle, rooms, random }
    })
    expect(there).toEqual(without)
  })
})
