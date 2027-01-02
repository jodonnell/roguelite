import { beforeEach, describe, expect, it, vi } from "vitest"
import { lordPieces, type LordPiece } from "@/src/sound/music/lords"
import { type Piece, type PieceName, pieces } from "@/src/sound/music"
import { createConductor } from "@/src/sound/music/conductor"
import type { Score } from "@/src/sound/music/score"
import type { Strings } from "@/src/sound/strings"
import type { Note } from "@/src/sound/strings/player"

type Played = { line: string; group: string } & Note

const heard = vi.hoisted(() => ({
  notes: [] as unknown[],
  lifts: [] as { at: number; seconds: number; spares: readonly string[] }[],
}))
const notes = heard.notes as Played[]

vi.mock("@/src/sound/music/stage", () => ({
  createStage: () => ({
    play: (group: string, line: string, note: Note) =>
      heard.notes.push({ group, line, ...note }),
    lift: (at: number, seconds: number, spares: readonly string[] = []) =>
      heard.lifts.push({ at, seconds, spares }),
    hum() {},
    turn() {},
    paint() {},
    carve() {},
  }),
}))

beforeEach(() => {
  heard.notes.length = 0
  heard.lifts.length = 0
})

const castle: Score = { piece: "castle", part: 0, weight: 0, color: 0 }
const boss: Score = { ...castle, piece: "tollcrab" }
const TURN_SECONDS = 0.05
/** One of each piece: what changes with the color has nothing to do with the way through it. */
const LORDS = ["tollcrab", "bridegone"] as const satisfies LordPiece[]

const newBand = () => {
  const context = { currentTime: 0 }
  const conductor = createConductor(
    context as unknown as BaseAudioContext,
    {} as Strings,
    {} as AudioNode,
  )
  const playFor = (seconds: number, score: Score | null) => {
    const from = notes.length
    for (let gone = 0; gone < seconds; gone += TURN_SECONDS) {
      context.currentTime += TURN_SECONDS
      conductor.play(score)
    }
    return notes.slice(from)
  }
  return { context, playFor, tell: conductor.tell }
}
/** The seconds that a leg of a piece takes, about. */
const secondsOf = (name: PieceName, leg: number) => {
  const { ways, music }: Piece = pieces[name]
  const one = ways[0].legs[leg]
  return (("rest" in one ? one.rest : one.to - one.from) * 60) / music.pace
}
const isWeight = ({ line }: Played) => line === "weight"
const loudest = (played: readonly Played[]) =>
  Math.max(0, ...played.flatMap(({ loud }) => loud))
const linesIn = (played: readonly Played[]) =>
  new Set(played.map(({ line }) => line))

