import { enterRoom } from "@/src/sim/doors"
import { stepRun } from "@/src/sim/run"
import { FIRST_VISIT, visitorsFor } from "@/src/sim/visitor"
import { newRun } from "../../test/sim/play"
import { gameOf, type Scene } from "./stage"

/* Who is on a visit from the next part of the castle, seen by whoever comes by. */

const visitIn = (part: number, more: number) => (): Scene => {
  const run = newRun({ seed: 3, part, last: 4, gone: FIRST_VISIT + more })
  const at = run.rooms.findIndex(({ visitor }) => visitor)
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  const { hero, rooms } = run
  const [foe] = rooms[at].foes
  const trunk = rooms[at].props.find(({ kind }) => kind === "trunk")
  if (!trunk) throw new Error("Nobody is on a visit")
  // Across from the trunk, and as far off as one sees it first.
  const way = Math.sign(foe.x - trunk.x)
  Object.assign(hero, { x: foe.x + way * 380, y: trunk.y, facing: -way })
  Object.assign(hero, { wasX: hero.x, wasY: hero.y, safeSteps: 1e6 })
  return {
    game: gameOf(run),
    steps: 90,
    step: (buttons) => stepRun(run, buttons),
  }
}

export const visitorFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    [0, 1, 2, 3].flatMap((part) =>
      visitorsFor(part).map((name, i) => [
        `visitor-${part}-${name}`,
        visitIn(part, i),
      ]),
    ),
  )
