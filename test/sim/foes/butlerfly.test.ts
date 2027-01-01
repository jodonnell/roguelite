import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { PHASES } from "@/src/sim/foes/butlerfly"
import { ATTACKS, NAPKIN } from "@/src/sim/foes/butlerflyAttacks"
import {
  type DishName,
  isLaid,
  isFull,
  loadOf,
  tableIn,
  trayOf,
} from "@/src/sim/foes/butlerflyTray"
import { isOpen } from "@/src/sim/foes/opening"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss, play, playUntil } from "../play"

const him = (run: Run): Foe => {
  const foe = run.rooms[run.at].foes.find(({ kind }) => kind === "butlerfly")
  if (!foe) throw new Error("He isn't there")
  return foe
}
/** He is awake, and the guest has far more health than anybody needs. */
const dinner = (seed = 1): Run => {
  const run = atBoss("longTable", { seed })
  run.hero.health = 1e6
  playUntil(run, () => !["", "wake"].includes(him(run).attack))
  return run
}
const sendHim = (run: Run, ...dishes: readonly DishName[]) => {
  for (const look of dishes) {
    const { x, y, height } = him(run)
    launch(run, {
      look,
      size: 40,
      damage: 1,
      gravity: 0,
      x: x - 60,
      y: y - height / 2,
      vx: 12,
      vy: 0,
      isFriendly: true,
    })
    const before = loadOf(him(run))
    playUntil(run, () => loadOf(him(run)) !== before || him(run).attack === "down") // prettier-ignore
  }
}
/** The hero strikes him once, from right before him. */
const strike = (run: Run) => {
  // The button is let go of first.
  play(run, {}, 12)
  const { x, y } = him(run)
  const { stats, hero } = run
  Object.assign(hero, { x: x - 70, y, vx: 0, vy: 0, facing: 1, move: "free" })
  const before = him(run).health
  play(run, { attack: true }, stats.windup + stats.active + 2)
  return before - him(run).health
}
const begins = (run: Run, attack: string, cracks = 0) => {
  const foe = him(run)
  Object.assign(foe, { attack, mood: "windup", moodSteps: 0, cracks })
  return foe
}
const tableOf = ({ rooms, at }: Run) => tableIn(rooms[at].grid)!

