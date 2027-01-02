import { describe, expect, it } from "vitest"
import { boxOf, type Direction, overlaps } from "@/src/sim/body"
import {
  eiderdowager,
  SEAM_STEPS,
  thinnessOf,
  WAKE_STEPS,
} from "@/src/sim/foes/eiderdowager"
import { airOf, courseOf } from "@/src/sim/foes/eiderdowagerCourses"
import { isFallen } from "@/src/sim/foes/eiderdowagerFalls"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { isOpen } from "@/src/sim/foes/opening"
import { ATTACKS } from "@/src/sim/foes/eiderdowagerAttacks"
import { LOOSE_STEPS } from "@/src/sim/furniture/bedsheet"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { rooms } from "@/src/sim/rooms"
import { daze } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { atBoss, play, playUntil } from "../play"

const bossOf = (run: Run) => run.rooms[run.at].foes[0]
const MIDDLE = SCREEN_WIDTH / 2
const flip = (way: Direction): Direction => (way > 0 ? -1 : 1)

/** A run in which the hero has just walked in on her. */
const atHer = () => atBoss("dryingLoft")
/** The same, once she is awake, with so many of her seams burst. */
const awake = (cracks = 0, hasWashing = false) => {
  const run = atHer()
  if (!hasWashing) run.rooms[run.at].pieces = []
  run.hero.safeSteps = 1000
  playUntil(run, () => bossOf(run).mood === "windup")
  const boss = bossOf(run)
  boss.cracks = cracks
  run.hero.safeSteps = 0
  return { run, boss }
}
/** Lets her begin an attack on a hero that stands here. */
const attack = (
  name: string,
  {
    cracks = 0,
    x = MIDDLE + 200,
    hasWashing = false,
    /** How many attacks this phase has seen. At first each comes by itself. */
    turns = 0,
  } = {},
) => {
  const { run, boss } = awake(cracks, hasWashing)
  const { hero } = run
  hero.x = x
  // From between two attacks, so that she chooses as she always does.
  Object.assign(boss, { mood: "idle", attack: "", moodSteps: 0 })
  Object.assign(boss, { attack: "none", solo: "", turns })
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
      if (turns > 0) boss.turns = turns
    }
  }
  throw new Error(`She never did ${name}`)
}
type Steer = (run: Run, boss: Foe) => Partial<Input>
/** Plays on until her attack and all that she threw is over. */
const answer = (run: Run, steer: Steer) => {
  const boss = bossOf(run)
  const isOver = () => boss.mood === "rest" && run.shots.length === 0
  for (let i = 0; i < 900 && !isOver(); i += 1) {
    play(run, steer(run, boss), 1)
    // She doesn't begin another before all of this one is gone.
    if (boss.mood === "rest") boss.moodSteps = Math.min(boss.moodSteps, 5)
  }
  expect(isOver()).toBe(true)
  return run.hero.health < run.stats.health
}
const stand: Steer = () => ({})

