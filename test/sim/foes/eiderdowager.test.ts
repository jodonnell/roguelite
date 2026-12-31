import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import {
  eiderdowager,
  SEAM_STEPS,
  WAKE_STEPS,
} from "@/src/sim/foes/eiderdowager"
import { airOf, courseOf, HEM_LENGTH } from "@/src/sim/foes/eiderdowagerCourses"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL, ROOM_COLUMNS } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { rooms } from "@/src/sim/rooms"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { newRun, play, playUntil } from "../play"

const bossOf = (run: Run) => run.rooms[run.at].foes[0]
const MIDDLE = (ROOM_COLUMNS * CELL) / 2

/** A run in which the hero has just walked in on her. */
const atBoss = () => {
  for (let seed = 1; ; seed += 1) {
    const run = newRun({ seed })
    const { boss, rooms: placed } = run.castle
    if (placed[boss].template !== "dryingLoft") continue
    const [side, before] = Object.entries(placed[boss].exits)[0]
    run.at = before
    enterRoom(run, boss, side as Side)
    return run
  }
}
/** The same, once she is awake, with so many of her seams burst. */
const awake = (cracks = 0) => {
  const run = atBoss()
  run.hero.safeSteps = 1000
  playUntil(run, () => bossOf(run).mood === "windup")
  const boss = bossOf(run)
  boss.cracks = cracks
  run.hero.safeSteps = 0
  return { run, boss }
}
/** Lets her begin an attack on a hero that stands here. */
const attack = (name: string, { cracks = 0, x = MIDDLE + 200 } = {}) => {
  const { run, boss } = awake(cracks)
  const { hero } = run
  hero.x = x
  // From between two attacks, so that she chooses as she always does.
  Object.assign(boss, { mood: "idle", attack: "", moodSteps: 0 })
  Object.assign(boss, { attack: "none" })
  for (let i = 0; i < 5000; i += 1) {
    hero.safeSteps = 2
    play(run, {}, 1)
    hero.x = x
    if (boss.mood === "windup" && boss.moodSteps === 0) {
      if (boss.attack === name) {
        hero.safeSteps = 0
        return { run, boss, hero }
      }
      setMood(boss, "idle")
      boss.moodSteps = 900
    }
  }
  throw new Error(`She never did ${name}`)
}
type Steer = (run: Run, boss: Foe) => Partial<Input>
/** Plays on until her attack and all that she threw is over. */
const answer = (run: Run, steer: Steer) => {
  const boss = bossOf(run)
  const isOver = () =>
    (boss.mood === "rest" || boss.mood === "idle") && run.shots.length === 0
  for (let i = 0; i < 900 && !isOver(); i += 1) play(run, steer(run, boss), 1)
  expect(isOver()).toBe(true)
  return run.hero.health < run.stats.health
}
const stand: Steer = () => ({})

