import type { Music } from "../written"
import { allOfThem } from "./allOfThem"
import { heels } from "./heels"
import { oneNote } from "./oneNote"
import { overRoofs } from "./overRoofs"
import { quietFloor } from "./quietFloor"
import { stairs } from "./stairs"
import { underRoof } from "./underRoof"
import { whereWritten } from "./whereWritten"

/*
 * Pieces to choose from, which the game doesn't play yet: nothing in the game may import this, or
 * the download grows. `npm run sounds sketches` makes them, to be listened to. One that is
 * chosen moves up a folder, and gets its ways in `../index.ts`.
 */
export const sketches = {
  "lord-1-stairs": stairs,
  "lord-2-heels": heels,
  "lord-3-one-note": oneNote,
  "place-2-quiet-floor": quietFloor,
  "place-3-under-the-roof": underRoof,
  "place-4-over-the-roofs": overRoofs,
  "place-5-where-it-is-written": whereWritten,
  "end-all-of-them": allOfThem,
} as const satisfies Readonly<Record<string, Music>>
