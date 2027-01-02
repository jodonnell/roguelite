import { describe, expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"
import { isOpen } from "@/src/sim/foes/opening"
import {
  BURST_STEPS,
  MOST_IN_A_ROW,
  WAKE_STEPS,
} from "@/src/sim/foes/tallboyar"
import {
  AIMED_STEPS,
  ATTACKS,
  type AttackName,
  isAttack,
  partsOfAttack,
} from "@/src/sim/foes/tallboyarAttacks"
import {
  bridgeLedge,
  CUFF,
  cuffBox,
  DRAWERS,
  drawerBelow,
  drawerUnder,
  FLOORS,
  frontOf,
  isOut,
  LIP,
  LOCKS,
  ledgesOn,
  lockBox,
  SHOULDERS,
  sleeveLedge,
  tallOf,
} from "@/src/sim/foes/tallboyarBody"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { draw } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { plain } from "../movers"
import { atBoss, play, playUntil } from "../play"

const lordOf = (run: Run) => run.rooms[run.at].foes[0]
const tallIn = (run: Run) => tallOf(lordOf(run))

/** Puts the hero down on one of his drawers. */
const putOn = (run: Run, i: number) => {
  // Or on the floor.
  if (i < 0) return
  const { left, right, y } = ledgesOn(tallIn(run))[i]
  if (y < 0) return
  Object.assign(run.hero, { x: (left + right) / 2, y, vx: 0, vy: 0 })
  run.hero.isGrounded = true
}
/** Something is thrown right into the cuff. */
const knot = (run: Run) => {
  const { sleeve } = tallIn(run)
  if (!sleeve) throw new Error("He has no sleeve")
  const at = cuffBox(sleeve)
  hurtFoe(run, lordOf(run), 1, 1, { kind: "knack", at })
}

/** Awake, with the hero on a drawer, and about to choose what to do. */
const awake = (on = 2 - 1, storey: 0 | 1 | 2 = 0, hero?: HeroName) => {
  const run = atBoss("topDrawer", {
    ...(hero && { heir: { name: "Wren", hero, quirk: "storyteller" } }),
    stats: { ...(hero && plain(hero).stats), health: 1e6 },
  })
  play(run, {}, WAKE_STEPS + 2)
  const lord = lordOf(run)
  lord.tall = { ...tallIn(run), storey }
  lord.tall = {
    ...lord.tall,
    left: LOCKS.map((one) => (one.storey < storey ? 0 : 1 / 6)),
  }
  lord.health *= (3 - storey) / 3
  lord.cracks = storey
  lord.felt = undefined
  lord.attack = "burst"
  setMood(lord, "idle")
  // Nobody gets further than a screen at once, as here.
  lord.y = FLOORS[storey]
  run.hero.y = FLOORS[storey]
  run.hero.isGrounded = true
  play(run, {}, 20)
  putOn(run, on)
  lord.attack = "none"
  play(run, {}, 2)
  return { run, lord }
}
/** He begins this attack on who stands there. */
const attack = (
  name: AttackName,
  on = 1,
  storey: 0 | 1 | 2 = 0,
  hero?: HeroName,
) => {
  const { run, lord } = awake(on, storey, hero)
  lord.attack = name
  lord.tall = { ...tallIn(run), ...ATTACKS[name].choose?.(tallIn(run), run) }
  setMood(lord, "windup")
  run.hero.safeSteps = 0
  return { run, lord }
}

describe("the body of the Tallboyar", () => {
  it("can be climbed with a basic jump, from every floor to the next", () => {
    for (const { y, left, right, storey } of DRAWERS) {
      const below = [
        ...FLOORS,
        SHOULDERS,
        ...DRAWERS.filter(
          (one) =>
            one.storey === storey &&
            one.left < right + 120 &&
            one.right > left - 120,
        ).map((one) => one.y),
      ].filter((at) => at > y)
      expect(Math.min(...below) - y, `${left} ${y}`).toBeLessThanOrEqual(
        3 * CELL,
      )
    }
  })

  it("leaves a lock within reach of everybody who stands beside it", () => {
    const { run } = awake()
    for (const [i, lock] of LOCKS.entries()) {
      const box = lockBox(tallIn(run), i)
      const near = DRAWERS.filter(
        ({ storey, left, right, y }) =>
          storey === lock.storey &&
          left - 60 < box.right &&
          right + 60 > box.left &&
          y - 126 < box.bottom &&
          y > box.top,
      )
      expect(near.length, `lock ${i}`).toBeGreaterThan(0)
    }
  })

  it("carries whoever stands on him as he leans", () => {
    const { run, lord } = attack("leans", 9, 1)
    const { x } = run.hero
    playUntil(run, () => Math.abs(tallIn(run).lean) > 0.95)
    expect(Math.abs(run.hero.x - x)).toBeGreaterThan(CELL / 4)
    expect(drawerUnder(tallIn(run), run)).toBe(9)
    expect(lord.mood).toBe("windup")
  })

  it("feels a blow at any lock of his storey, wherever one stands", () => {
    const run = atBoss("topDrawer")
    play(run, {}, WAKE_STEPS + 12)
    const lord = lordOf(run)
    for (const on of [0, 1, 4]) {
      putOn(run, on)
      play(run, {}, 2)
      const { health } = lord
      hurtFoe(run, lord, 40, 1, { kind: "shot" })
      play(run, {}, 2)
      expect(health - lord.health).toBeGreaterThanOrEqual(40)
    }
  })

  it("loses all that a blow does, if the lock holds less than that, too", () => {
    const { run, lord } = awake(1)
    const { at } = tallIn(run)
    const hit = kindOf(lord.kind).health * tallIn(run).left[at] * 1.4
    const { health } = lord
    hurtFoe(run, lord, hit, 1, { kind: "swing" })
    playUntil(run, () => run.freeze === 0)
    play(run, {}, 2)
    expect(tallIn(run).left[at]).toBe(0)
    expect(health - lord.health).toBeGreaterThan(hit - 1)
  })

  /** Strikes at the lock beside him until it has had enough. */
  const strikeOut = (run: Run) => {
    const lord = lordOf(run)
    const { at } = tallIn(run)
    for (let i = 0; i < 99 && tallIn(run).left[at] > 0; i += 1) {
      hurtFoe(run, lord, 30, 1, { kind: "swing" })
      play(run, {}, 8)
      if (tallIn(run).left[at] > 0) putOn(run, LOCKS[at].by)
      play(run, {}, 1)
    }
  }

  it("covers a lock that has had enough, and his sleeve is a bridge to the other", () => {
    const { run } = awake(1)
    strikeOut(run)
    play(run, {}, 30)
    const tall = tallIn(run)
    expect(tall.cover?.lock).toBe(0)
    const { left, right, y } = bridgeLedge(tall)
    const [from, to] = [ledgesOn(tall)[1], ledgesOn(tall)[5]]
    expect([left < from.right, right > to.left]).toEqual([true, true])
    expect(y).toBe(from.y)
  })

  it("hits harder, the higher one has come", () => {
    const hits = ([0, 1, 2] as const).map((storey) => {
      const { lord } = awake(LOCKS[storey * 2].by, storey)
      return kindOf(lord.kind).fury?.(lord) ?? 1
    })
    expect(hits[1]).toBeGreaterThan(hits[0])
    expect(hits[2]).toBeGreaterThan(hits[1])
  })

  it("throws one up as a storey is won, and opens all of it for good", () => {
    const { run, lord } = awake(1)
    strikeOut(run)
    expect(isOut(tallIn(run), 2)).toBe(false)
    putOn(run, 5)
    play(run, {}, 2)
    const { y } = run.hero
    strikeOut(run)
    expect(tallIn(run).storey).toBe(1)
    let top = y
    play(run, {}, 30, () => {
      top = Math.min(top, run.hero.y)
      return false
    })
    expect(top).toBeLessThan(y - 4 * CELL)
    play(run, {}, BURST_STEPS)
    const tall = tallIn(run)
    for (let i = 0; i < 8; i += 1) expect(isOut(tall, i), `${i}`).toBe(true)
    expect(lord.health).toBeGreaterThan(0)
  })

  it.each(Object.keys(heroes) as HeroName[])(
    "throws the %s onto a drawer of the next storey, whatever they press",
    (hero) => {
      for (const storey of [0, 1] as const) {
        for (const isPressed of [true, false]) {
          const first = storey * 2
          const { run } = awake(LOCKS[first].by, storey, hero)
          strikeOut(run)
          putOn(run, LOCKS[first + 1].by)
          play(run, {}, 2)
          strikeOut(run)
          for (let i = 0; i < 40; i += 1) {
            const keys = { down: true, attack: i % 9 < 4 }
            play(run, isPressed ? keys : {}, 1)
          }
          play(run, {}, 50)
          // Or higher still, if they plunged on it and bounced.
          const next = DRAWERS.filter((one) => one.storey === storey + 1)
          const { x, y } = run.hero
          const how = `${storey} ${isPressed} at ${x}, ${y}`
          const lowest = Math.max(...next.map((one) => one.y))
          expect(y, how).toBeLessThanOrEqual(lowest)
        }
      }
    },
  )

  it("never has one fall further than two steps, whichever drawer he shuts", () => {
    for (const [i, { left, right, y, storey, isLater }] of DRAWERS.entries()) {
      // He shuts none of a storey that is won.
      if (isLater) continue
      for (let x = left; x <= right; x += 10) {
        const under = DRAWERS.filter(
          (one, other) =>
            other !== i &&
            one.storey === storey &&
            !one.isLater &&
            one.y > y &&
            one.left <= x &&
            one.right >= x,
        ).map((one) => one.y)
        const floor = [...FLOORS, SHOULDERS].filter((at) => at > y)
        const far = Math.min(...under, ...floor) - y
        expect(far, `${i}`).toBeLessThanOrEqual(6 * CELL)
      }
    }
  })
})

describe("what the Tallboyar does to who climbs him", () => {
  it("shuts the drawer that one stands on, after it has rattled", () => {
    const { run, lord } = attack("shuts")
    const { health } = run.hero
    expect(tallIn(run).which).toBe(1)
    play(run, {}, 30)
    expect(run.hero.health).toBe(health)
    playUntil(run, () => lord.mood === "strike")
    play(run, {}, 30)
    expect(run.hero.health).toBeLessThan(health)
    expect(isOut(tallIn(run), 1)).toBe(false)
    playUntil(run, () => isOut(tallIn(run), 1))
  })

  it("doesn't spare who is over a drawer as he makes up his mind", () => {
    const { run } = attack("shuts")
    const under = tallIn(run).which
    const { left, right, y } = DRAWERS[under]
    Object.assign(run.hero, { x: (left + right) / 2, y: y - 120, vy: -3 })
    run.hero.isGrounded = false
    expect(drawerUnder(tallIn(run), run)).toBe(-1)
    expect(drawerBelow(tallIn(run), run)).toBe(under)
    Object.assign(run.hero, { x: 16 * CELL, y: FLOORS[0] })
    expect(drawerBelow(tallIn(run), run)).toBe(-1)
  })

  it("loses the bottom of a drawer to a plunge, and his breath with it", () => {
    const { run, lord } = attack("shuts")
    const { top } = frontOf(tallIn(run), 1)
    Object.assign(run.hero, { y: top - 3 * CELL, isGrounded: false, vy: 0 })
    play(run, { down: true, attack: true }, 25)
    expect(tallIn(run).gasps).toBeGreaterThan(0)
    expect(tallIn(run).stuck).toContain(1)
    expect(kindOf("tallboyar").softness?.(lord)).toBeGreaterThan(1)
    play(run, {}, 30)
    expect(isOut(tallIn(run), 1)).toBe(true)
  })

  it("keeps his lip, whoever comes down on it", () => {
    const { run } = attack("shuts", LIP, 2)
    const { top } = frontOf(tallIn(run), LIP)
    Object.assign(run.hero, { y: top - 3 * CELL, isGrounded: false, vy: 0 })
    play(run, { down: true, attack: true }, 25)
    expect(tallIn(run).gasps).toBeGreaterThan(0)
    expect(tallIn(run).stuck).toEqual([])
  })

  it("leaves a sleeve across after a grab, and that is a bridge", () => {
    const { run, lord } = attack("grabs")
    playUntil(run, () => lord.mood === "strike")
    run.hero.safeSteps = 1e6
    playUntil(run, () => lord.mood === "rest")
    const { left, right, y } = sleeveLedge(tallIn(run).sleeve)
    expect(right - left).toBeGreaterThan(10 * CELL)
    Object.assign(run.hero, { x: (left + right) / 2, y: y - 20, vy: 0 })
    run.hero.isGrounded = false
    play(run, {}, 12)
    expect(run.hero).toMatchObject({ isGrounded: true, y })
  })

  it("gets a knot in his sleeve from a blow at the cuff, and from no other", () => {
    const isKnotted = (isTowards: boolean) => {
      const { run, lord } = attack("grabs")
      playUntil(run, () => lord.mood === "strike")
      const { sleeve } = tallIn(run)
      if (!sleeve) throw new Error("There is no sleeve")
      const { left, right, bottom } = cuffBox(sleeve)
      const way = isTowards ? sleeve.side : sleeve.side > 0 ? -1 : 1
      run.hero.x = sleeve.side > 0 ? left - 90 : right + 90
      run.hero.y = bottom
      run.hero.facing = way
      hurtFoe(run, lord, 20, way, { kind: "swing" })
      return tallIn(run).gasps > 0
    }
    expect(isKnotted(true)).toBe(true)
    expect(isKnotted(false)).toBe(false)
  })

  it.each(Object.keys(heroes) as HeroName[])(
    "pulls the %s up to a lock with the sleeve that they have knotted",
    (hero) => {
      for (const storey of [0, 1] as const) {
        const { run, lord } = attack("grabs", -1, storey, hero)
        playUntil(run, () => lord.mood === "strike")
        // He has shut the way up before.
        const { by } = LOCKS[storey * 2]
        lord.tall = {
          ...tallIn(run),
          shut: DRAWERS.map(() => 40),
          out: DRAWERS.map(() => 0),
        }
        knot(run)
        play(run, {}, 45)
        expect(run.hero.y, `storey ${storey}`).toBeLessThan(DRAWERS[by].y + 2)
        // His sleeve has come along, and is under that drawer.
        const cuff = tallIn(run).sleeve?.y ?? 0
        expect(Math.abs(cuff - DRAWERS[by].y)).toBeLessThan(2 * CELL)
        // And he still gasps, so that it is worth being there.
        expect(tallIn(run).gasps).toBeGreaterThan(20)
      }
    },
  )

  it("lets who is at the lock already stay there as his sleeve is knotted", () => {
    const { run, lord } = attack("grabs", LOCKS[0].by)
    playUntil(run, () => lord.mood === "strike")
    const { y } = run.hero
    knot(run)
    play(run, {}, 3)
    expect(run.hero).toMatchObject({ y, isGrounded: true })
  })

  it("pulls up nobody who has knotted it from far away", () => {
    const { run, lord } = attack("grabs", -1)
    playUntil(run, () => lord.mood === "strike")
    const { sleeve } = tallIn(run)
    lord.tall = { ...tallIn(run), sleeve: sleeve && { ...sleeve, y: CELL } }
    knot(run)
    expect(tallIn(run).gasps).toBeGreaterThan(0)
    expect(tallIn(run).throws).toBeNull()
  })

  it("lies open as he leans, wherever one stands, and drops nothing", () => {
    const { run, lord } = attack("leans", 9, 1)
    playUntil(run, () => isOpen(lord, run))
    putOn(run, 8)
    play(run, {}, 2)
    const { health } = lord
    hurtFoe(run, lord, 10, 1, { kind: "swing" })
    expect(lord.health).toBeLessThan(health)
    playUntil(run, () => {
      if (lord.mood !== "windup") return true
      expect(run.shots).toHaveLength(0)
      expect(isOpen(lord, run)).toBe(true)
      return false
    })
    expect(lord.mood).toBe("strike")
  })

  it("loses the bottom of a drawer to what is thrown into it, too", () => {
    const isAnswered = (isThere: boolean) => {
      const { run, lord } = attack("shuts")
      const { which } = tallIn(run)
      const { left, right, y } = DRAWERS[which]
      launch(run, {
        look: "ball",
        damage: 1,
        size: 20,
        x: (left + right) / 2,
        y: isThere ? y + 40 : y - 400,
        vx: 0,
        vy: 0,
        gravity: 0,
        isFriendly: true,
      })
      hurtFoe(run, lord, 1, 1, { kind: "shot" })
      return tallIn(run).stuck.includes(which)
    }
    expect(isAnswered(true)).toBe(true)
    expect(isAnswered(false)).toBe(false)
  })

  it("has its sleeve knotted by what is thrown into the cuff", () => {
    const { run, lord } = attack("grabs")
    playUntil(run, () => lord.mood === "strike")
    const { sleeve } = tallIn(run)
    if (!sleeve) throw new Error("He has no sleeve")
    launch(run, {
      look: "ball",
      damage: 1,
      size: 20,
      x: sleeve.x,
      y: sleeve.y,
      vx: 0,
      vy: 0,
      gravity: 0,
      isFriendly: true,
    })
    hurtFoe(run, lord, 1, 1, { kind: "shot" })
    expect(tallIn(run).gasps).toBeGreaterThan(0)
  })

  it("has its sleeve knotted by the light of the witch", () => {
    const { run, lord } = attack("grabs", 4, 0, "foxglove")
    // Just as it draws back.
    playUntil(run, () => lord.moodSteps > ATTACKS.grabs.windupSteps - 12)
    const { sleeve } = tallIn(run)
    if (!sleeve) throw new Error("He has no sleeve")
    // It may come from either wall. From so far her light meets it as it shoots out, and
    // no lock of his is in between.
    run.hero.x = sleeve.x - sleeve.side * 7 * CELL
    run.hero.facing = sleeve.side
    for (let i = 0; i < 90 && tallIn(run).gasps === 0; i += 1) {
      stepRun(run, { ...NO_INPUT, attack: i < 2 })
    }
    expect(tallIn(run).gasps).toBeGreaterThan(0)
  })

  it("has its sleeve knotted by an open flower of hers, wherever she is", () => {
    const { run, lord } = attack("grabs", 1, 0, "foxglove")
    playUntil(run, () => lord.mood === "strike")
    const { sleeve } = tallIn(run)
    if (!sleeve) throw new Error("He has no sleeve")
    const { left, bottom } = cuffBox(sleeve)
    Object.assign(run.hero, { y: bottom + 9 * CELL, safeSteps: 1e6 })
    const at = { left, right: left + CELL, top: bottom - CELL, bottom }
    hurtFoe(run, lord, 1, 1, { kind: "knack", at })
    expect(tallIn(run).gasps).toBeGreaterThan(0)
  })

  it("has no lock that holds by a crumb", () => {
    const { run, lord } = awake(1)
    lord.health -= kindOf(lord.kind).health * (1 / 6) * 0.97
    play(run, {}, 2)
    expect(tallIn(run).left.some((left) => left === 0)).toBe(true)
  })

  it("doesn't fight on with no health left, if only a crumb holds the last lock", () => {
    const { run, lord } = awake(LIP, 2)
    playUntil(run, () => lord.mood === "idle")
    const { left, at } = tallIn(run)
    const most = kindOf(lord.kind).health
    const other = LOCKS.findIndex(({ storey }, i) => storey === 2 && i !== at)
    lord.tall = {
      ...tallIn(run),
      left: left.map((_, i) => (i === at || i === other ? 1 / 6 : 0)),
    }
    lord.health = (most / 6) * 0.03
    play(run, {}, 1)
    expect(lord.health).toBeGreaterThan(0)
    hurtFoe(run, lord, 30, 1, { kind: "swing" })
    expect(run.ending).toBe("won")
  })

  it("spares who is in the air as he snaps back", () => {
    const hurtIf = (isUp: boolean) => {
      const { run, lord } = attack("leans", 9, 1)
      const { health } = run.hero
      playUntil(run, () => lord.moodSteps > ATTACKS.leans.windupSteps - 2)
      if (isUp) Object.assign(run.hero, { y: run.hero.y - 140, vy: -4 })
      if (isUp) run.hero.isGrounded = false
      playUntil(run, () => lord.mood === "rest")
      return run.hero.health < health
    }
    expect(hurtIf(false)).toBe(true)
    expect(hurtIf(true)).toBe(false)
  })

  it("leaves nobody in peace who stays below", () => {
    const { run, lord } = awake(1, 1)
    Object.assign(run.hero, { x: 16 * CELL, y: FLOORS[0], safeSteps: 1e6 })
    play(run, {}, 30)
    playUntil(run, () => lord.mood === "strike")
  })

  /** Puts the hero so far over where he has aimed at, or beside it, just as he comes. */
  const isGoneFrom = (run: Run, aside: number, up: number) => {
    const { hero } = run
    Object.assign(hero, { x: hero.x + aside, y: hero.y - up, vx: 0 })
    hero.vy = up ? -12 : 0
    hero.isGrounded = false
  }

  it("gets both of his hands into a knot if nobody is between them", () => {
    const clap = (isGone: boolean) => {
      const { run, lord } = attack("claps", 9, 1)
      playUntil(run, () => lord.mood === "strike")
      const { health } = run.hero
      if (isGone) isGoneFrom(run, 0, 3 * CELL)
      const events = playUntil(run, () => lord.mood === "rest")
      const isKnot = events.some((e) => e.type === "tall" && e.what === "knots")
      return { run, lord, isKnot, isHurt: run.hero.health < health }
    }
    const caught = clap(false)
    expect([caught.isKnot, caught.isHurt]).toEqual([false, true])
    const { run, lord, isKnot, isHurt } = clap(true)
    expect([isKnot, isHurt]).toEqual([true, false])
    expect(isOpen(lord, run)).toBe(true)
    // And from wall to wall one can walk on them.
    const ledges = [tallIn(run).sleeve, tallIn(run).other].map(sleeveLedge)
    const [right, left] = ledges
    expect(right.left - left.right).toBeLessThan(3 * CELL)
  })

  it("slaps himself if somebody is gone from where his hand comes down", () => {
    const slap = (aside: number) => {
      const { run, lord } = attack("slaps", LIP, 2)
      playUntil(run, () => lord.mood === "strike")
      const { health } = lord
      if (aside) isGoneFrom(run, aside, 0)
      const own = run.hero.health
      playUntil(run, () => lord.mood === "rest")
      return {
        isOwn: lord.health < health,
        isHurt: run.hero.health < own,
        isOpen: isOpen(lord, run),
      }
    }
    expect(slap(0)).toMatchObject({ isOwn: false, isHurt: true })
    const gone = { isOwn: true, isHurt: false, isOpen: true }
    expect(slap(4 * CELL)).toEqual(gone)
  })

  it("never fells himself with a slap", () => {
    const { run, lord } = attack("slaps", LIP, 2)
    playUntil(run, () => lord.mood === "strike")
    lord.tall = {
      ...tallIn(run),
      left: LOCKS.map((_, i) => (i === LIP || i === 4 ? 1 / 6 + 0.001 : 0)),
    }
    lord.health = 2
    lord.felt = { lost: 0, was: 2 }
    isGoneFrom(run, 4 * CELL, 0)
    playUntil(run, () => lord.mood === "rest")
    expect(lord.health).toBeGreaterThan(0)
    expect(run.ending).toBeNull()
  })

  it.each(["grabs", "claps", "slaps"] as const)(
    "%s only where somebody was a while ago, and is near beforehand",
    (name) => {
      const storey = name === "slaps" ? 2 : 1
      const { run, lord } = attack(name, storey === 2 ? LIP : 9, storey)
      const handIn = () => {
        const { sleeve } = tallIn(run)
        if (!sleeve) throw new Error("He has no hand")
        return sleeve
      }
      const aimedAt = ATTACKS[name].windupSteps - AIMED_STEPS
      playUntil(run, () => lord.moodSteps >= aimedAt)
      // It is in the picture, however near that is.
      expect(Math.abs(handIn().x - run.hero.x)).toBeLessThan(9 * CELL)
      const { meets } = tallIn(run)
      isGoneFrom(run, 2 * CELL, 0)
      playUntil(run, () => lord.mood === "strike")
      expect(tallIn(run).meets).toBe(meets)
    },
  )

  it.each(["grabs", "claps", "slaps"] as const)(
    "%s only after a big move against the way of the blow",
    (name) => {
      const storey = name === "slaps" ? 2 : 1
      const { run, lord } = attack(name, storey === 2 ? LIP : 9, storey)
      const farFrom = () => {
        const { sleeve } = tallIn(run)
        if (!sleeve) throw new Error("He has no hand")
        const { x, y } = run.hero
        return name === "slaps" ? y - sleeve.y : Math.abs(sleeve.x - x)
      }
      const aimedAt = ATTACKS[name].windupSteps - AIMED_STEPS
      playUntil(run, () => lord.moodSteps >= aimedAt)
      const near = farFrom()
      let was = near
      playUntil(run, () => {
        if (lord.mood !== "windup") return true
        // It never comes nearer before it strikes.
        expect(farFrom()).toBeGreaterThanOrEqual(was - 0.01)
        was = farFrom()
        return false
      })
      expect(was - near).toBeGreaterThan(CUFF.height)
    },
  )

  it("claps with his hands upright, and grabs with a flat one", () => {
    const boxOfHand = (name: AttackName) => {
      const { run, lord } = attack(name, 9, 1)
      playUntil(run, () => lord.mood === "strike")
      const hand = partsOfAttack(lord).find(({ hurts }) => hurts)
      if (!hand) throw new Error("He has no hand")
      const { left, right, top, bottom } = hand.box
      return { wide: right - left, high: bottom - top }
    }
    const [flat, upright] = [boxOfHand("grabs"), boxOfHand("claps")]
    expect(flat.wide).toBeGreaterThan(flat.high)
    expect(upright.high).toBeGreaterThan(upright.wide)
  })

  it("is worn out after a few attacks, if nobody has answered one", () => {
    const { run, lord } = awake(-1)
    lord.tall = { ...tallIn(run), row: 0 }
    run.hero.safeSteps = 1e6
    let attacks = 0
    let was = ""
    playUntil(run, () => {
      run.hero.safeSteps = 1e6
      // He catches somebody each time, or they would be his own undoing.
      lord.tall = { ...tallIn(run), had: run.hero.health + 1 }
      const now = `${lord.attack} ${lord.mood}`
      if (now !== was && lord.mood === "windup") attacks += 1
      was = now
      return isOpen(lord, run)
    })
    expect(attacks).toBeGreaterThan(1)
    expect(attacks).toBeLessThan(5)
    playUntil(run, () => lord.mood === "windup")
  })

  it("reels from enough blows in a row, and not from the same ones far apart", () => {
    const reelsFrom = (every: number) => {
      const { run, lord } = attack("leans", 1)
      const hit = kindOf(lord.kind).health * 0.022
      let count = 0
      const events = play(run, {}, every * 4, () => {
        run.hero.safeSteps = 1e6
        if (count % every === 0) {
          hurtFoe(run, lord, hit, 1, { kind: "swing" })
        }
        count += 1
        return false
      })
      return events.some((e) => e.type === "tall" && e.what === "reels")
    }
    expect(reelsFrom(6)).toBe(true)
    expect(reelsFrom(200)).toBe(false)
  })

  it("does something else in each storey, and nothing too often in a row", () => {
    const seen = ([0, 1, 2] as const).map((storey) => {
      const on = LOCKS[storey * 2].by
      const { run, lord } = awake(storey === 2 ? LIP : on, storey)
      const did: string[] = []
      let was = ""
      play(run, {}, 2400, () => {
        run.hero.safeSteps = 1e6
        const now = `${lord.attack} ${lord.mood}`
        if (now !== was && lord.mood === "windup") {
          did.push(lord.attack)
          putOn(run, storey === 2 ? LIP : on)
        }
        was = now
        return false
      })
      for (let i = MOST_IN_A_ROW; i < did.length; i += 1) {
        const last = did.slice(i - MOST_IN_A_ROW, i + 1)
        expect(new Set(last).size, did.join(" ")).toBeGreaterThan(1)
      }
      expect(did.every(isAttack)).toBe(true)
      return new Set(did)
    })
    expect(seen[0]).toContain("grabs")
    expect(seen[1]).toContain("claps")
    expect(seen[1]).toContain("leans")
    expect(seen[2]).toContain("slaps")
    expect(seen[0]).not.toContain("slaps")
  })

  it("is beaten in his face, and every drawer of him opens", () => {
    const { run, lord } = awake(LIP, 2)
    hurtFoe(run, lord, 2000, 1)
    expect(run.ending).toBe("won")
    play(run, {}, 200)
    const tall = run.rooms[run.at].pieces.find(({ tall }) => tall)?.tall
    expect(tall?.out.every((out) => out === 1)).toBe(true)
  })
})

describe("nobody is harmed by how he moves", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "never puts the %s into a wall or through a floor",
    (hero) => {
      const { stats } = plain(hero)
      for (let seed = 1; seed <= 6; seed += 1) {
        const run = atBoss("topDrawer", {
          heir: { name: "Wren", hero, quirk: "storyteller" },
          stats: { ...stats, health: 1e6 },
          seed,
        })
        const keeper = { random: seed * 77 }
        let keys = NO_INPUT
        for (let step = 0; step < 2400; step += 1) {
          if (step % 9 === 0) {
            const is = (odds: number) => draw(keeper, odds) === 0
            const way = draw(keeper, 3)
            keys = {
              ...NO_INPUT,
              left: way === 0,
              right: way === 1,
              jump: !is(3),
              down: is(6),
              attack: is(3),
              dash: is(5),
              spell: is(6),
            }
          }
          // He gives way bit by bit, so that all of him is seen.
          if (step % 600 === 599 && step < 1800) {
            const lord = lordOf(run)
            if (!lord) break
            const at = tallIn(run).storey
            lord.health = Math.max(1, lord.health - 131)
            play(run, {}, 2)
            lord.health = Math.max(1, lord.health - 131)
            play(run, {}, 40, () => !!run.ending || tallIn(run).storey > at)
            if (run.ending) break
            putOn(run, [9, LIP, LIP][Math.floor(step / 600)])
          }
          stepRun(run, keys)
          const { grid } = run.rooms[run.at]
          const { x, y } = run.hero
          const at = `seed ${seed}, step ${step}, at ${x}, ${y}`
          expect(isClear(run.hero, grid), at).toBe(true)
          expect(y, at).toBeLessThan(FLOORS[0] + 1)
        }
      }
    },
    30000,
  )
})
