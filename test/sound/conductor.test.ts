import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { type PieceName, pieces } from "@/src/sound/music"
import { createConductor } from "@/src/sound/music/conductor"
import type { Kit } from "@/src/sound/music/kit"
import {
  APART_STEPS,
  type Moment,
  type Piece,
  STEPS,
} from "@/src/sound/music/piece"
import type { Score } from "@/src/sound/music/score"
import type { Strings } from "@/src/sound/strings"
import { GROUP_NAMES } from "@/src/sound/strings/orchestra"

type Played = Moment & { piece: PieceName; part: string; at: number }

const names = Object.keys(pieces) as PieceName[]
const plain = { force: 0, color: 0, turn: 0 }
const calm: Score = { piece: "ashes", phase: "calm", ...plain }
const fight: Score = { ...calm, phase: "fight", force: 0.5 }
const won: Score = { ...calm, phase: "won", color: 1 }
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
      vi.spyOn(part, "play").mockImplementation((_, at, moment) => {
        played.push({ ...moment, piece, part: part.name, at })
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
    pan: param(),
    connect() {},
  })
  const context = {
    currentTime: 0,
    createGain: node,
    createBiquadFilter: node,
    createDelay: node,
    createStereoPanner: node,
    sampleRate: 100,
    createBuffer: () => ({ getChannelData: () => new Float32Array(200) }),
  }
  const door = {} as AudioNode
  const groups = Object.fromEntries(GROUP_NAMES.map((name) => [name, node()]))
  const conductor = createConductor(
    context as unknown as BaseAudioContext,
    {} as Kit,
    { tell() {}, groups } as unknown as Strings,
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
const bars = (count: number) => count * STEPS * pieces.ashes.pace

describe("the conductor", () => {
  it("goes into a fight within a beat, and no faster than before", () => {
    const { playFor } = newBand()
    playFor(bars(1.4), calm)
    const { at } = played.at(-1)!
    playFor(bars(3), fight)
    const [quiet, loud] = phases()
    expect([quiet, loud].map(({ mood }) => mood.phase)).toEqual([
      "calm",
      "fight",
    ])
    expect(loud.at - at).toBeLessThan(bars(0.3))
    expect(loud.step).toBe(0)
    expect(played.at(-1)?.pace).toBeGreaterThan(quiet.pace * 0.95)
  })

  it("never leaves a gap, nor hurries or drags by much", () => {
    const { playFor } = newBand()
    playFor(bars(1.3), calm)
    playFor(bars(2.7), fight)
    playFor(bars(2.2), won)
    playFor(bars(1), { ...won, piece: "ashes", phase: "fight" })
    const starts = [...new Set(played.map(({ at }) => at))]
    const gaps = starts.slice(1).map((at, i) => at - starts[i])
    expect(Math.min(...gaps)).toBeGreaterThan(bars(0.9) / STEPS)
    expect(Math.max(...gaps)).toBeLessThan(bars(1.1) / STEPS)
  })

  it("opens up within a beat once the room is won", () => {
    const { playFor } = newBand()
    playFor(bars(2.6), fight)
    const { at } = played.at(-1)!
    playFor(bars(1), won)
    const bright = played.find(({ mood }) => mood.phase === "won")!
    expect(bright.at - at).toBeLessThan(bars(0.3))
    expect(bright.step).toBe(0)
  })

  it("doesn't let go of a fight for a foe that is out of sight for a moment", () => {
    const { playFor } = newBand()
    playFor(bars(0.5), fight)
    playFor(bars(1), calm)
    expect(played.at(-1)?.mood.phase).toBe("fight")
    playFor(bars(6), calm)
    expect(played.at(-1)?.mood.phase).toBe("calm")
  })

  it("begins anew when the fight with the boss turns", () => {
    const { playFor } = newBand()
    const boss: Score = { ...fight, piece: "duel" }
    playFor(bars(5), boss)
    playFor(bars(5), { ...boss, turn: 1 })
    const begins = played.filter(({ mood, past }) => {
      return mood.phase === "fight" && past === 0
    })
    expect(new Set(begins.map(({ mood }) => mood.turn))).toEqual(
      new Set([0, 1]),
    )
  })

  it("begins no fight like the last one", () => {
    const { playFor } = newBand()
    for (let i = 0; i < 2; i += 1) {
      playFor(bars(2), fight)
      playFor(bars(2), won)
    }
    const [one, other] = phases().filter(({ mood }) => mood.phase === "fight")
    expect(one.bar).not.toBe(other.bar)
  })

  it("ends a fight in another way than it greets who walks into a won room", () => {
    const { playFor } = newBand()
    playFor(bars(1), calm)
    playFor(bars(1), won)
    playFor(bars(2), fight)
    playFor(bars(1), won)
    const [later, atOnce] = phases().filter(({ mood }) => mood.phase === "won")
    expect(later.bar).toBeGreaterThan(atOnce.bar)
  })

  it("says its last words slower and slower, and is silent", () => {
    const { playFor } = newBand()
    playFor(bars(3), fight)
    playFor(bars(3), fallen)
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

  it("finishes its last words even if a page is opened before that", () => {
    const { playFor } = newBand()
    playFor(bars(2), fight)
    playFor(bars(0.4), fallen)
    playFor(bars(4), { ...calm, piece: "pages" })
    const last = played.filter(({ mood }) => mood.phase === "apart")
    expect(new Set(last.map(({ past }) => past)).size).toBe(APART_STEPS)
    expect(played.at(-1)?.piece).toBe("pages")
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
