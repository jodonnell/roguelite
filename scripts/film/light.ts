import type { RoomName } from "@/src/sim/rooms"
import { alone, inRoom, put, type Scene, strikeAt } from "./stage"

/*
 * The light of each area, for `npm run film light`: a fight, and then the last foe falls
 * and the room comes alight.
 */

const BLOW = 40
const PAINT_MS = 25_000

const area = (room: RoomName, column: number, floor: number, part: number) =>
  inRoom({
    room,
    column,
    floor,
    part,
    steps: 260,
    press: strikeAt(BLOW),
    stage: (run) => {
      alone(run)
      put(run, "biter", { away: 2 })
    },
  })

/** What hangs nearest to the eye is painted last, so this waits for it. */
const near = (...place: Parameters<typeof area>) => ({
  ...area(...place),
  paints: PAINT_MS,
})

export const lightFilms: Readonly<Record<string, () => Scene>> = {
  "light-1-kitchen": () => area("giantTable", 30, 34, 0),
  "light-2-quiet": () => area("bookStairs", 36, 34, 1),
  "light-3-roof": () => area("atticBeams", 38, 16, 2),
  "light-4-roofs": () => area("twoStairs", 20, 34, 3),
  "light-4-outside": () => area("vaneRoof", 31, 12, 3),
  // What hangs nearest to the eye
  "light-near-1": () => near("giantTable", 46, 7, 0),
  "light-near-2": () => near("bookStairs", 18, 6, 1),
  "light-near-3": () => near("threeLofts", 15, 11, 2),
  "light-near-4": () => near("twoStairs", 15, 7, 3),
  "light-near-5": () => near("tornDays", 15, 4, 4),
  "light-5-written": () => area("tornDays", 5, 34, 4),
}
