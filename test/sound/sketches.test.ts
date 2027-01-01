import { describe, expect, it } from "vitest"
import { OVER } from "@/src/sound/music/hunted"
import { sketches } from "@/src/sound/music/sketches"
import type { Line, Music } from "@/src/sound/music/written"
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

describe.each(Object.entries<Music>(sketches))(
  "the sketch %s",
  (_, { lines, deep, ground }) => {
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
        for (const [beat] of notes) {
          const now = notes.filter(
            ([from, , beats]) => from <= beat && from + beats > beat + GRAIN,
          )
          expect(now.length).toBeLessThanOrEqual(GROUPS[name].desks)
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