describe("the eiderdowager", () => {
  it("waits in a loft of her own, in some castles", () => {
    const run = atBoss()
    expect(bossOf(run).kind).toBe("eiderdowager")
    expect(rooms.dryingLoft.kind).toBe("boss")
  })

  it("wakes up first, and nothing harms the hero or her until then", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const { hero } = run
    let steps = 0
    while (boss.mood === "idle") {
      hero.x = boss.x
      play(run, {}, 1)
      if (boss.mood === "idle") hurtFoe(run, boss, 50, 1)
      steps += 1
    }
    expect(steps).toBeGreaterThanOrEqual(WAKE_STEPS)
    expect(hero.health).toBe(run.stats.health)
    expect(boss.health).toBe(eiderdowager.health)
    expect(boss.y).toBeLessThan(hero.y - CELL)
  })

  it("only harms who touches her as she strikes", () => {
    const { run, boss } = awake()
    const { hero } = run
    for (const mood of ["idle", "windup", "rest"] as const) {
      setMood(boss, mood)
      Object.assign(boss, { x: hero.x, y: hero.y })
      play(run, {}, 1)
      expect(overlaps(boxOf(hero), boxOf(boss))).toBe(true)
      expect(hero.health).toBe(run.stats.health)
    }
  })

  it("bursts a seam twice, and knows other attacks each time", () => {
    const known = [1, 0.6, 0.3].map((part, cracks) => {
      const { run, boss } = awake()
      boss.health = eiderdowager.health * part
      const attacks: string[] = []
      let last = ""
      for (let i = 0; i < 9000; i += 1) {
        run.hero.safeSteps = 100
        play(run, {}, 1)
        if (boss.mood === "windup" && last !== "windup") {
          expect(boss.attack).not.toBe(attacks.at(-1))
          attacks.push(boss.attack)
        }
        last = boss.mood
      }
      expect(boss.cracks).toBe(cracks)
      return new Set(attacks.slice(1))
    })
    const all = new Set(known.flatMap((names) => [...names]))
    expect(all.size).toBeGreaterThanOrEqual(6)
    expect(all.size).toBeLessThanOrEqual(8)
    for (const [before, after] of [
      [known[0], known[1]],
      [known[1], known[2]],
    ]) {
      expect([...after].some((name) => !before.has(name))).toBe(true)
    }
  })

  it("gives the hero a moment when a seam bursts", () => {
    const { run, boss, hero } = attack("pillows")
    playUntil(run, ({ shots }) => shots.length > 1)
    boss.health = eiderdowager.health * 0.6
    const { health } = boss
    play(run, {}, 1)
    expect(run.events.map(({ type }) => type)).toContain("seam")
    expect(run.shots).toEqual([])
    const before = hero.health
    for (let i = 0; i < SEAM_STEPS - 2; i += 1) {
      hurtFoe(run, boss, 50, 1)
      play(run, {}, 1)
    }
    expect(boss.health).toBe(health)
    expect(hero.health).toBe(before)
  })

  it("isn't thrown about or stopped by blows", () => {
    const { run, boss } = attack("quills")
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  it("slips out from under a hero that bounces on her again and again", () => {
    const { run, boss, hero } = attack("tuck")
    playUntil(run, () => boss.mood === "rest", { left: true })
    // Over her, with nothing to do but plunge.
    Object.assign(hero, { x: boss.x, y: boss.y - 300, vx: 0, vy: 0 })
    hero.isGrounded = false
    let bounces = 0
    for (let i = 0; i < 1500; i += 1) {
      hero.safeSteps = 9
      const wants = hero.vy > -4 && hero.move === "free"
      const way = boss.x - hero.x
      const events = play(
        run,
        { down: true, attack: wants, left: way < -20, right: way > 20 },
        1,
      )
      bounces += events.filter(({ type }) => type === "bounce").length
      if (hero.isGrounded) break
    }
    expect(hero.isGrounded).toBe(true)
    expect(bounces).toBeGreaterThan(0)
    expect(bounces).toBeLessThanOrEqual(3)
  })

  it("wins the run when she falls", () => {
    const { run, boss } = awake()
    boss.safeSteps = 0
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("won")
  })
})

describe("her swoop", () => {
  it("hits who stands still, on the floor or on a platform", () => {
    const low = attack("swoop")
    expect(answer(low.run, stand)).toBe(true)
    const high = attack("swoop", { x: 7.5 * CELL })
    high.hero.y = 13 * CELL
    Object.assign(high.boss, { attack: "swoop", mood: "windup", moodSteps: 0 })
    expect(answer(high.run, stand)).toBe(true)
  })

  it("is cleared by a jump, and she lies on the floor after it", () => {
    const { run, boss } = attack("swoop")
    const isHurt = answer(run, ({ hero }) => ({
      jump:
        !hero.isGrounded ||
        (boss.mood === "strike" && Math.abs(boss.x - hero.x) < 6.5 * CELL),
    }))
    expect(isHurt).toBe(false)
    playUntil(run, () => boss.isGrounded)
    expect(boss.mood).toBe("rest")
  })
})

describe("her quills", () => {
  it("hit who stands still, and are cut by a swing", () => {
    expect(answer(attack("quills").run, stand)).toBe(true)
    const { run, hero } = attack("quills")
    playUntil(run, ({ shots }) => shots.length > 0)
    const [quill] = run.shots
    cutShots(run, boxOf(quill))
    expect(run.shots).not.toContain(quill)
    expect(hero.health).toBe(run.stats.health)
  })

  it("leave room for a hop between two of them", () => {
    const { run, hero } = attack("quills")
    const isHurt = answer(run, ({ shots }) => {
      const isNear = shots.some(({ x }) => Math.abs(x - hero.x) < 3 * CELL)
      return { jump: isNear && (hero.isGrounded || hero.vy < -14) }
    })
    expect(isHurt).toBe(false)
  })
})

describe("her drop", () => {
  it("hits who stands still, and not who runs out from under her", () => {
    expect(answer(attack("tuck").run, stand)).toBe(true)
    const { run, boss } = attack("tuck")
    playUntil(run, () => boss.moodSteps > 38)
    expect(answer(run, () => ({ left: true }))).toBe(false)
    expect(boss.isGrounded).toBe(true)
  })
})

describe("her pillows", () => {
  it("fall on who stands still, and behind who keeps going", () => {
    expect(answer(attack("pillows").run, stand)).toBe(true)
    const { run, boss } = attack("pillows", { x: 4 * CELL })
    const isHurt = answer(run, () => ({ right: boss.mood === "strike" }))
    expect(isHurt).toBe(false)
  })

  it("leave so little in her that she drifts down", () => {
    const { run, boss } = attack("pillows")
    run.hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "rest")
    const { y } = boss
    playUntil(run, () => boss.isGrounded)
    expect(boss.moodSteps).toBeGreaterThan(60)
    expect(boss.mood).toBe("rest")
    expect(boss.y).toBeGreaterThan(y)
  })
})

