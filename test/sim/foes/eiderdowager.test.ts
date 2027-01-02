import { describe, expect, it } from "vitest"
import { boxOf, type Direction, overlaps } from "@/src/sim/body"
import {
  eiderdowager,
  SEAM_STEPS,
  WAKE_STEPS,
} from "@/src/sim/foes/eiderdowager"
import { airOf, courseOf, HEM_LENGTH } from "@/src/sim/foes/eiderdowagerCourses"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { ATTACKS } from "@/src/sim/foes/eiderdowagerAttacks"
import { LOOSE_STEPS } from "@/src/sim/furniture/bedsheet"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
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
  it("hit who stands still, and are hit back into her by a swing", () => {
    expect(answer(attack("quills").run, stand)).toBe(true)
    const { run, hero } = attack("quills")
    playUntil(run, ({ shots }) => shots.length > 0)
    const { health } = bossOf(run)
    cutShots(run, boxOf(run.shots[0]))
    playUntil(run, () => bossOf(run).health < health, {}, 90)
    expect(hero.health).toBe(run.stats.health)
  })

  it("leave room for a hop between two of them", () => {
    const isHurtHopping = (cells: number) => {
      const { run, hero } = attack("quills")
      return answer(run, ({ shots }) => {
        const isNear = shots.some(
          ({ x }) => Math.abs(x - hero.x) < cells * CELL,
        )
        return { jump: isNear && (hero.isGrounded || hero.vy < -14) }
      })
    }
    expect([1, 2, 3, 4, 5, 6].map(isHurtHopping)).toContain(false)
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

describe("her hem", () => {
  it("goes down where the hero stood, and high over half a stitch aside", () => {
    const cracks = 1
    expect(answer(attack("hem", { cracks }).run, stand)).toBe(true)
    const { run, boss } = attack("hem", { cracks })
    const { windupSteps, settledSteps } = ATTACKS.hem
    playUntil(run, () => boss.moodSteps >= windupSteps - settledSteps)
    while (boss.mood !== "rest") {
      play(run, { left: run.hero.x > boss.aimX - HEM_LENGTH / 2 }, 1)
    }
    expect(run.hero.health).toBe(run.stats.health)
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

describe("her moult", () => {
  it("falls all over the room, and on who stands still", () => {
    const { run } = attack("moult", { cracks: 2 })
    const places = new Set<number>()
    const isHurt = answer(run, ({ shots }) => {
      for (const { x } of shots) places.add(Math.floor(x / (5 * CELL)))
      return {}
    })
    expect(isHurt).toBe(true)
    expect(places.size).toBeGreaterThan(4)
  })

  it("can be answered with a blow all the while, from below", () => {
    const { run, boss, hero } = attack("moult", { cracks: 2 })
    hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "strike")
    expect(boss.y).toBeGreaterThan(hero.y - 6 * CELL)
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
      return boss.mood === "rest"
    })
    return { ...found, sheet }
  }

  it("wraps her up when her way goes through it, whichever way that is", () => {
    for (const [name, cracks] of [
      ["swoop", 0],
      ["tuck", 0],
      ["hem", 1],
      ["leak", 2],
    ] as const) {
      const { run, boss, sheet } = caughtIn(name, cracks)
      expect(boss.attack).toBe("tangled")
      playUntil(run, () => boss.isGrounded)
      expect(Math.abs(sheet.x - boss.x)).toBeLessThan(CELL)
    }
  })

  it("lets her by as long as nobody has pulled it loose", () => {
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
      ["hem", 1],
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

  it("cuts the thread that she sews with, and she falls", () => {
    const { run, boss, hero } = attack("hem", { cracks: 1 })
    hero.safeSteps = 1000
    playUntil(run, () => run.shots.length > 1)
    cutShots(run, boxOf(run.shots[0]))
    expect(boss.attack).toBe("snapped")
    expect(run.shots).toHaveLength(0)
    playUntil(run, () => boss.isGrounded)
    expect(boss.mood).toBe("rest")
  })
})

describe("once what is new was seen by itself", () => {
  const TURNS = 20
  const thrown = (run: Run, look: string) =>
    run.shots.filter((shot) => shot.look === look)

  it("her hem leaves buttons, which follow the thread to her", () => {
    const { run, boss, hero } = attack("hem", { cracks: 1, turns: TURNS })
    hero.safeSteps = 1000
    playUntil(run, () => boss.mood === "rest")
    const buttons = thrown(run, "button")
    expect(buttons.length).toBeGreaterThan(2)
    const end = boss.x
    const far = () => buttons.map(({ x }) => Math.abs(x - end))
    const before = far()
    // They hang there for a moment, and harm nobody.
    hero.safeSteps = 0
    Object.assign(hero, { x: buttons[0].x, y: buttons[0].y })
    play(run, {}, 5)
    expect(hero.health).toBe(run.stats.health)
    expect(far()).toEqual(before)
    hero.safeSteps = 1000
    playUntil(run, () => far().every((away, i) => away < before[i]))
    playUntil(run, () => thrown(run, "button").length === 0)
  })

  it("no button is left hanging when something else stops her sewing", () => {
    const { run, boss, hero } = attack("hem", { cracks: 1 })
    hero.safeSteps = 1000
    playUntil(run, () => thrown(run, "button").length > 0)
    setMood(boss, "idle")
    play(run, {}, 2)
    expect(thrown(run, "button")).toHaveLength(0)
  })

  it("her down stays in the air, and a honk blows it along", () => {
    const { run, boss, hero } = attack("moult", { cracks: 2, turns: TURNS })
    hero.safeSteps = 10_000
    playUntil(run, () => boss.mood === "idle")
    const [tuft] = thrown(run, "down")
    expect(tuft).toBeDefined()
    // She honks from the wall that is farther from the hero, towards it.
    Object.assign(boss, { attack: "honk" })
    setMood(boss, "windup")
    boss.facing = 1
    playUntil(run, () => boss.mood === "strike")
    const [one] = thrown(run, "down")
    const { x } = one
    play(run, {}, 10)
    expect(one.x).toBeGreaterThan(x + CELL / 2)
  })

  it("she is so light in the end that a blow sends her off", () => {
    const gone = (cracks: number) => {
      const { run, boss, hero } = attack("honk", { cracks })
      hero.safeSteps = 1000
      playUntil(run, () => boss.mood === "rest")
      play(run, {}, 10)
      const { x } = boss
      const way = x > MIDDLE ? -1 : 1
      hurtFoe(run, boss, 1, way, { kind: "swing" })
      play(run, {}, 20)
      return Math.abs(boss.x - x)
    }
    expect(gone(1)).toBeLessThan(20)
    expect(gone(2)).toBeGreaterThan(CELL / 2)
  })
})
