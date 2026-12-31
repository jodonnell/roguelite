import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { type PieceName, pieces } from "@/src/sound/music"
import { createConductor } from "@/src/sound/music/conductor"
import { buildUp, landings } from "@/src/sound/music/drums"
import type { Kit } from "@/src/sound/music/kit"
import { type Moment, type Piece, STEPS } from "@/src/sound/music/piece"
import type { Score } from "@/src/sound/music/score"

type Played = Moment & { piece: PieceName | null; part: string; at: number }

const names = Object.keys(pieces) as PieceName[]
const plain = { force: 0, color: 0, turn: 0 }
const calm: Score = { piece: "panes", phase: "calm", ...plain }
const fight: Score = { ...calm, phase: "drop", force: 0.5 }
const won: Score = { ...calm, phase: "bright", color: 1 }
const fallen: Score = { ...fight, phase: "apart" }
const TURN_SECONDS = 0.05

let played: Played[]
/** What is wanted of a gain, and when, in the order in which it was asked. */
let turns: { to: number; at: number }[]

beforeEach(() => {
  played = []
  turns = []
  for (const piece of names) {
    const { parts }: Piece = pieces[piece]
    for (const part of parts) {
      // Some play along in every piece, and can't tell which one it is.
      const isShared = part === buildUp || part === landings
      vi.spyOn(part, "play").mockImplementation((_, at, moment) => {
        const known = isShared ? null : piece
        played.push({ ...moment, piece: known, part: part.name, at })
      })
    }
  }
})
afterEach(() => vi.restoreAllMocks())

const newBand = () => {
  const param = () => ({
    value: 0,
    cancelScheduledValues() {},
    setValueAtTime() {},
    setTargetAtTime: (to: number, at: number) => turns.push({ to, at }),
  })
  const node = () => ({
    gain: param(),
    frequency: param(),
    delayTime: param(),
    Q: param(),
    connect() {},
  })
  const context = {
    currentTime: 0,
    createGain: node,
    createBiquadFilter: node,
    createDelay: node,
    createWaveShaper: node,
  }
  const door = {} as AudioNode
  const conductor = createConductor(
    context as unknown as BaseAudioContext,
    {} as Kit,
    { dry: door, hall: door },
  )
  const playFor = (seconds: number, score: Score | null) => {
    const end = context.currentTime + seconds
    while (context.currentTime < end) {
      context.currentTime += TURN_SECONDS
      conductor.play(score)
    }
  }
  return { context, playFor }
}

/** The phases that were played, one after the other, and how each began. */
const phases = () =>
  played.filter(
    ({ mood }, i) => i === 0 || mood.phase !== played[i - 1].mood.phase,
  )
const bars = (count: number) => count * STEPS * pieces.panes.pace

describe("the conductor", () => {
  it("holds its breath before it drops, and drops on the one", () => {
    const { playFor } = newBand()
    playFor(bars(1.4), calm)
    playFor(bars(3), fight)
    expect(phases().map(({ mood }) => mood.phase)).toEqual([
      "calm",
      "break",
      "drop",
    ])
    const [, pause, drop] = phases()
    expect(pause.left).toBeGreaterThan(0)
    expect(drop.step).toBe(0)
  })

  it("never leaves a gap, nor misses the beat", () => {
    const { playFor } = newBand()
    playFor(bars(1.3), calm)
    playFor(bars(2.7), fight)
    playFor(bars(2.2), won)
    playFor(bars(1), { ...won, piece: "undercroft", phase: "drop" })
    // Every other step swings, so only those between them are compared.
    const even = played.filter(({ step }) => step % 2 === 0)
    const starts = [...new Set(even.map(({ at }) => at))]
    const gaps = starts.slice(1).map((at, i) => at - starts[i])
    expect(Math.min(...gaps)).toBeGreaterThan(bars(1.9) / STEPS)
    expect(Math.max(...gaps)).toBeLessThan(bars(2.1) / STEPS)
  })

  it("opens up within a beat once the room is won", () => {
    const { playFor } = newBand()
    playFor(bars(2.6), fight)
    const { at } = played.at(-1)!
    playFor(bars(1), won)
    const bright = played.find(({ mood }) => mood.phase === "bright")!
    expect(bright.at - at).toBeLessThan(bars(0.3))
    expect(bright.step).toBe(0)
  })

  it("doesn't let go of a drop for a foe that is out of sight for a moment", () => {
    const { playFor } = newBand()
    playFor(bars(2), fight)
    playFor(bars(1), calm)
    expect(played.at(-1)?.mood.phase).toBe("drop")
    playFor(bars(6), calm)
    expect(played.at(-1)?.mood.phase).toBe("calm")
  })

  it("drops once more when the fight with the boss turns", () => {
    const { playFor } = newBand()
    const boss: Score = { ...fight, piece: "duel" }
    playFor(bars(5), boss)
    playFor(bars(5), { ...boss, turn: 1 })
    const [first, second] = phases().filter(({ mood }) => mood.phase === "drop")
    expect(first.mood.turn).toBe(0)
    expect(second.mood.turn).toBe(1)
  })

  it("begins no drop like the last one", () => {
    const { playFor } = newBand()
    for (let i = 0; i < 3; i += 1) {
      playFor(bars(2), fight)
      playFor(bars(2), won)
    }
    const drops = phases().filter(({ mood }) => mood.phase === "drop")
    expect(new Set(drops.map(({ bar }) => bar)).size).toBe(3)
  })

  it("falls apart with the hero, slower and slower, and is silent", () => {
    const { playFor } = newBand()
    playFor(bars(3), fight)
    playFor(bars(5), fallen)
    const last = played.filter(({ mood }) => mood.phase === "apart")
    const paces = last.map(({ pace }) => pace)
    expect(paces).toEqual([...paces].sort((a, b) => a - b))
    expect(paces.at(-1)).toBeGreaterThan(paces[0] * 1.5)
    const { length } = played
    playFor(bars(2), fallen)
    expect(played).toHaveLength(length)
    playFor(bars(1), { ...calm, piece: "pages" })
    expect(played.at(-1)?.piece).toBe("pages")
  })

  it("lets those of the title wake up one after the other", () => {
    const { playFor } = newBand()
    playFor(bars(20), { ...calm, piece: "daybreak", color: 1 })
    const awake = (bar: number) => {
      const inBar = played.filter(({ past }) => past >> 4 === bar)
      return new Set(inBar.map(({ part }) => part)).size
    }
    expect(awake(0)).toBeLessThan(awake(6))
    expect(awake(6)).toBeLessThan(awake(17))
  })

  it("falls silent at once", () => {
    const { context, playFor } = newBand()
    playFor(bars(1.2), calm)
    const { length } = played
    turns = []
    playFor(TURN_SECONDS / 2, null)
    expect(turns.length).toBeGreaterThan(0)
    for (const { to, at } of turns) {
      expect(to).toBe(0)
      expect(at).toBe(context.currentTime)
    }
    expect(played).toHaveLength(length)
  })
})
