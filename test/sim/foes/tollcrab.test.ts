import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { CELL, ROOM_COLUMNS } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"

const bossOf = (run: Run) => run.rooms[run.at].foes[0]

/** A run in which the hero has just walked in on the boss. */
const atBoss = (seed = 1) => {
  const run = newRun({ seed })
  const { boss, rooms } = run.castle
  const [side, before] = Object.entries(rooms[boss].exits)[0]
  run.at = before
  enterRoom(run, boss, side as Side)
  return run
}
/** The same, once the boss has come down and can be hurt. */
const atLandedBoss = () => {
  const run = atBoss()
  playUntil(run, () => bossOf(run).isGrounded)
  play(run, {}, 1)
  return run
}
/** Lets the boss get on with it, against a hero that nothing hurts. */
const watch = (run: Run, steps: number, each: () => void) => {
  for (let i = 0; i < steps; i += 1) {
    run.hero.safeSteps = 100
    play(run, {}, 1)
    each()
  }
}

describe("the tollcrab", () => {
  it("shuts the doors behind the hero", () => {
    const run = atBoss()
    for (const way of [{ left: true }, { right: true }]) {
      run.hero.safeSteps = 10_000
      play(run, way, 400)
      expect(run.at).toBe(run.castle.boss)
    }
  })

  it("comes down from the ceiling with a thud, before it does anything", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const thuds = (steps: number) =>
      play(run, {}, steps, () => boss.mood !== "idle").filter(
        ({ type }) => type === "thud",
      )
    const top = boss.y
    expect(thuds(10)).toEqual([])
    expect(boss.y).toBeGreaterThan(top)
    expect(boss.isGrounded).toBe(false)
    const x = boss.x
    expect(thuds(1000)).toHaveLength(1)
    expect(boss.isGrounded).toBe(true)
    expect(boss.x).toBe(x)
    expect(boss.mood).toBe("windup")
  })

  it("can't be hurt or held up while it comes down", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const undisturbed = atBoss()
    while (!boss.isGrounded) {
      hurtFoe(run, boss, boss.health, 1)
      play(run, {}, 1)
      play(undisturbed, {}, 1)
      expect(boss.y).toBe(bossOf(undisturbed).y)
    }
    expect(run.ending).toBeNull()
    expect(boss.health).toBe(tollcrab.health)
    play(run, {}, 1)
    hurtFoe(run, boss, 1, 1)
    expect(boss.health).toBe(tollcrab.health - 1)
  })

  it("has several attacks, and never the same twice in a row", () => {
    const run = atBoss()
    const attacks: string[] = []
    let last = ""
    watch(run, 4000, () => {
      const { mood, attack } = bossOf(run)
      if (mood === "windup" && last !== "windup") attacks.push(attack)
      last = mood
    })
    expect(new Set(attacks)).toEqual(new Set(["toll", "scuttle", "peal"]))
    attacks.forEach((attack, i) => expect(attack).not.toBe(attacks[i - 1]))
  })

  it("tells how much shorter its wind-ups are once it hurries", () => {
    const windupSteps = (health: number) => {
      const run = atBoss()
      const boss = bossOf(run)
      Object.assign(boss, { health, mood: "windup", attack: "toll" })
      let steps = 0
      while (boss.mood === "windup") watch(run, 1, () => (steps += 1))
      return { steps, pace: tollcrab.pace?.(boss) }
    }
    const calm = windupSteps(tollcrab.health)
    const hurried = windupSteps(tollcrab.health / 2 - 1)
    expect(calm.pace).toBe(1)
    expect(hurried.steps).toBeLessThan(calm.steps)
    expect(hurried.steps).toBe(Math.ceil(calm.steps * (hurried.pace ?? 1)))
  })

  it("tolls waves along the floor, which a jump clears", () => {
    const run = atBoss()
    const boss = bossOf(run)
    boss.x = (ROOM_COLUMNS * CELL) / 2
    boss.mood = "windup"
    boss.attack = "toll"
    playUntil(run, ({ shots }) => shots.length > 0)
    expect(run.shots.map(({ vx }) => Math.sign(vx)).sort()).toEqual([-1, 1])
    const isClose = ({ hero, shots }: Run) =>
      shots.some(({ x }) => Math.abs(x - hero.x) < 2.5 * CELL)
    Object.assign(boss, { mood: "rest", moodSteps: -10_000 })
    playUntil(run, isClose)
    playUntil(run, ({ shots }) => shots.length === 0, { jump: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("isn't thrown about or stopped by blows", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "windup"
    boss.attack = "peal"
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  it("wins the run when it falls, and its gold comes to the hero", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("won")
    playUntil(run, () => run.rooms[run.at].loot.length === 0)
    expect(run.gold).toBeGreaterThan(0)
  })
})
