import type { RoomName } from "@/src/sim/rooms"
import { alone, inRoom, put, type Scene, strikeAt } from "./stage"

/*
 * The light of each area, for `npm run film light`: a fight, and then the last foe falls
 * and the room comes alight.
 */

const BLOW = 40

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

export const lightFilms: Readonly<Record<string, () => Scene>> = {
  "light-1-kitchen": () => area("giantTable", 30, 34, 0),
  "light-2-quiet": () => area("bookStairs", 36, 34, 1),
  "light-3-roof": () => area("atticBeams", 38, 16, 2),
  "light-4-roofs": () => area("twoStairs", 20, 34, 3),
  "light-5-written": () => area("tornDays", 5, 34, 4),
}
