import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import { play } from "../play"
import { comeIn, getThrough } from "./getThrough"

const HEROES = Object.keys(heroes) as HeroName[]
const TRAP_ROOMS = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "trap",
)

/** Whether there is a chest or a trove to take in it, or a riddle to solve. */
const errandIn = (name: RoomName) => {
  const { picture, traps = [] }: RoomTemplate = rooms[name]
  if (/[$*]/.test(picture)) return "take"
  return traps.some(({ kind }) => kind === "choir") ? "solve" : null
}

/** The search takes a while, so each of this many files has its share of the rooms. */
const FILES = 4

/**
 * Tests that each hero gets through the rooms for this file, from 0 on, without being
 * hurt. The files run at once.
 */
export const testUnhurt = (file: number) =>
  describe.each(TRAP_ROOMS.filter((_, i) => i % FILES === file))(
    "the trap room %s",
    (name) => {
      const { doors } = readPicture(rooms[name])

      it("does no harm to who waits where they came in", () => {
        doors.forEach((_, by) => {
          const run = comeIn(name, "foxglove", by)
          play(run, {}, 90)
          const { traps } = run.rooms[run.at]
          for (const { box, kind } of traps) {
            expect(overlaps(box, boxOf(run.hero)), `${kind}, ${by}`).toBe(false)
          }
          const events = play(run, {}, 600)
          expect(events.some(({ type }) => type === "heroHurt")).toBe(false)
        })
      })

      describe.each(HEROES)("lets the %s", (hero) => {
        it("out by any door unhurt", () => {
          doors.forEach((_, out) => {
            const by = (out + 1) % doors.length
            const way = getThrough(name, hero, { by, out })
            expect(way, `from ${by} to ${out}`).not.toBeNull()
          })
        })

        const errand = errandIn(name)
        it.runIf(errand)("out with what it has, unhurt", () => {
          const errands = [errand!, "leave"] as const
          expect(
            getThrough(name, hero, { by: 0, out: 1 }, errands),
          ).not.toBeNull()
        })
      })
    },
  )
