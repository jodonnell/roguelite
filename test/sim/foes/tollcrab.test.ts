import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { clawsOf } from "@/src/sim/foes/tollcrabClaws"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { hurtFoe, touchFoes } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { atBoss as atBossOf, play, playUntil } from "../play"

const bossOf = (run: Run) => run.rooms[run.at].foes[0]

/** A run in which the hero has just walked in on the boss. */
const atBoss = () => atBossOf("bellChamber")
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
    // Its bell is open only while it stands.
    boss.mood = "rest"
    hurtFoe(run, boss, 1, 1)
    expect(boss.health).toBe(tollcrab.health - 1)
  })

  /** Takes so much of its health that it has cracked this often. */
  const crackTo = (run: Run, cracks: number) => {
    const boss = bossOf(run)
    while (boss.cracks < cracks) {
      boss.health -= tollcrab.health / 50
      watch(run, 1, () => {})
    }
    playUntil(run, () => boss.mood === "idle", {}, 400)
    return boss
  }
  /** All that it begins in so many steps, in turn. */
  const attacksOf = (run: Run, steps: number) => {
    const attacks: string[] = []
    let last = ""
    watch(run, steps, () => {
      const { mood, attack } = bossOf(run)
      if (mood === "windup" && last !== "windup") attacks.push(attack)
      last = mood
    })
    return attacks
  }

  it("has several attacks, and never the same twice in a row", () => {
    const attacks = attacksOf(atLandedBoss(), 4000)
    expect(new Set(attacks)).toEqual(new Set(["toll", "scuttle", "peal"]))
    attacks.forEach((attack, i) => expect(attack).not.toBe(attacks[i - 1]))
  })

  it("cracks twice as it loses its health, and is dazed each time", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "windup"
    boss.attack = "toll"
    const cracked: number[] = []
    while (boss.health > tollcrab.health / 50) {
      boss.health -= tollcrab.health / 50
      const before = boss.cracks
      watch(run, 1, () => {
        if (!run.events.some(({ type }) => type === "crack")) return
        cracked.push(boss.health / tollcrab.health)
        expect(boss.cracks).toBe(before + 1)
        expect(boss.mood).toBe("rest")
      })
    }
    expect(cracked).toHaveLength(2)
    expect(cracked[0]).toBeGreaterThan(0.5)
    expect(cracked[1]).toBeLessThan(0.5)
  })

  it("tells how much shorter its wind-ups are with each crack", () => {
    const windupSteps = (cracks: number) => {
      const run = atLandedBoss()
      const boss = crackTo(run, cracks)
      Object.assign(boss, { mood: "windup", moodSteps: 0, attack: "scuttle" })
      let steps = 0
      while (boss.mood === "windup") watch(run, 1, () => (steps += 1))
      return { steps, pace: tollcrab.pace?.(boss) ?? 1 }
    }
    const [calm, hurried, wild] = [0, 1, 2].map(windupSteps)
    expect(calm.pace).toBe(1)
    expect(hurried.steps).toBeLessThan(calm.steps)
    expect(wild.steps).toBeLessThan(hurried.steps)
    expect(wild.steps).toBe(Math.ceil(calm.steps * wild.pace))
  })

  it("creeps nearer at first, then keeps its distance, then hops nearer", () => {
    /** How much nearer it gets, and whether it leaves the floor for it. */
    const gait = (cracks: number, distance: number) => {
      const run = atLandedBoss()
      const boss = crackTo(run, cracks)
      boss.x = (SCREEN_COLUMNS * CELL) / 2
      Object.assign(run.hero, { x: boss.x - distance, vx: 0 })
      Object.assign(boss, { mood: "idle", moodSteps: 0, vx: 0 })
      // As if it had attacked before
      boss.attack ||= "toll"
      let isUp = false
      watch(run, 20, () => (isUp ||= !boss.isGrounded))
      return { nearer: distance - (boss.x - run.hero.x), isUp }
    }
    expect(gait(0, 4 * CELL).nearer).toBeGreaterThan(0)
    expect(gait(0, 4 * CELL).isUp).toBe(false)
    expect(gait(1, 4 * CELL).nearer).toBeLessThan(0)
    expect(gait(1, 12 * CELL).nearer).toBeGreaterThan(0)
    expect(gait(2, 6 * CELL).nearer).toBeGreaterThan(0)
    expect(gait(2, 6 * CELL).isUp).toBe(true)
  })

  it("tolls waves along the floor, which a jump clears", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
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
    const run = atLandedBoss()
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
    const run = atLandedBoss()
    const boss = bossOf(run)
    letRest(boss)
    bounceUntil(run, isShrugging)
    const isDone = () => boss.mood === "rest"
    playUntil(run, isDone, { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("forgets the bounces of a hero that comes down in between", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    letRest(boss)
    for (let i = 0; i < 5; i += 1) {
      bounceUntil(run, () => boss.bounces > 0)
      Object.assign(run.hero, { x: 3 * CELL, safeSteps: 100 })
      playUntil(run, ({ hero }) => hero.isGrounded)
    }
    expect(boss.attack).not.toBe("shrug")
  })

  /** Has the boss begin an attack in the middle of the room. */
  const beginIn = (run: Run, attack: string) => {
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
    Object.assign(boss, { mood: "windup", moodSteps: 0, attack, vx: 0 })
    return boss
  }

  it("keeps its bell shut while it moves, and is hurt where it stands", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const isHurtIn = (what: Partial<Foe>) => {
      Object.assign(boss, { health: tollcrab.health, ...what })
      hurtFoe(run, boss, 1, 1)
      return boss.health < tollcrab.health
    }
    expect(isHurtIn({ mood: "idle" })).toBe(false)
    expect(isHurtIn({ mood: "strike", attack: "scuttle" })).toBe(false)
    expect(isHurtIn({ mood: "windup", attack: "scuttle" })).toBe(true)
    expect(isHurtIn({ mood: "strike", attack: "toll" })).toBe(true)
    expect(isHurtIn({ mood: "rest", attack: "scuttle" })).toBe(true)
  })

  it("is not hurt from above once it hums, but from the side", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const losesTo = (feet: number) => {
      const { health } = boss
      run.hero.y = feet
      hurtFoe(run, boss, 1, 1)
      return health - boss.health
    }
    boss.attack = "shrug"
    for (const mood of ["windup", "strike", "rest"] as const) {
      boss.mood = mood
      expect(losesTo(boss.y - boss.height)).toBe(0)
      expect(losesTo(boss.y)).toBe(1)
    }
  })

  it("can't be hurt while it cracks", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.health = tollcrab.health / 2
    watch(run, 1, () => {})
    expect(boss.attack).toBe("crack")
    hurtFoe(run, boss, 1, 1)
    expect(boss.health).toBe(tollcrab.health / 2)
  })

  it("knows more attacks after each crack", () => {
    const known = [0, 1, 2].map((cracks) => {
      const run = atLandedBoss()
      crackTo(run, cracks)
      return new Set(attacksOf(run, 6000))
    })
    const isNew = (i: number) =>
      [...known[i]].filter((attack) => !known[i - 1].has(attack))
    expect(isNew(1)).toContain("echo")
    expect(isNew(1)).toContain("hang")
    expect(isNew(2)).toContain("fling")
  })

  it("has the walls send its toll back, from both sides", () => {
    const run = atLandedBoss()
    beginIn(run, "echo")
    run.hero.x = 8 * CELL
    playUntil(run, ({ shots }) => shots.length > 0)
    expect(run.shots.map(({ look }) => look)).toEqual(["wave", "wave"])
    for (const { x, vx } of run.shots) {
      // Each comes in from the wall that it is at.
      const middle = (SCREEN_COLUMNS * CELL) / 2
      expect(Math.sign(vx)).toBe(Math.sign(middle - x))
      expect(Math.abs(middle - x)).toBeGreaterThan(middle - 3 * CELL)
    }
  })

  it("sends no echo out of a wall that the hero stands at", () => {
    const run = atLandedBoss()
    beginIn(run, "echo")
    run.hero.x = 2 * CELL
    playUntil(run, ({ shots }) => shots.length > 0)
    expect(run.shots).toHaveLength(1)
    expect(run.shots[0].vx).toBeLessThan(0)
  })

  it("hangs over the hero, warns again, and drops where it hung", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "hang")
    run.hero.x = 6 * CELL
    const floor = boss.y
    playUntil(run, () => boss.attack === "drop")
    expect(boss.mood).toBe("windup")
    expect(boss.y).toBeLessThan(floor - boss.height)
    expect(Math.abs(boss.x - run.hero.x)).toBeLessThan(boss.width / 2)
    // There is time to walk out from under it, even for a slow hero.
    const { x } = boss
    playUntil(run, () => boss.mood === "rest", { right: true })
    expect(boss.x).toBe(x)
    expect(boss.y).toBe(floor)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("falls down if it cracks up there", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "hang")
    const floor = boss.y
    playUntil(run, () => boss.y < floor - boss.height)
    boss.health = tollcrab.health * 0.6
    watch(run, 60, () => {})
    expect(boss.attack).toBe("crack")
    expect(boss.y).toBe(floor)
  })

  it("flings its bell out along the floor, and gets it back", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "fling")
    boss.facing = -1
    run.hero.x = 6 * CELL
    playUntil(run, ({ shots }) => shots.length > 0)
    const [thrown] = run.shots
    let farthest = boss.x
    let isBare = true
    while (run.shots.includes(thrown)) {
      watch(run, 1, () => {
        farthest = Math.min(farthest, thrown.x)
        isBare &&= boss.mood === "strike" && boss.vx === 0
      })
    }
    // It went past the hero, never into the wall, and is home when it is gone.
    expect(farthest).toBeLessThan(run.hero.x)
    expect(farthest).toBeGreaterThan(CELL)
    expect(Math.abs(thrown.x - boss.x)).toBeLessThan(boss.width / 2)
    expect(isBare).toBe(true)
  })

  it("isn't thrown about or stopped by blows", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "windup"
    boss.attack = "peal"
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  /** The claw that is farthest out, on the side that it faces or behind. */
  const clawOf = (boss: Foe, way: 1 | -1) => {
    const claws = clawsOf(boss).map(({ box, hurts }) => ({
      ...box,
      hurts,
      x: (box.left + box.right) / 2,
    }))
    const [claw] = claws.sort((a, b) => (b.x - a.x) * boss.facing * way)
    return claw
  }
  /** The boss as it is in this mood, in the middle of the room. */
  const poseIn = (run: Run, mood: Foe["mood"], attack: string, steps = 30) => {
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
    return Object.assign(boss, { mood, attack, moodSteps: steps, vx: 0 })
  }
  /** Puts the hero where a claw is, but clear of the body. */
  const putAt = (run: Run, claw: ReturnType<typeof clawOf>) => {
    const boss = bossOf(run)
    const { hero } = run
    const isRight = claw.x > boss.x
    const edge = isRight ? claw.right : claw.left
    const x = edge + (isRight ? 1 : -1) * (hero.width / 2 - 10)
    Object.assign(hero, { x, y: boss.y, vx: 0, vy: 0, safeSteps: 0 })
    expect(overlaps(boxOf(hero), boxOf(boss))).toBe(false)
  }

  it("has claws that reach out beside its body, one on each side", () => {
    const boss = poseIn(atLandedBoss(), "idle", "")
    const body = boxOf(boss)
    expect(clawsOf(boss)).toHaveLength(2)
    expect(clawOf(boss, 1).left).toBeLessThan(body.left)
    expect(clawOf(boss, -1).right).toBeGreaterThan(body.right)
  })

  it("hurts with a claw in a strike, and with none that only hangs there", () => {
    const touch = (mood: Foe["mood"], attack: string) => {
      const run = atLandedBoss()
      const boss = poseIn(run, mood, attack, 10)
      putAt(run, clawOf(boss, 1))
      touchFoes(run)
      return run.stats.health - run.hero.health
    }
    expect(touch("strike", "scuttle")).toBeGreaterThan(0)
    expect(touch("idle", "")).toBe(0)
    expect(touch("windup", "scuttle")).toBe(0)
    expect(touch("rest", "scuttle")).toBe(0)
  })

  it("is hurt by a blow at a claw that is stretched out", () => {
    const run = atLandedBoss()
    const boss = poseIn(run, "rest", "scuttle", 1)
    const claw = clawOf(boss, 1)
    const { hero, stats } = run
    // The body is out of reach from here, and the claw isn't.
    const x = claw.left - stats.reach + 20
    Object.assign(hero, { x, y: boss.y, facing: 1 })
    expect(x + stats.reach).toBeLessThan(boxOf(boss).left)
    playUntil(run, () => boss.health < tollcrab.health, { attack: true }, 30)
  })

  it("takes a blow that meets its body and a claw only once", () => {
    const run = atLandedBoss()
    const boss = poseIn(run, "rest", "scuttle", 1)
    const { hero, stats } = run
    Object.assign(hero, { x: boxOf(boss).left - 30, y: boss.y, facing: 1 })
    hero.safeSteps = 100
    const events = play(run, { attack: true }, 25)
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
    expect(boss.health).toBe(tollcrab.health - stats.damage)
  })

  it("gets a claw stuck in the wall that it runs into", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "scuttle")
    run.hero.x = 3 * CELL
    boss.facing = -1
    watch(run, 1, () => {})
    while (boss.mood !== "rest") watch(run, 1, () => {})
    const claw = clawOf(boss, 1)
    // Its tip is in the wall, and all the rest can be got at.
    expect(claw.left).toBeLessThanOrEqual(CELL)
    expect(claw.right).toBeGreaterThan(CELL)
    expect(boxOf(boss).left - CELL).toBeGreaterThan(run.hero.width)
  })

  it("can be jumped over as it scuttles, claws and all, by each hero", () => {
    for (const { stats } of Object.values(heroes)) {
      const isCleared = (wait: number) => {
        const run = atLandedBoss()
        Object.assign(run, { stats })
        const boss = beginIn(run, "scuttle")
        boss.facing = -1
        Object.assign(run.hero, { x: 5 * CELL, health: stats.health })
        playUntil(run, () => boss.mood === "strike")
        play(run, {}, wait)
        play(run, { jump: true, right: true }, 60)
        return run.hero.health === stats.health && run.hero.x > boss.x
      }
      const waits = Array.from({ length: 50 }, (_, wait) => wait)
      // There is more than one right moment.
      expect(waits.filter(isCleared).length).toBeGreaterThan(3)
    }
  })

  it("pulls its claws in when it hums", () => {
    const boss = poseIn(atLandedBoss(), "strike", "shrug")
    const body = boxOf(boss)
    for (const { box, hurts } of clawsOf(boss)) {
      expect(hurts).toBe(false)
      expect(box.left).toBeGreaterThanOrEqual(body.left)
      expect(box.right).toBeLessThanOrEqual(body.right)
    }
  })

  it("has not lost the castle while there is another", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const other = createFoe("tollcrab", 99, boss.x, boss.y)
    run.rooms[run.at].foes.push(other)
    boss.mood = "rest"
    hurtFoe(run, boss, 10_000, 1)
    expect(run.ending).toBeNull()
    letRest(other)
    playUntil(run, () => other.safeSteps === 0 && other.isGrounded)
    letRest(other)
    hurtFoe(run, other, 10_000, 1)
    expect(run.ending).toBe("won")
  })

  it("wins the run when it falls, and its gold comes to the hero", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "rest"
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("won")
    playUntil(run, () => run.rooms[run.at].loot.length === 0)
    expect(run.gold).toBeGreaterThan(0)
  })
})