describe("the Butlerfly", () => {
  it("sleeps until somebody has come to dinner", () => {
    const run = atBoss("longTable")
    play(run, {}, 10)
    expect(him(run).attack).toBe("wake")
  })

  it("keeps nearly all of a blow off with his tray", () => {
    const run = dinner()
    const shielded = strike(run)
    sendHim(run, "cloche", "plate")
    strike(run)
    expect(him(run).attack).toBe("down")
    const open = strike(run) + strike(run)
    expect(open).toBeGreaterThan(5 * shielded)
  })

  it("is open for a moment after he has served, as his tray is down", () => {
    const run = dinner()
    const foe = him(run)
    const { yields } = kindOf("butlerfly")
    playUntil(run, () => foe.mood === "windup")
    const before = yields?.(foe, "swing") ?? 1
    playUntil(run, () => foe.mood === "rest")
    expect(yields?.(foe, "swing")).toBeGreaterThan(3 * before)
    playUntil(run, () => foe.mood !== "rest")
    expect(yields?.(foe, "swing")).toBe(before)
  })

  it("catches what is sent back to him, until his hands are full", () => {
    const run = dinner()
    sendHim(run, "plate", "plate")
    expect(trayOf(him(run)).dishes).toEqual(["plate", "plate"])
    expect(him(run).attack).not.toBe("totter")
    sendHim(run, "plate")
    expect(him(run).attack).toBe("totter")
  })

  it("totters after one pudding", () => {
    const run = dinner()
    sendHim(run, "pudding")
    expect(him(run).attack).toBe("totter")
    expect(isOpen(him(run), run)).toBe(true)
  })

  it("lies under his tower after any blow at it", () => {
    const run = dinner()
    sendHim(run, "pudding")
    strike(run)
    expect(him(run).attack).toBe("down")
    expect(isOpen(him(run), run)).toBe(true)
    expect(loadOf(him(run))).toBe(0)
  })

  it("is never felled by the tower alone", () => {
    const run = dinner()
    sendHim(run, "pudding")
    him(run).health = 3
    sendHim(run, "pudding", "plate")
    expect(him(run).attack).toBe("down")
    expect(him(run).health).toBeGreaterThan(0)
  })

  it("serves all of it at once to whoever leaves the tower alone", () => {
    const run = dinner()
    sendHim(run, "plate", "plate", "plate")
    run.hero.x = him(run).x + 8 * CELL
    playUntil(run, () => him(run).attack === "round")
    expect(isOpen(him(run), run)).toBe(false)
    playUntil(run, () => him(run).attack !== "round")
    expect(loadOf(him(run))).toBe(0)
  })

  it("comes down if he is hit by dishes in the air", () => {
    const run = dinner()
    begins(run, "above", 1)
    playUntil(run, () => him(run).y < him(run).homeY - 3 * CELL)
    sendHim(run, "plate", "plate")
    expect(him(run).attack).toBe("down")
  })

  it("lays plates on the table that stay whole, and breaks them on the floor", () => {
    const run = dinner()
    const { left, right, y } = tableOf(run)
    const plate = { look: "plate", size: 54, damage: 1, gravity: 0.4 } as const
    run.shots = []
    launch(run, { ...plate, x: (left + right) / 2, y: y - 60, vx: 0, vy: 2 })
    launch(run, { ...plate, x: left - 3 * CELL, y: y - 60, vx: 0, vy: 2 })
    begins(run, "napkin")
    play(run, {}, 40)
    expect(run.shots.filter(isLaid)).toHaveLength(1)
    expect(run.shots.every(({ x }) => x > left)).toBe(true)
  })

  it("throws up what lies on the table with the cloth, and tips off who is on it", () => {
    const run = dinner()
    const { left, right, y } = tableOf(run)
    const x = (left + right) / 2
    const lies = { isDown: true, gravity: 0, vx: 0, vy: 0, lasts: 1e4 }
    launch(run, { look: "plate", size: 54, damage: 1, x: x + 200, y, ...lies })
    Object.assign(run.hero, { x, y, vx: 0, vy: 0, isGrounded: true })
    begins(run, "cloth", 1)
    const { health } = run.hero
    playUntil(run, () => him(run).attack === "cloth" && him(run).mood === "strike") // prettier-ignore
    play(run, {}, 4)
    expect(run.shots.some(isLaid)).toBe(false)
    expect(run.hero.health).toBeLessThan(health)
  })

  it("reaches who stands before him with his napkin, and who is on the table", () => {
    const hurts = (aside: number, isOnTable: boolean) => {
      const run = dinner()
      run.shots = []
      const foe = begins(run, "napkin")
      foe.attack = ""
      // He chooses it himself, so that he looks where the hero is.
      const { left, y } = tableOf(run)
      Object.assign(foe, { x: left + 4 * CELL, mood: "idle", moodSteps: 99 })
      const at = { x: foe.x + aside, y: isOnTable ? y : foe.y }
      for (let i = 0; i < 1200; i += 1) {
        Object.assign(run.hero, at, { vx: 0, vy: 0, isGrounded: true })
        Object.assign(foe, { x: left + 4 * CELL })
        run.shots = []
        const { health } = run.hero
        play(run, {}, 1)
        if (him(run).attack !== "napkin") continue
        if (run.hero.health < health) return true
      }
      return false
    }
    expect(hurts(NAPKIN.reach - 2 * CELL, false)).toBe(true)
    expect(hurts(NAPKIN.reach - 2 * CELL, true)).toBe(true)
    expect(hurts(NAPKIN.reach + 2 * CELL, false)).toBe(false)
  })

  it("winds up for each of his attacks", () => {
    for (const { windupSteps } of Object.values(ATTACKS)) {
      for (const { pace } of PHASES) {
        expect(windupSteps * pace).toBeGreaterThan(STEPS_PER_SECOND / 3)
      }
    }
  })

  it("never lets a guest wait for something to send back", () => {
    for (const cracks of [0, 1, 2]) {
      const run = dinner(cracks + 1)
      Object.assign(him(run), { cracks, health: kindOf("butlerfly").health * 0.3 }) // prettier-ignore
      let waited = 0
      let longest = 0
      for (let i = 0; i < 30 * STEPS_PER_SECOND; i += 1) {
        play(run, {}, 1)
        const isServed = run.shots.some(({ look }) => look !== "broth")
        waited = isServed || isFull(him(run)) ? 0 : waited + 1
        longest = Math.max(longest, waited)
      }
      expect(longest).toBeLessThan(3.2 * STEPS_PER_SECOND)
    }
  })

  it("gets angrier twice", () => {
    const run = dinner()
    for (const phase of [1, 2]) {
      him(run).health = PHASES[phase].from * kindOf("butlerfly").health - 1
      playUntil(run, () => him(run).cracks === phase)
    }
    expect(him(run).cracks).toBe(2)
  })
})
