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

const names = Object.keys(ownVoices) as FoeName[]
const attacksOf = (kind: FoeName) =>
  (foes[kind] as FoeKind).isBoss
    ? ["toll", "scuttle", "peal", "echo", "hang", "drop", "fling", "shrug"]
    : [""]

describe.each(names)("the warning of the %s", (kind) => {
  it.each(attacksOf(kind))("lasts as long as its wind-up %s", (attack) => {
    const { ends, synth } = listenIn()
    ownVoices[kind]?.windup?.(synth, attack)
    const seconds = windupOf(kind, attack)
    const heard = Math.max(...ends)
    expect(heard).toBeGreaterThan(seconds * 0.85)
    // The last of it may ring on a little into the strike.
    expect(heard).toBeLessThan(seconds * 1.25)
  })
})
