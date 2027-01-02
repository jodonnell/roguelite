import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { PHASES } from "@/src/sim/foes/butlerfly"
import { ATTACKS, NAPKIN } from "@/src/sim/foes/butlerflyAttacks"
import { leanOf, tableIn, towerOf } from "@/src/sim/foes/butlerflyTray"
import type { Foe } from "@/src/sim/foes/foe"
import { isOpen } from "@/src/sim/foes/opening"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { ShotLook } from "@/src/sim/shots"
import { sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss, play, playUntil } from "../play"

const WHOLE = kindOf("butlerfly").health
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
/** He begins this now, and the hero stands so far before him. */
const begins = (run: Run, attack: string, { cracks = 0, far = 300 } = {}) => {
  const foe = him(run)
  const x = 960
  Object.assign(foe, { attack, mood: "windup", moodSteps: 0, cracks, x })
  Object.assign(foe, { facing: 1, turns: 9 })
  Object.assign(run.hero, { x: x + far, y: foe.homeY, vx: 0, vy: 0 })
  run.hero.safeSteps = 0
  run.shots = []
  return foe
}
const hit = (run: Run, part: number) =>
  hurtFoe(run, him(run), WHOLE * part, 1, { kind: "swing" })
const isIt = (run: Run, attack: string) => () => him(run).attack === attack
/** Whether this hurts a hero who does so in each step. */
const hurts = (
  attack: string,
  keep: (run: Run, foe: Foe) => void,
  options = {},
) => {
  const run = dinner()
  const foe = begins(run, attack, options)
  const { health } = run.hero
  for (let i = 0; i < 400 && foe.attack === attack; i += 1) {
    keep(run, foe)
    play(run, {}, 1)
  }
  return run.hero.health < health
}
/** The hero hits back what comes, as soon as it is near. Tells how often. */
const hitsBack = (run: Run, look: ShotLook): number => {
  let times = 0
  for (let i = 0; i < 900 && him(run).attack === look; i += 1) {
    const coming = run.shots.find(
      (shot) => shot.look === look && !shot.isFriendly,
    )
    if (coming && Math.abs(coming.x - run.hero.x) < 90) {
      sendBack(run, coming)
      times += 1
    }
    play(run, {}, 1)
  }
  return times
}

