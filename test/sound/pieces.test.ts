import { describe, expect, it } from "vitest"
import { OVER } from "@/src/sound/music/hunted"
import { type Piece, pieces } from "@/src/sound/music"
import type { Line } from "@/src/sound/music/written"
import { lordPieces, type LordPiece } from "@/src/sound/music/lords"
import { pitchOf } from "@/src/sound/scale"
import { type GroupName, GROUPS } from "@/src/sound/strings/orchestra"

const LOWEST: Readonly<Record<GroupName, string>> = {
  violins: "G3",
  violin: "G3",
  violas: "C3",
  viola: "C3",
  celli: "C2",
  cello: "C2",
}
const GRAIN = 1e-6

/** Where others play beside the piece: a fight, and the hunter. */
const BESIDE: Partial<Record<GroupName, number>> = { celli: 3, violas: 2 }
const PLACES = ["quietFloor", "underRoof", "overRoofs", "whereWritten"] as const
const LORDS = Object.keys(lordPieces) as LordPiece[]
const isPlace = (name: string) => (PLACES as readonly string[]).includes(name)

describe.each([...PLACES, ...LORDS, "end"] as const)(
  "the piece %s",
  (piece) => {
    const { lines, deep, ground } = (pieces[piece] as Piece).music
    const all = Object.values<Line>(lines)

    it("has only notes that its players can reach", () => {
      for (const { group, notes } of all) {
        for (const [, note, , loud] of notes) {
          expect(pitchOf(note)).toBeGreaterThan(pitchOf(LOWEST[group]) * 0.99)
          expect(pitchOf(note)).toBeLessThan(pitchOf("F6"))
          expect(Math.max(...loud)).toBeLessThan(1.35)
        }
      }
      for (const [, note] of deep) expect(pitchOf(note)).toBeGreaterThan(35)
    })

    it("gives nobody two notes at once", () => {
      for (const { notes } of all) {
        for (const [i, [beat]] of notes.slice(1).entries()) {
          const [before, , beats] = notes[i]
          expect(beat).toBeGreaterThan(before + beats - GRAIN)
        }
      }
    })

    it("has no more going on than there are desks", () => {
      for (const name of Object.keys(GROUPS) as GroupName[]) {
        const notes = all
          .filter(({ group }) => group === name)
          .flatMap((line) => line.notes)
        // Only where one more begins there may be more than before.
        for (const beat of new Set(notes.map(([from]) => from))) {
          const now = notes.filter(
            ([from, , beats]) => from <= beat && from + beats > beat + GRAIN,
          )
          const beside = isPlace(piece) ? (BESIDE[name] ?? 0) : 0
          expect(now.length + beside).toBeLessThanOrEqual(GROUPS[name].desks)
        }
      }
    })

    it("stands on chords that the hunter knows", () => {
      for (const [, note] of ground) {
        expect(Object.keys(OVER)).toContain(note.slice(0, -1))
      }
    })
  },
)

describe.each(PLACES)("the music of the %s", (name) => {
  const { music, ways }: Piece = pieces[name]
  const secondsOf = (beats: number) => (beats * 60) / music.pace
  const legs = ways[0].legs.flatMap((leg) => ("rest" in leg ? [] : [leg]))

  it("goes on for three minutes and more, with silence in it", () => {
    const ends = Object.values<Line>(music.lines).flatMap(({ notes }) =>
      notes.map(([beat, , beats]) => beat + beats),
    )
    expect(secondsOf(Math.max(...ends))).toBeGreaterThan(180)
    expect(ways[0].legs.some((leg) => "rest" in leg)).toBe(true)
  })

  it("goes around its crest, which comes late", () => {
    const all = Object.values<Line>(music.lines).flatMap(({ notes, level }) =>
      notes.map(([beat, , , loud]) => ({
        beat,
        loud: Math.max(...loud) * level,
      })),
    )
    const crest = all.reduce((a, b) => (b.loud > a.loud ? b : a)).beat
    const last = Math.max(...all.map(({ beat }) => beat))
    expect(crest).toBeGreaterThan(last * 0.6)
    expect(legs.some(({ from, to }) => crest >= from && crest < to)).toBe(false)
  })
})

describe.each(LORDS)("the fight to %s", (name) => {
  const { music, ways, bar, ends }: Piece = pieces[name]
  it("has more than a minute of its own for each part, in whole bars", () => {
    expect(ways).toHaveLength(3)
    for (const { legs } of ways) {
      const spans = legs.flatMap((leg) => ("rest" in leg ? [] : [leg]))
      const beats = spans.reduce((sum, { from, to }) => sum + to - from, 0)
      expect((beats * 60) / music.pace).toBeGreaterThan(60)
      for (const { from, to } of spans) {
        expect(from % bar!).toBe(0)
        expect((to - from) % bar!).toBe(0)
      }
    }
  })

  it("has a short end for a win, and for a fall", () => {
    for (const end of Object.values(ends!)) {
      if ("rest" in end) throw new Error("It is silent")
      const seconds = ((end.to - end.from) * 60) / music.pace
      expect(seconds).toBeGreaterThan(3)
      expect(seconds).toBeLessThan(13)
    }
  })
})

it("gives each lord a color that no other has", () => {
  const sounds = LORDS.map((name) => {
    const { pace, far, lines }: Piece["music"] = pieces[name].music
    const { solo, edge, low, shadow }: Partial<Record<string, Line>> = lines
    const who = [solo, edge, shadow].map((line) => line?.group)
    const [, , held, , how] = low!.notes[0]
    return JSON.stringify([Object.keys(lines), who, pace, far, held, how])
  })
  expect(new Set(sounds).size).toBe(LORDS.length)
})