describe("the conductor", () => {
  it("goes on where it was when a fight begins and ends", () => {
    const seconds = secondsOf("castle", 0) + secondsOf("castle", 1)
    newBand().playFor(seconds, castle)
    const undisturbed = notes.map(({ pitch }) => pitch)
    notes.length = 0

    const { playFor } = newBand()
    for (const weight of [0, 0.6, 0]) {
      playFor(seconds / 3, { ...castle, weight })
    }
    const tune = notes.filter((one) => !isWeight(one))
    expect(tune.map(({ pitch }) => pitch)).toEqual(undisturbed)
    expect(heard.lifts).toHaveLength(0)
  })

  it("puts low voices under a fight at once, and takes them away after it", () => {
    const { playFor } = newBand()
    expect(playFor(12, castle).some(isWeight)).toBe(false)
    const fight = { ...castle, weight: 0.6 }
    const low = playFor(2, fight).filter(isWeight)
    expect(low.length).toBeGreaterThan(0)
    const full = loudest(playFor(8, fight).filter(isWeight))
    playFor(4, castle)
    const less = loudest(playFor(4, castle).filter(isWeight))
    expect(less).toBeLessThan(full)
    playFor(20, castle)
    expect(playFor(10, castle).some(isWeight)).toBe(false)
  })

  it("has the hunter creep in under the piece, which goes on as it was", () => {
    const seconds = secondsOf("castle", 0) + secondsOf("castle", 1)
    newBand().playFor(seconds, castle)
    const undisturbed = notes.map(({ pitch }) => pitch)
    notes.length = 0

    const { playFor } = newBand()
    for (const hunts of [0, 0.6, 0]) {
      const hunted = { looms: hunts > 0 ? 1 : 0, hunts }
      playFor(seconds / 3, { ...castle, hunted })
    }
    const isIts = ({ line }: Played) => line.startsWith("hunter")
    expect(notes.some(isIts)).toBe(true)
    const tune = notes.filter((one) => !isIts(one))
    expect(tune.map(({ pitch }) => pitch)).toEqual(undisturbed)
    expect(heard.lifts).toHaveLength(0)
  })

  it("weighs on a fight also where the piece is silent", () => {
    const { playFor } = newBand()
    const rest = pieces.castle.ways[0].legs.findIndex((leg) => "rest" in leg)
    for (let leg = 0; leg < rest; leg += 1) {
      playFor(secondsOf("castle", leg), castle)
    }
    playFor(4, castle)
    expect(playFor(10, castle)).toHaveLength(0)
    expect(playFor(5, { ...castle, weight: 0.6 }).some(isWeight)).toBe(true)
  })

  it("hands over to the deeper piece only between two legs", () => {
    const { playFor } = newBand()
    playFor(secondsOf("castle", 0) / 2, castle)
    const deeper = { ...castle, piece: "deeper" } as const
    const own = Object.keys(pieces.castle.music.lines)
    const rest = playFor(secondsOf("castle", 0) / 2 - 4, deeper)
    for (const line of linesIn(rest)) expect(own).toContain(line)
    expect(heard.lifts).toHaveLength(0)
    playFor(12, deeper)
    expect(linesIn(notes)).toContain("violas")
  })

  it.each(["deeper", "cameHome", "pages", "quietFloor"] as const)(
    "lets what was before fade before the %s begins",
    (piece) => {
      const { playFor } = newBand()
      playFor(10, castle)
      playFor(60, { ...castle, piece })
      const [{ at, seconds }] = heard.lifts
      const next = notes.filter((one) => one.at >= at)
      expect(next.length).toBeGreaterThan(0)
      expect(next[0].at).toBeGreaterThan(at + seconds)
    },
  )

  it("has a fight and the hunter go on while one piece follows another", () => {
    const { playFor } = newBand()
    const hunted = { looms: 1, hunts: 1 }
    const fight = { ...castle, weight: 1, hunted }
    playFor(20, fight)
    playFor(8, { ...fight, piece: "quietFloor" })
    const [{ at, seconds, spares }] = heard.lifts
    const meanwhile = linesIn(
      notes.filter((one) => one.at > at && one.at < at + seconds),
    )
    expect(meanwhile).toContain("weight")
    expect(meanwhile).toContain("hunter")
    for (const line of meanwhile) expect(spares).toContain(line)
  })

  it("is as heavy in a fight however loudly the piece is played", () => {
    const { playFor } = newBand()
    const levels = pieces.castle.ways[0].legs.slice(0, 5).map((leg, i) => {
      const loud = "rest" in leg ? 1 : leg.loud
      const played = playFor(secondsOf("castle", i), { ...castle, weight: 1 })
      return loud * played.filter(isWeight).at(-1)!.level!
    })
    expect(Math.max(...levels)).toBeLessThan(Math.min(...levels) * 1.1)
  })

  it("is silent until a lord stirs, and then begins at once", () => {
    const { playFor } = newBand()
    playFor(20, castle)
    const before = notes.length
    playFor(6, { ...boss, isStill: true })
    expect(notes).toHaveLength(before)
    expect(playFor(2, { ...boss, weight: 0.65 }).length).toBeGreaterThan(0)
    // It has begun, and doesn't stop if the lord stands still for a moment.
    expect(playFor(5, { ...boss, isStill: true }).length).toBeGreaterThan(0)
    expect(heard.lifts).toHaveLength(1)
  })

  it("is silent after the end of a fight, until the hall is left", () => {
    const { playFor } = newBand()
    playFor(20, boss)
    const won: Score = { ...castle, closes: true, isStill: true }
    expect(playFor(16, won).length).toBeGreaterThan(0)
    expect(playFor(20, won)).toHaveLength(0)
    expect(playFor(20, castle).length).toBeGreaterThan(0)
  })

  it.each([
    "castle",
    "quietFloor",
    "underRoof",
    "overRoofs",
    "whereWritten",
  ] as const)("rises once in the %s, in the room before its lord", (piece) => {
    const { playFor } = newBand()
    const { ways }: Piece = pieces[piece]
    const place = { ...castle, piece }
    const effort = (played: readonly Played[]) =>
      Math.max(0, ...played.map(({ loud }) => Math.max(...loud)))
    const usual = effort(playFor(300, place))
    const rises = effort(playFor(50, { ...place, part: 1 }))
    expect(rises).toBeGreaterThan(usual * 1.2)
    // Then it goes on as before, also in there.
    playFor(20, { ...place, part: 1 })
    expect(effort(playFor(600, { ...place, part: 1 }))).toBeLessThan(
      rises * 0.9,
    )
    expect(ways).toHaveLength(2)
    // And the next heir hears it from the beginning.
    playFor(3, null)
    expect(effort(playFor(40, place))).toBeLessThan(rises * 0.9)
  })

  it("breaks off for the boss at once", () => {
    const { playFor, context } = newBand()
    playFor(10, castle)
    const before = context.currentTime
    playFor(1, boss)
    expect(heard.lifts).toHaveLength(1)
    expect(heard.lifts[0].at).toBeLessThan(before + 1.5)
  })

  it.each(LORDS)("gets louder with each part of the fight to %s", (piece) => {
    const { playFor } = newBand()
    const parts = [0, 1, 2].map((part) =>
      loudest(playFor(40, { ...boss, piece, part })),
    )
    expect(parts[1]).toBeGreaterThan(parts[0])
    expect(parts[2]).toBeGreaterThan(parts[1])
  })

  it("has somebody else sing at the next try against the same lord", () => {
    const { playFor } = newBand()
    const tries = [0, 1, 2].map(() => {
      const played = playFor(12, boss)
      playFor(3, null)
      return played
    })
    const singers = tries.map(
      (played) => played.find(({ line }) => line === "solo")?.group,
    )
    const { solo } = lordPieces.tollcrab.music.lines
    const other = lordPieces.tollcrab.swaps.solo.group
    expect(singers).toEqual([solo.group, other, solo.group])
  })

  it.each([
    "pages",
    "home",
    "cameHome",
    "castle",
    "deeper",
    "quietFloor",
    "underRoof",
    "overRoofs",
    "whereWritten",
  ] as const)(
    "never gets as loud in the %s, however long that lasts",
    (piece) => {
      const crest = loudest(newBand().playFor(60, { ...boss, part: 2 }))
      notes.length = 0
      const all = newBand().playFor(900, { ...castle, piece })
      expect(all.length).toBeGreaterThan(50)
      expect(loudest(all)).toBeLessThan(crest * 0.75)
    },
  )

  it("goes on in the castle of the next heir after what was heard before", () => {
    const { playFor } = newBand()
    const first = playFor(secondsOf("castle", 0) / 2, castle)
    playFor(3, null)
    const second = playFor(secondsOf("castle", 1), castle)
    expect(second[0].at).toBeGreaterThan(first.at(-1)!.at)
    expect(linesIn(second)).toContain("viola")
    const inFirst = first.map(({ pitch }) => pitch)
    expect(second.map(({ pitch }) => pitch)).not.toEqual(inFirst)
  })

  it("has others play it the second time around", () => {
    const { playFor } = newBand()
    const once = pieces.castle.ways[0].legs.reduce(
      (sum, _, leg) => sum + secondsOf("castle", leg),
      0,
    )
    const groups = [0, 1].map(
      () => new Set(playFor(once, castle).map(({ group }) => group)),
    )
    expect(groups[0]).toContain("violin")
    expect(groups[1]).not.toContain("violin")
  })

  it("falls silent at once", () => {
    const { playFor, context } = newBand()
    playFor(10, castle)
    const now = context.currentTime
    expect(playFor(5, null)).toHaveLength(0)
    expect(heard.lifts).toHaveLength(1)
    expect(heard.lifts[0].at).toBeCloseTo(now + TURN_SECONDS)
  })

  it("asks nobody for a note in the past, also after the page was slow", () => {
    const { playFor, context } = newBand()
    playFor(20, castle)
    context.currentTime += 5
    const now = context.currentTime
    for (const { at } of playFor(20, castle)) expect(at).toBeGreaterThan(now)
  })
})

