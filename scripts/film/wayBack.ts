import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { clone } from "@/test/bot/clone"
import { comeIn, goBack, waysBack } from "@/test/sim/rooms/wayBack"
import { gameOf, type Scene } from "./stage"

/* The way back through rooms that are won, as `wayBack.ts` of the tests goes it. */

const through = (name: RoomName, from: number, to: number) => (): Scene => {
  const run = comeIn(name, "bellguard", from)
  const { at } = run
  const seen: Run[] = []
  goBack(run, to, waysBack(run, to).get(to) ?? [], undefined, (now) => {
    if (now.at === at) seen.push(clone(now))
  })
  return {
    game: gameOf(run),
    step(_, step) {
      Object.assign(run, seen[step])
    },
    steps: seen.length,
  }
}

export const wayBackFilms: Readonly<Record<string, () => Scene>> = {
  "way-back-cuckoo": through("cuckooStair", 1, 0),
  "way-back-run-on": through("runOn", 0, 1),
  "way-back-move-along": through("moveAlong", 1, 0),
}
