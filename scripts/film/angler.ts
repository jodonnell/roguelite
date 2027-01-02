import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { fightsOf } from "./doorward"
import { alone, inRoom, put, type Scene } from "./stage"

/** From this step on, for so many steps, these keys are held. */
type Beat = readonly [from: number, steps: number, ...keys: (keyof Input)[]]

const pressing = (beats: readonly Beat[]) => (at: number) =>
  Object.fromEntries(
    beats
      .filter(([from, steps]) => at >= from && at < from + steps)
      .flatMap(([, , ...keys]) => keys.map((key) => [key, true])),
  )

type Shown = Readonly<{
  finds?: readonly FindName[]
  foes?: readonly (readonly [away: number, kind?: FoeName])[]
  beats?: readonly Beat[]
  steps?: number
}>

/** The moat angler, on a flat floor. Foes stand still, and can take a lot. */
const angler =
  ({ finds = [], foes = [], beats = [], steps = 200 }: Shown) =>
  (): Scene =>
    inRoom({
      hero: "angler",
      stage(run: Run) {
        alone(run)
        // One that naps would sleep through it.
        run.heir = { ...run.heir, quirk: "storyteller" }
        for (const [away, kind = "candleback"] of foes) {
          const foe = put(run, kind, { away, health: 900 })
          Object.assign(foe, { stunSteps: 1e6, facing: -1 })
        }
        for (const find of finds) giveFind(run, find)
      },
      press: pressing(beats),
      steps,
    })

export const anglerFilms = {
  "angler-carries": angler({
    foes: [[2], [9]],
    beats: [
      [10, 1, "spell"],
      [270, 1, "attack"],
    ],
    steps: 320,
  }),
  "angler-fishes": angler({
    foes: [[9, "tollcrab"]],
    beats: [
      [10, 130, "spell"],
      [150, 1, "spell"],
      [180, 1, "attack"],
      [215, 1, "attack"],
      [250, 1, "attack"],
    ],
    steps: 300,
  }),
  "angler-under": angler({
    foes: [[5, "tollcrab"]],
    beats: [
      [10, 24, "right", "dash"],
      [70, 1, "attack"],
    ],
    steps: 110,
  }),
  "angler-worm": angler({
    finds: ["wormWithAmbitions"],
    foes: [[9]],
    beats: [
      [10, 1, "spell"],
      [60, 1, "attack"],
    ],
    steps: 90,
  }),
  "angler-ski": angler({
    finds: ["wormWithAmbitions"],
    foes: [[12, "tollcrab"]],
    beats: [
      [70, 1, "spell"],
      [125, 1, "attack"],
    ],
    steps: 150,
  }),
  "angler-string": angler({
    finds: ["homesickString"],
    foes: [[11]],
    beats: [
      [10, 36, "spell"],
      [60, 1, "attack"],
    ],
    steps: 150,
  }),
  "angler-crew": angler({
    finds: ["bosunsWhistle"],
    foes: [[2], [7]],
    beats: [
      [10, 1, "spell"],
      [30, 80, "left", "spell"],
      [120, 34, "right"],
    ],
    steps: 200,
  }),
  "angler-rocks": angler({
    foes: [[2]],
    beats: [[10, 1, "spell"]],
    steps: 170,
  }),
  /** One after the other, as each is thrown in its own way. */
  "angler-throws": angler({
    foes: [[9, "tollcrab"]],
    beats: [
      [10, 130, "spell"],
      [150, 1, "attack"],
      [200, 1, "attack"],
      [250, 1, "attack"],
    ],
    steps: 300,
  }),
  /** A tap changes what bites next, and the oar brings that up. */
  "angler-chooses": angler({
    foes: [[2.6, "tollcrab"]],
    beats: [
      [10, 2, "spell"],
      [60, 2, "spell"],
      [110, 1, "attack"],
      [150, 1, "attack"],
    ],
    steps: 190,
  }),
  "angler-idle": angler({ steps: 620 }),
  ...fightsOf("angler", "boat"),
}