describe("her hem", () => {
  it("goes down where the hero stood, and high over half a stitch aside", () => {
    const cracks = 1
    expect(answer(attack("hem", { cracks }).run, stand)).toBe(true)
    const { run, boss } = attack("hem", { cracks })
    const isHurt = answer(run, ({ hero }) => ({
      left: hero.x > boss.aimX - HEM_LENGTH / 2 && boss.moodSteps > 30,
    }))
    expect(isHurt).toBe(false)
  })
})

describe("her honks", () => {
  it("are jumped when they are low, and stood under when they are high", () => {
    for (let i = 0; i < 4; i += 1) {
      const { run } = attack("honk", { cracks: 1, x: MIDDLE + i * CELL })
      const isHurt = answer(run, ({ hero, shots }) => {
        const near = shots.find(
          ({ x, vx }) =>
            (hero.x - x) * vx > 0 && Math.abs(hero.x - x) < 2.4 * CELL,
        )
        const isLow = !!near && near.y > hero.y - CELL
        return { jump: isLow || (!hero.isGrounded && hero.vy < 0) }
      })
      expect(isHurt).toBe(false)
    }
  })

  it("hit who only stands or only jumps", () => {
    const hurt = (steer: Steer) =>
      [0, 1, 2, 3].some((i) =>
        answer(attack("honk", { cracks: 2, x: MIDDLE + i * CELL }).run, steer),
      )
    expect(hurt(stand)).toBe(true)
    expect(hurt(({ hero }) => ({ jump: !hero.held.jump || hero.vy < 0 }))).toBe(
      true,
    )
  })
})

describe("her moult", () => {
  it("falls all over the room, and on who stands still", () => {
    const { run } = attack("moult", { cracks: 1 })
    const places = new Set<number>()
    const isHurt = answer(run, ({ shots }) => {
      for (const { x } of shots) places.add(Math.floor(x / (5 * CELL)))
      return {}
    })
    expect(isHurt).toBe(true)
    expect(places.size).toBeGreaterThan(4)
  })

  it("leaves her cold on a platform", () => {
    const { run, boss } = attack("moult", { cracks: 1 })
    run.hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "rest" && boss.moodSteps > 60)
    expect(boss.y).toBeCloseTo(13 * CELL, -1)
  })
})

describe("her leak", () => {
  it("takes just the way that is shown before", () => {
    const { run, boss, hero } = attack("leak", { cracks: 2 })
    hero.safeSteps = 1000
    const air = airOf(run.rooms[run.at].grid)
    playUntil(run, () => boss.moodSteps > 40)
    const course = courseOf(boss, air)
    playUntil(run, () => boss.mood === "strike")
    while (boss.mood === "strike") {
      const { x, y } = course!.at(
        Math.min(course!.length, boss.moodSteps * course!.speed),
      )
      if (boss.moodSteps > 0) {
        expect(boss.x).toBeCloseTo(x)
        expect(boss.y).toBeCloseTo(y)
      }
      play(run, {}, 1)
    }
    playUntil(run, () => boss.isGrounded)
    expect(boss.mood).toBe("rest")
  })
})