describe.each(LORDS)("the conductor in a fight to %s", (name) => {
  const { music, bar, ends }: Piece = pieces[name]
  const beat = 60 / music.pace
  const fight: Score = { ...castle, piece: name }
  const next: Score = { ...castle, closes: true }
  const secondsOfEnd = (end: "win" | "fall") => {
    const leg = ends![end]
    return "rest" in leg ? 0 : (leg.to - leg.from) * beat
  }
  const own = new Set(Object.keys(pieces.castle.music.lines))
  const isNext = ({ line, seconds }: Played) => own.has(line) && seconds > 12

  it("goes on for as long as it takes", () => {
    const { playFor } = newBand()
    playFor(240, fight)
    const late = playFor(8, fight)
    expect(late.length).toBeGreaterThan(8)
    expect(heard.lifts).toHaveLength(0)
  })

  it("goes on to the next part at the end of a bar", () => {
    const { playFor } = newBand()
    const [{ at: first }] = playFor(bar! * beat * 2.4, fight)
    playFor(bar! * beat * 1.2, { ...fight, part: 1 })
    expect(heard.lifts).toHaveLength(1)
    const bars = (heard.lifts[0].at - first) / (bar! * beat)
    expect(Math.abs(bars - Math.round(bars))).toBeLessThan(0.1)
  })

  it("comes to its end when it is won, before anything else is played", () => {
    const { playFor } = newBand()
    playFor(20, fight)
    const end = playFor(secondsOfEnd("win") - 1, next)
    expect(end.length).toBeGreaterThan(0)
    expect(end.some(isNext)).toBe(false)
    // It is lifted once for the end, and nothing of that is cut.
    playFor(20, next)
    expect(heard.lifts).toHaveLength(1)
    expect(notes.length).toBeGreaterThan(0)
    expect(playFor(30, next).length).toBeGreaterThan(0)
  })

  it("comes to another end when the hero falls, and is silent then", () => {
    const { playFor } = newBand()
    playFor(20, fight)
    const fallen: Score = { ...fight, hasFallen: true }
    // The end begins with a beat.
    expect(playFor(3 + beat, fallen).length).toBeGreaterThan(0)
    playFor(secondsOfEnd("fall"), fallen)
    expect(playFor(10, fallen)).toHaveLength(0)
    expect(playFor(20, { ...castle, piece: "pages" }).length).toBeGreaterThan(0)
    expect(heard.lifts).toHaveLength(1)
  })

  it("breaks off when the game is left", () => {
    const { playFor } = newBand()
    playFor(20, fight)
    playFor(3, { ...castle, piece: "pages" })
    expect(heard.lifts).toHaveLength(1)
    expect(playFor(8, { ...castle, piece: "pages" }).length).toBeGreaterThan(0)
  })
})

describe("revenge", () => {
  const isSung = ({ line }: Played) => line.startsWith("revenge")
  it("is sung at once, and climbs", () => {
    const { context, playFor, tell } = newBand()
    playFor(10, boss)
    tell("avenged")
    const sung = notes.filter(isSung)
    const violin = sung.filter(({ group }) => group === "violin")
    expect(sung[0].at - context.currentTime).toBeLessThan(0.05)
    expect(violin.map(({ pitch }) => pitch)).toEqual(
      violin.map(({ pitch }) => pitch).toSorted((a, b) => a - b),
    )
  })

  it("isn't sung where no music is, or if nothing is decided", () => {
    const { playFor, tell } = newBand()
    tell("avenged")
    playFor(10, boss)
    tell("comes")
    expect(notes.filter(isSung)).toEqual([])
  })
})
