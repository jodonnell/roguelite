import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { PHASES, windupOf } from "@/src/sim/foes/butlerfly"
import { ATTACKS, NAPKIN, RINGS_BEFORE } from "@/src/sim/foes/butlerflyAttacks"
import { tableIn, towerOf } from "@/src/sim/foes/butlerflyTray"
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

  it("claps his dome over whoever stays at his feet, after they have been there", () => {
    const run = dinner()
    const foe = him(run)
    const stay = () =>
      Object.assign(run.hero, { x: foe.x + CELL, y: foe.homeY })
    playUntil(run, () => {
      stay()
      return foe.attack === "lid"
    })
    const { health } = run.hero
    playUntil(run, () => {
      stay()
      return foe.attack !== "lid"
    })
    expect(run.hero.health).toBeLessThan(health)
    expect(foe.attack).not.toBe("down")
  })

  it("lets whoever keeps away from his feet be", () => {
    const run = dinner()
    const foe = him(run)
    for (let i = 0; i < 20 * STEPS_PER_SECOND; i += 1) {
      const way = foe.x > 960 ? -1 : 1
      Object.assign(run.hero, { x: foe.x + way * 6 * CELL, vx: 0 })
      play(run, {}, 1)
      expect(foe.attack).not.toBe("lid")
    }
  })

  it("has his tower fall on him if nobody is under his dome, before him or behind", () => {
    for (const far of [5 * CELL, -2 * CELL]) {
      const run = dinner()
      const foe = begins(run, "lid", { far })
      playUntil(run, () => foe.attack !== "lid")
      expect(foe.attack).toBe("down")
      expect(isOpen(foe, run)).toBe(true)
      expect(towerOf(foe)).toBe(0)
    }
  })

  it("doesn't fall over by the number of blows", () => {
    const run = dinner()
    begins(run, "napkin")
    for (let i = 0; i < 30; i += 1) hit(run, 0.01)
    expect(him(run).attack).toBe("napkin")
  })

  it("is only out of breath if he has missed", () => {
    for (const isHit of [true, false]) {
      const run = dinner()
      const foe = begins(run, "napkin", { far: isHit ? 2 * CELL : -4 * CELL })
      foe.tray = { ...foe.tray!, row: [], hasHit: false }
      playUntil(run, () => foe.attack !== "napkin")
      expect(foe.attack).toBe(isHit ? "" : "breath")
    }
  })

  it("steps back to serve, so that there is a way to go for it", () => {
    for (const attack of ["tray", "china"]) {
      const run = dinner()
      const foe = him(run)
      const x = 2 * CELL
      Object.assign(run.hero, { x: x + CELL, y: foe.homeY })
      foe.tray = { ...foe.tray!, row: [attack], stays: 0 }
      // He stands in the corner, and goes past the hero.
      Object.assign(foe, { x, attack: "china", mood: "rest", moodSteps: 99 })
      playUntil(run, () => foe.attack === attack && foe.mood === "strike")
      expect(Math.abs(foe.x - run.hero.x)).toBeGreaterThan(3 * CELL)
    }
  })

  it("feels blows more as he sits in the pieces", () => {
    const run = dinner()
    const foe = begins(run, "lid", { far: 5 * CELL })
    playUntil(run, () => foe.attack === "down")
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
    const runs = (run: Run, foe: Foe) => {
      if (foe.mood !== "windup" || windupOf(foe) - foe.moodSteps < 48)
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
    expect(him(run).attack).not.toBe("down")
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
    const steps = (aside: number) => (run: Run) => {
      run.hero.x = 960 + 400 + (run.shots.length > 2 ? aside : 0)
    }
    expect(hurts("soup", steps(0), { cracks: 1 })).toBe(true)
    expect(hurts("soup", steps(130), { cracks: 1 })).toBe(false)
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

  it("rings as long before each of his blows, whatever it is", () => {
    for (const [cracks, { rows }] of PHASES.entries()) {
      for (const attack of new Set([...rows.flat(), "lid"])) {
        const run = dinner()
        const foe = begins(run, attack, { cracks })
        playUntil(run, () =>
          run.events.some(
            (event) => event.type === "antic" && event.what === "rings",
          ),
        )
        expect(foe.mood).toBe("windup")
        play(run, {}, RINGS_BEFORE - 1)
        expect(foe.mood, attack).toBe("windup")
        play(run, {}, 1)
        expect(foe.mood, attack).toBe("strike")
      }
    }
  })

  it("is never long without a rest to somebody whom he can't hit", () => {
    for (const cracks of [0, 1, 2]) {
      const run = dinner(cracks + 1)
      Object.assign(him(run), { cracks, health: WHOLE * PHASES[cracks].from, attack: "", mood: "idle" }) // prettier-ignore
      let waited = 0
      let longest = 0
      for (let i = 0; i < 40 * STEPS_PER_SECOND; i += 1) {
        const foe = him(run)
        // Over all that he does on the floor
        const over = { x: foe.x, y: foe.homeY - 6 * CELL, vx: 0, vy: 0 }
        Object.assign(run.hero, over)
        run.shots = []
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
