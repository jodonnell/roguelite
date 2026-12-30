import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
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

  /** Bounces on the boss again and again, until something is so. */
  const bounceUntil = (run: Run, until: (run: Run) => boolean) => {
    const boss = bossOf(run)
    const { hero } = run
    Object.assign(hero, { x: boss.x, y: boss.y - boss.height - 3 * CELL })
    let bounces = 0
    for (let i = 0; i < 600 && !until(run); i += 1) {
      const isOver = hero.vy > 0 && hero.move === "free"
      const events = play(run, { down: isOver, attack: isOver }, 1)
      bounces += events.filter(({ type }) => type === "bounce").length
    }
    return bounces
  }
  /** The boss does nothing for as long as a test takes. */
  const letRest = (boss: Foe) =>
    Object.assign(boss, { attack: "toll", mood: "rest", moodSteps: -10_000 })
  const isShrugging = (run: Run) => bossOf(run).attack === "shrug"

  it("lets the hero bounce on it a few times, then warns, and throws it off", () => {
    const run = atBoss()
    letRest(bossOf(run))
    const bounces = bounceUntil(run, isShrugging)
    expect(bounces).toBeGreaterThan(1)
    expect(bossOf(run).mood).toBe("windup")
    expect(run.hero.health).toBe(run.stats.health)
    bounceUntil(run, ({ hero, stats }) => hero.health < stats.health)
    expect(run.hero.move).toBe("hurt")
    expect(bossOf(run).attack).toBe("shrug")
  })

  it("throws off nobody who has got down in time", () => {
    const run = atBoss()
    const boss = bossOf(run)
    letRest(boss)
    bounceUntil(run, isShrugging)
    const isDone = () => boss.mood === "rest"
    playUntil(run, isDone, { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("forgets the bounces of a hero that comes down in between", () => {
    const run = atBoss()
    const boss = bossOf(run)
    letRest(boss)
    for (let i = 0; i < 5; i += 1) {
      bounceUntil(run, () => boss.bounces > 0)
      Object.assign(run.hero, { x: 3 * CELL, safeSteps: 100 })
      playUntil(run, ({ hero }) => hero.isGrounded)
    }
    expect(boss.attack).not.toBe("shrug")
  })

  it("isn't thrown about or stopped by blows", () => {
    const run = atBoss()
    const boss = bossOf(run)
    boss.mood = "windup"
    boss.attack = "peal"
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  it("wins the run when it falls, and its gold comes to the hero", () => {
    const run = atBoss()
    const boss = bossOf(run)
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("won")
    playUntil(run, () => run.rooms[run.at].loot.length === 0)
    expect(run.gold).toBeGreaterThan(0)
  })
})