describe("the Butlerfly", () => {
  it("sleeps until somebody has come to dinner", () => {
    const run = atBoss("longTable")
    play(run, {}, 10)
    expect(him(run).attack).toBe("wake")
  })

  it("takes every blow in full, whatever he does", () => {
    for (const [i, { rows }] of PHASES.entries()) {
      for (const attack of new Set([...rows.flat(), "breath", "cloth"])) {
        for (const mood of ["windup", "strike", "rest"] as const) {
          const run = dinner()
          Object.assign(begins(run, attack, { cracks: i }), { mood })
          const { health } = him(run)
          hit(run, 0.01)
          expect(health - him(run).health).toBeGreaterThan(WHOLE * 0.0099)
        }
      }
    }
  })

  it("has his tower fall on him after enough blows in a row", () => {
    const run = dinner()
    for (let i = 0; i < 5; i += 1) hit(run, 0.01)
    expect(leanOf(him(run))).toBeGreaterThan(0)
    expect(him(run).attack).not.toBe("down")
    for (let i = 0; i < 9; i += 1) hit(run, 0.01)
    expect(him(run).attack).toBe("down")
    expect(isOpen(him(run), run)).toBe(true)
    expect(towerOf(him(run))).toBe(0)
  })

  it("finds his balance again if he is left alone", () => {
    const run = dinner()
    hit(run, 0.05)
    const lean = leanOf(him(run))
    run.hero.x = him(run).x + 8 * CELL
    play(run, {}, 5 * STEPS_PER_SECOND)
    expect(leanOf(him(run))).toBeLessThan(lean)
  })

  it("feels blows more as he sits in the pieces", () => {
    const run = dinner()
    hit(run, 0.14)
    const { health } = him(run)
    hit(run, 0.01)
    expect(health - him(run).health).toBeGreaterThan(WHOLE * 0.012)
  })

  it("runs his dome along the floor, under whoever jumps", () => {
    const over = (run: Run) => {
      Object.assign(run.hero, { y: him(run).homeY - 2 * CELL, vy: 0 })
    }
    expect(hurts("cloche", () => {})).toBe(true)
    expect(hurts("cloche", over)).toBe(false)
  })

  it("flicks his napkin higher than a jump, but never behind him", () => {
    const at = (far: number, up: number) => (run: Run, foe: Foe) =>
      Object.assign(run.hero, {
        x: foe.x + far,
        y: foe.homeY - up,
        vx: 0,
        vy: 0,
      })
    const near = NAPKIN.reach - CELL
    expect(hurts("napkin", at(near, 0))).toBe(true)
    expect(hurts("napkin", at(near, 2 * CELL))).toBe(true)
    expect(hurts("napkin", at(-CELL, 0))).toBe(false)
  })

  it("misses whoever runs from under him with his plates", () => {
    const stands = () => {}
    const runs = (run: Run) => {
      run.hero.x += run.hero.x < 1700 ? run.stats.speed * 0.8 : 0
      run.hero.vx = 0
    }
    expect(hurts("above", stands, { cracks: 1, far: 0 })).toBe(true)
    expect(hurts("above", runs, { cracks: 1, far: -500 })).toBe(false)
  })

  it("hangs low enough over the hero for a jump to get at him", () => {
    const run = dinner()
    const foe = begins(run, "above", { cracks: 1, far: 0 })
    let highest = Infinity
    playUntil(run, () => {
      highest = Math.min(highest, foe.y)
      return foe.attack !== "above"
    })
    expect(highest).toBeLessThan(foe.homeY - 2 * CELL)
    const top = foe.homeY - 3 * CELL - run.hero.height
    expect(highest).toBeGreaterThan(top)
  })

  it("is knocked over by his own tray, and hits it back once more in each part", () => {
    for (const [cracks, look] of (
      ["tray", "tray", "pudding"] as const
    ).entries()) {
      // prettier-ignore
      const run = dinner()
      begins(run, look, { cracks, far: 420 })
      expect(hitsBack(run, look)).toBe(cracks + 1)
      expect(him(run).attack).toBe("down")
    }
  })

  it("goes on with the dinner if nobody hits his tray back", () => {
    const run = dinner()
    begins(run, "tray")
    playUntil(run, () => him(run).attack !== "tray")
    expect(him(run).attack).toBe("breath")
  })

  it("splashes soup up where it lands, lower than the table, and it is gone", () => {
    const run = dinner()
    begins(run, "soup", { cracks: 1 })
    const splashes = () => run.shots.filter(({ look }) => look === "splash")
    playUntil(run, () => splashes().length > 3)
    const table = tableIn(run.rooms[run.at].grid)!
    expect(splashes().every((shot) => boxOf(shot).top > table.y)).toBe(true)
    begins(run, "napkin", { cracks: 1 })
    playUntil(run, () => splashes().length === 0, {}, STEPS_PER_SECOND)
  })

  it("leaves room between the splashes of his soup", () => {
    const standsAt = (far: number) =>
      hurts("soup", () => {}, { cracks: 1, far }) &&
      hurts("soup", (run) => (run.hero.x = 960 + far + 130), { cracks: 1, far })
    expect(standsAt(400)).toBe(false)
  })

  it("has flames run out to both sides of a pudding that nobody has struck", () => {
    const run = dinner()
    begins(run, "pudding", { cracks: 2, far: 500 })
    run.hero.safeSteps = 1e5
    const flames = () => run.shots.filter(({ look }) => look === "puddle")
    playUntil(run, () => flames().length > 0)
    const ways = flames().map(({ vx }) => Math.sign(vx))
    expect(ways).toEqual([-1, 1])
    playUntil(run, () => flames().length === 0, {}, STEPS_PER_SECOND)
  })

  it("pulls the cloth from under whoever is on the table, once, before he flies", () => {
    const run = dinner()
    const foe = him(run)
    foe.health = PHASES[1].from * WHOLE - 1
    const { y, left, right } = tableIn(run.rooms[run.at].grid)!
    const at = { x: (left + right) / 2, y, vx: 0, vy: 0, isGrounded: true }
    playUntil(run, isIt(run, "cloth"))
    const { health } = run.hero
    playUntil(run, () => {
      if (foe.mood === "windup") Object.assign(run.hero, at, { safeSteps: 0 })
      return foe.attack === "crack"
    })
    expect(run.hero.health).toBeLessThan(health)
    playUntil(run, () => foe.attack === "" && foe.y < foe.homeY)
    expect(PHASES[1].rows.flat()).not.toContain("cloth")
  })

  it("drives nobody right into a corner", () => {
    const run = dinner()
    const foe = begins(run, "cloche", { cracks: 2, far: 700 })
    playUntil(run, () => foe.attack !== "cloche")
    play(run, {}, 40)
    const wide = run.rooms[run.at].grid[0].length * CELL
    expect(wide - CELL - foe.x).toBeGreaterThan(run.hero.width)
  })

  it("winds up for each of his attacks", () => {
    for (const { windupSteps } of Object.values(ATTACKS)) {
      for (const { pace } of PHASES) {
        expect(windupSteps * pace).toBeGreaterThan(STEPS_PER_SECOND / 2)
      }
    }
  })

  it("is out of breath after each row, and never long without that", () => {
    for (const cracks of [0, 1, 2]) {
      const run = dinner(cracks + 1)
      Object.assign(him(run), { cracks, health: WHOLE * 0.3, attack: "", mood: "idle" }) // prettier-ignore
      let waited = 0
      let longest = 0
      for (let i = 0; i < 40 * STEPS_PER_SECOND; i += 1) {
        play(run, NO_INPUT, 1)
        waited = ["breath", "down"].includes(him(run).attack) ? 0 : waited + 1
        longest = Math.max(longest, waited)
      }
      expect(longest).toBeLessThan(10 * STEPS_PER_SECOND)
    }
  })

  it("comes to whoever stands far away", () => {
    const run = dinner()
    const foe = begins(run, "breath", { far: 800 })
    foe.mood = "rest"
    playUntil(run, () => Math.abs(foe.x - run.hero.x) < 4 * CELL)
  })
})
