import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { ownVoices } from "@/src/sound/foes"
import { newRun, play } from "../sim/play"

/** Stands in for Web Audio, and notes only when each source stops. */
const listenIn = () => {
  const ends: number[] = []
  const param = {
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
  }
  const node = () => ({
    gain: param,
    frequency: param,
    Q: param,
    connect: (to: unknown) => to,
    start() {},
    stop: (at: number) => ends.push(at),
  })
  const context = {
    sampleRate: 100,
    createGain: node,
    createOscillator: node,
    createBiquadFilter: node,
    createBufferSource: node,
    createBuffer: () => ({ getChannelData: () => new Float32Array(1) }),
  }
  const synth = { context, out: node(), at: 0 }
  return { ends, synth: synth as unknown as Parameters<Warn>[0] }
}
type Warn = NonNullable<NonNullable<(typeof ownVoices)[FoeName]>["windup"]>

/** How many seconds a foe really winds up for. */
const windupOf = (kind: FoeName, attack: string): number => {
  const run = newRun()
  const { hero } = run
  hero.safeSteps = 10_000
  const foe = createFoe(kind, 900, hero.x + 200, hero.y)
  Object.assign(foe, { mood: "windup", attack, isGrounded: true })
  run.rooms[run.at].foes = [foe]
  play(run, {}, 600, () => foe.mood !== "windup")
  expect(foe.mood).toBe("strike")
  return run.step / STEPS_PER_SECOND
}

/**
 * How many steps the boss winds up for what it learns on claude/rooms. When that is
 * merged, these belong in `attacksOf`, where the real ones are measured.
 */
const COMING = { echo: 52, hang: 44, drop: 34, fling: 50, shrug: 34 }

const names = Object.keys(ownVoices) as FoeName[]
const expectToLast = (kind: FoeName, attack: string, seconds: number) => {
  const { ends, synth } = listenIn()
  ownVoices[kind]?.windup?.(synth, attack)
  const heard = Math.max(...ends)
  expect(heard).toBeGreaterThan(seconds * 0.85)
  // The last of it may ring on a little into the strike.
  expect(heard).toBeLessThan(seconds * 1.25)
}

const attacksOf = (kind: FoeName) =>
  (foes[kind] as FoeKind).isBoss
    ? ["toll", "scuttle", "peal", "echo", "hang", "drop", "fling", "shrug"]
    : [""]

describe.each(names)("the warning of the %s", (kind) => {
  it.each(attacksOf(kind))("lasts as long as its wind-up %s", (attack) => {
    expectToLast(kind, attack, windupOf(kind, attack))
  })
})

describe("the warning of the boss, once it cracks", () => {
  it.each(Object.entries(COMING))("fits its attack %s", (attack, steps) => {
    expectToLast("tollcrab", attack, steps / STEPS_PER_SECOND)
  })
})