describe("the eiderdowager", () => {
  it("goes on once she is no longer dazed, whatever she was at", () => {
    const fromWaking = atHer()
    play(fromWaking, {}, 1)
    const { run: fromSeam, boss } = awake()
    boss.health = 1
    playUntil(fromSeam, () => boss.attack === "seam")
    for (const run of [fromWaking, fromSeam]) {
      const her = bossOf(run)
      run.hero.safeSteps = Infinity
      daze(her, 20)
      playUntil(run, () => her.mood === "strike")
    }
  })

  it("waits in a loft of her own", () => {
    const run = atHer()
    expect(bossOf(run).kind).toBe("eiderdowager")
    expect(rooms.dryingLoft.kind).toBe("boss")
  })

  it("wakes up first, and nothing harms the hero or her until then", () => {
    const run = atHer()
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

  it("is seen for 0.7 seconds or more before each thing she does", () => {
    const { boss } = awake(2)
    const pace = eiderdowager.pace?.(boss) ?? 1
    for (const [name, { windupSteps }] of Object.entries(ATTACKS)) {
      // She never begins these: they come over her.
      if (windupSteps === 0) continue
      const seconds = (windupSteps * pace) / STEPS_PER_SECOND
      expect(seconds, name).toBeGreaterThanOrEqual(0.7)
    }
  })

  it("only harms who touches her as she strikes", () => {
    const { run, boss } = awake()
    const { hero } = run
    hero.x = MIDDLE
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
      const own = attacks.slice(1)
      // What is new comes once, before anything comes again.
      expect(new Set(own.slice(0, 2)).size).toBe(2)
      return new Set(own)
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

  it("harms nobody for a moment when a seam bursts, and feels each blow", () => {
    const { run, boss, hero } = attack("pillows")
    playUntil(run, ({ shots }) => shots.length > 1)
    boss.health = eiderdowager.health * 0.6
    play(run, {}, 1)
    expect(run.events.map(({ type }) => type)).toContain("seam")
    expect(run.shots).toEqual([])
    const before = hero.health
    for (let i = 0; i < SEAM_STEPS - 2; i += 1) {
      const { health } = boss
      hero.x = boss.x
      hurtFoe(run, boss, 1, 1)
      expect(boss.health).toBeLessThan(health)
      play(run, {}, 1)
    }
    expect(hero.health).toBe(before)
  })

  it("comes down beside the hero after a few attacks, and pants", () => {
    for (const cracks of [0, 1, 2]) {
      const { run, boss } = awake(cracks)
      const { hero } = run
      hero.safeSteps = 1e5
      boss.turns = 0
      let begun = 0
      let last = ""
      while (boss.attack !== "worn") {
        play(run, {}, 1)
        if (boss.mood === "windup" && last !== "windup") begun += 1
        last = boss.mood
        expect(begun).toBeLessThan(6)
      }
      play(run, {}, 40)
      expect(boss.isGrounded).toBe(true)
      expect(Math.abs(boss.x - hero.x)).toBeLessThan(5 * CELL)
      expect(isOpen(boss, run)).toBe(true)
    }
  })

  it("isn't thrown about or stopped by blows", () => {
    const { run, boss } = attack("pillows")
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  it("shakes off a hero that bounces on her again and again", () => {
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

describe("her peck", () => {
  it("hits who stands still, and not who jumps over it", () => {
    const cracks = 1
    expect(answer(attack("peck", { cracks }).run, stand)).toBe(true)
    const { run, boss, hero } = attack("peck", { cracks })
    const isHurt = answer(run, () => {
      const isNear = Math.abs(boss.x - hero.x) < 7 * CELL
      return {
        jump: boss.mood === "strike" && (isNear || hero.vy < 0),
      }
    })
    expect(isHurt).toBe(false)
    // She has run past, with her back to the hero, and her beak is stuck.
    expect((hero.x - boss.x) * boss.facing).toBeLessThan(0)
    const { x } = boss
    play(run, {}, 30)
    expect(boss.x).toBeCloseTo(x)
  })

  it("hurts only with her head", () => {
    const { run, boss, hero } = attack("peck", { cracks: 1 })
    hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "strike")
    hero.safeSteps = 0
    Object.assign(hero, { x: boss.x - boss.facing * CELL, y: boss.y })
    play(run, {}, 3)
    expect(hero.health).toBe(run.stats.health)
  })
})

describe("her flop", () => {
  it("comes right after her drop once she is empty, where the hero is then", () => {
    const { run, boss, hero } = attack("tuck", { cracks: 2 })
    hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "strike")
    hero.x -= 5 * CELL
    playUntil(run, () => boss.attack === "flop" && boss.mood === "strike")
    expect(Math.abs(boss.x - hero.x)).toBeLessThan(CELL)
    playUntil(run, () => boss.mood === "rest")
    expect(boss.isGrounded).toBe(true)
  })

  it("doesn't come as long as there is down in her", () => {
    const { run, boss, hero } = attack("tuck", { cracks: 0 })
    hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "rest")
    expect(boss.attack).toBe("tuck")
  })
})

describe("her drop", () => {
  it("hits who stands still, and not who runs out from under her", () => {
    expect(answer(attack("tuck").run, stand)).toBe(true)
    const { run, boss } = attack("tuck")
    const { windupSteps, settledSteps } = ATTACKS.tuck
    playUntil(run, () => boss.moodSteps >= windupSteps - settledSteps)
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

  it("also fall on who stands in a corner", () => {
    for (const x of [1.5 * CELL, SCREEN_WIDTH - 1.5 * CELL]) {
      expect(answer(attack("pillows", { x }).run, stand)).toBe(true)
    }
  })

  it("leave so little in her that she drifts down", () => {
    const { run, boss } = attack("pillows")
    run.hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "rest")
    const { y } = boss
    play(run, {}, 20)
    expect(boss.mood).toBe("rest")
    expect(boss.isGrounded).toBe(false)
    expect(boss.y).toBeGreaterThan(y)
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

  it("come after who backs away, but not close to who stays", () => {
    const { run, boss, hero } = attack("honk", { cracks: 1 })
    hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "strike")
    const from = boss.x
    play(run, {}, 30)
    expect(Math.abs(hero.x - boss.x)).toBeGreaterThan(5 * CELL)
    hero.x = SCREEN_WIDTH - 2 * CELL
    boss.x = from
    const far = hero.x - boss.x
    play(run, {}, 30)
    expect(hero.x - boss.x).toBeLessThan(far - CELL / 2)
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

describe("her leak", () => {
  it("takes just the way that is shown before", () => {
    const { run, boss, hero } = attack("leak", { cracks: 2 })
    hero.safeSteps = 1000
    const air = airOf(run.rooms[run.at].grid)
    const { windupSteps, settledSteps } = ATTACKS.leak
    playUntil(run, () => boss.moodSteps >= windupSteps - settledSteps)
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
    expect(boss.mood).toBe("rest")
  })
})

describe("the washing", () => {
  /** She takes a way with a sheet hung across the middle of it. */
  const caughtIn = (name: string, cracks: number, isLoose = true) => {
    const found = attack(name, { cracks, hasWashing: true })
    const { run, boss } = found
    found.hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "strike")
    const [sheet] = run.rooms[run.at].pieces
    playUntil(run, () => {
      sheet.x = boss.x
      if (isLoose) sheet.spin = LOOSE_STEPS
      return boss.mood === "rest" || boss.attack === "flop"
    })
    return { ...found, sheet }
  }

  it("wraps her up when her way goes through it, whichever way that is", () => {
    for (const [name, cracks] of [
      ["swoop", 0],
      ["tuck", 0],
      ["peck", 1],
      ["leak", 2],
    ] as const) {
      const { run, boss, sheet } = caughtIn(name, cracks)
      expect(boss.attack).toBe("tangled")
      playUntil(run, () => boss.isGrounded)
      expect(Math.abs(sheet.x - boss.x)).toBeLessThan(CELL)
    }
  })

  it("lets her by under it as long as nobody has pulled it down", () => {
    const { boss, sheet } = caughtIn("swoop", 0, false)
    expect(boss.attack).toBe("swoop")
    expect(sheet.state).toBe("")
  })

  it("leaves the hero more time than she does by herself", () => {
    const restOf = (run: Run, boss: Foe) => {
      let steps = 0
      playUntil(run, () => {
        steps += 1
        return boss.mood === "idle"
      })
      return steps
    }
    const free = attack("swoop")
    free.hero.safeSteps = 1000
    playUntil(free.run, () => free.boss.mood === "rest")
    const caught = caughtIn("swoop", 0)
    expect(restOf(caught.run, caught.boss)).toBeGreaterThan(
      restOf(free.run, free.boss) * 1.8,
    )
    play(caught.run, {}, 1)
    expect(caught.sheet.state).not.toBe("wraps")
  })

  it("does nothing to her while she only flies about", () => {
    const { run, boss } = awake(0, true)
    const [sheet] = run.rooms[run.at].pieces
    setMood(boss, "idle")
    play(run, {}, 20, () => {
      sheet.x = boss.x
      sheet.spin = LOOSE_STEPS
      return false
    })
    expect(boss.attack).not.toBe("tangled")
    expect(sheet.state).toBe("")
  })
})

describe("a good answer", () => {
  it("bats a pillow back, which is more than she can hold", () => {
    const { run, boss, hero } = attack("pillows")
    hero.safeSteps = 1000
    playUntil(run, ({ shots }) => shots.length > 0)
    const [pillow] = run.shots
    playUntil(run, () => pillow.y > hero.y - 2 * CELL)
    const { health } = boss
    cutShots(run, boxOf(pillow))
    expect(pillow.isFriendly).toBe(true)
    playUntil(run, () => boss.attack === "stuffed", {}, 90)
    expect(boss.health).toBeLessThan(health)
    expect(boss.mood).toBe("rest")
    playUntil(run, () => boss.isGrounded)
  })

  it.each(["low", "high"])(
    "strikes a %s honk back, and she has to swallow it",
    (which) => {
      const { run, boss, hero } = attack("honk", { cracks: 1 })
      hero.safeSteps = 1000
      const isMeant = (y: number) => y > hero.y - CELL === (which === "low")
      const near = ({ shots }: Run) =>
        shots.find(
          ({ look, x, y }) =>
            look === "honk" && isMeant(y) && Math.abs(x - hero.x) < 2 * CELL,
        )
      playUntil(run, () => !!near(run))
      const honk = near(run)
      if (!honk) throw new Error("She hasn't honked")
      cutShots(run, boxOf(honk))
      expect(honk.isFriendly).toBe(true)
      playUntil(run, () => boss.attack === "stuffed", {}, 90)
      expect(boss.mood).toBe("rest")
    },
  )

  it("lays her open: she feels more then than in a rest of her own", () => {
    const { boss } = attack("tuck")
    boss.mood = "rest"
    const resting = eiderdowager.softness?.(boss) ?? 1
    boss.attack = "stuffed"
    expect(eiderdowager.softness?.(boss) ?? 1).toBeGreaterThan(resting)
  })

  it("meets her head on, which knocks her out of the air", () => {
    for (const [name, cracks] of [
      ["swoop", 0],
      ["leak", 2],
    ] as const) {
      const { run, boss, hero } = attack(name, { cracks })
      hero.safeSteps = 1000
      playUntil(run, () => boss.mood === "strike" && boss.moodSteps > 5)
      const way = boss.x > boss.wasX ? 1 : -1
      // A firefly doesn't, nor does a blow from behind.
      hurtFoe(run, boss, 1, flip(way), { kind: "shot" })
      play(run, {}, 1)
      hurtFoe(run, boss, 1, way, { kind: "swing" })
      expect(boss.mood).toBe("strike")
      playUntil(run, () => boss.x !== boss.wasX)
      const { x } = boss
      hurtFoe(run, boss, 1, flip(way), { kind: "swing" })
      expect(boss.attack).toBe("batted")
      play(run, {}, 20)
      expect((boss.x - x) * way).toBeLessThan(-CELL)
    }
  })

  it("is to keep at her: blows in a row beat all the down out of her", () => {
    const { run, boss, hero } = attack("honk", { cracks: 1 })
    hero.safeSteps = 1000
    let blows = 0
    while (boss.attack !== "beaten") {
      const before = thinnessOf(boss)
      hurtFoe(run, boss, 20, 1, { kind: "swing" })
      play(run, {}, 10)
      blows += 1
      expect(blows).toBeLessThan(20)
      if (!isFallen(boss)) expect(thinnessOf(boss)).toBeGreaterThan(before)
    }
    expect(blows).toBeGreaterThan(3)
    expect(boss.mood).toBe("rest")
    expect(thinnessOf(boss)).toBe(0)
  })

  it("is no row if there is long enough between two blows", () => {
    const { run, boss, hero } = attack("honk", { cracks: 1 })
    hero.safeSteps = 1e5
    for (let i = 0; i < 12; i += 1) {
      hurtFoe(run, boss, 20, 1, { kind: "shot" })
      play(run, {}, 150, () => {
        // By herself she would burst the next seam.
        boss.cracks = 1
        return false
      })
      expect(boss.attack).not.toBe("beaten")
    }
  })
})
