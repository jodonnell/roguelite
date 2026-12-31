import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { type PieceName, pieces } from "@/src/sound/music"
import { createConductor } from "@/src/sound/music/conductor"
import { BEATS, type Piece } from "@/src/sound/music/piece"
import type { Score } from "@/src/sound/music/score"

type Beat = { name: PieceName; part: number; at: number; beat: number }

const names = Object.keys(pieces) as PieceName[]
const castle: Score = { piece: "castle", feeling: 0 }
const TURN_SECONDS = 0.05

let beats: Beat[]
/** What is wanted of a gain, and when, in the order in which it was asked. */
let turns: { to: number; at: number }[]

beforeEach(() => {
  beats = []
  turns = []
  for (const name of names) {
    const { parts }: Piece = pieces[name]
    parts.forEach((part, i) => {
      vi.spyOn(part, "play").mockImplementation(({ at }, { beat }) => {
        beats.push({ name, part: i, at, beat })
      })
    })
  }
})
afterEach(() => vi.restoreAllMocks())

const newBand = () => {
  const context = {
    currentTime: 0,
    createGain: () => ({
      gain: {
        value: 0,
        cancelScheduledValues() {},
        setTargetAtTime: (to: number, at: number) => turns.push({ to, at }),
      },
      connect() {},
    }),
  }
  const conductor = createConductor(
    context as unknown as BaseAudioContext,
    {} as AudioNode,
  )
  const playUntil = (isDone: () => boolean, score: Score | null) => {
    for (let i = 0; i < 1000 && !isDone(); i += 1) {
      context.currentTime += TURN_SECONDS
      conductor.play(score)
    }
    expect(isDone()).toBe(true)
  }
  return { context, playUntil }
}
const midBar = () => beats.at(-1)?.beat === 3

describe("the conductor", () => {
  it("plays a bar to its end before another piece begins", () => {
    const { playUntil } = newBand()
    playUntil(midBar, castle)
    playUntil(() => beats.some(({ name }) => name === "boss"), {
      piece: "boss",
      feeling: 0,
    })
    const first = beats.findIndex(({ name }) => name === "boss")
    expect(beats[first].beat).toBe(0)
    expect(beats[first - 1].beat).toBe(BEATS - 1)
    // There is no gap between the two.
    const { at } = beats[first - 1]
    expect(beats[first].at).toBeCloseTo(at + pieces.castle.pace)
  })

  it("lets others play along from the next bar on", () => {
    const { playUntil } = newBand()
    playUntil(midBar, castle)
    const before = beats.length
    const alone = new Set(beats.map(({ part }) => part))
    const joined = () => beats.slice(before).find((one) => !alone.has(one.part))
    playUntil(() => !!joined(), { ...castle, feeling: 1 })
    expect(joined()?.beat).toBe(0)
  })

  it("goes faster each time the boss cracks", () => {
    const { playUntil } = newBand()
    /** How long the beats of a bar last with so much of its health gone. */
    const paceAt = (feeling: number) => {
      const { length } = beats
      const barsLater = () => beats.length > length && lastBar().length > 6
      const lastBar = () => {
        const drums = beats.slice(length).filter(({ part }) => part === 0)
        return drums.slice(drums.findLastIndex(({ beat }) => beat === 0))
      }
      playUntil(barsLater, { piece: "boss", feeling })
      const [first, second] = lastBar()
      return second.at - first.at
    }
    const paces = [0.1, 0.5, 0.9].map(paceAt)
    expect(paces[1]).toBeLessThan(paces[0])
    expect(paces[2]).toBeLessThan(paces[1])
  })

  it("lets those of the title wake up one after the other", () => {
    const { playUntil } = newBand()
    const awake = (bar: number) => {
      const starts = beats.filter(({ part, beat }) => part === 1 && beat === 0)
      const at = starts[bar]?.at
      return beats.filter((one) => one.at === at).length
    }
    playUntil(() => awake(5) > 0 && midBar(), { piece: "daybreak", feeling: 1 })
    expect(awake(0)).toBeLessThan(awake(2))
    expect(awake(2)).toBeLessThan(awake(4))
    expect(awake(4)).toBe(pieces.daybreak.parts.length)
  })

  it("falls silent at once", () => {
    const { context, playUntil } = newBand()
    playUntil(midBar, castle)
    const { length } = beats
    turns = []
    playUntil(() => turns.length > 0, null)
    for (const { to, at } of turns) {
      expect(to).toBe(0)
      expect(at).toBe(context.currentTime)
    }
    expect(beats).toHaveLength(length)
  })
})
