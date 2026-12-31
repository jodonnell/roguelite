import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import type { Scene } from "./scenes"

/*
 * The bellguard with each of the finds that only he is offered, among foes that are awake.
 */

type Take = Readonly<{
  stage: (run: Run) => void
  press: (at: number, run: Run) => Partial<Input>
  steps: number
}>
type Tools = Readonly<{
  inRoom: (take: Take) => Scene
  alone: (run: Run) => void
  put: (
    run: Run,
    kind: FoeName,
    where: { away: number; health: number },
  ) => unknown
}>

const FOES: readonly (readonly [FoeName, number])[] = [
  ["sloshpot", 4],
  ["biter", 6],
  ["puddlewick", 8],
  ["sloshpot", -5],
]

export const filmsOfBell = ({ inRoom, alone, put }: Tools) => {
  const film =
    (finds: readonly FindName[], press: Take["press"], steps: number) => () =>
      inRoom({
        stage(run) {
          alone(run)
          for (const [kind, away] of FOES) put(run, kind, { away, health: 60 })
          for (const find of finds) giveFind(run, find)
        },
        press,
        steps,
      })
  /** Now and then the key is held for so long. */
  const holds = (at: number, every: number, long: number) => ({
    spell: at > 10 && at % every < long,
  })
  return {
    "bell-butter": film(["hotButter"], (at) => holds(at, 110, 74), 260),
    "bell-sister": film(
      ["olderSister"],
      (at) => ({
        spell: at === 12,
        right: at > 40 && at < 43,
        attack: at > 34 && at % 22 < 3,
      }),
      260,
    ),
    "bell-clapper": film(
      ["unhurriedClapper"],
      (at) => holds(at, 190, 150),
      300,
    ),
    /** The last of a room falls, and he takes a bow. */
    "bell-bow": () =>
      inRoom({
        stage(run) {
          alone(run)
          put(run, "sloshpot", { away: 2, health: 1 })
        },
        press: (at) => ({ attack: at === 6 }),
        steps: 150,
      }),
    "bell-all": film(
      ["hotButter", "olderSister", "unhurriedClapper"],
      (at) => holds(at, 130, 90),
      300,
    ),
  }
}
