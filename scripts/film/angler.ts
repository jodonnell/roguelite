import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { fishUp, MOAT } from "@/src/sim/heroes/knacks/boat/load"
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
  foes?: readonly (readonly [away: number, kind?: FoeName, up?: number])[]
  beats?: readonly Beat[]
  steps?: number
  /** So many things are on the boat already. */
  load?: number
}>

/** The moat angler, on a flat floor. Foes stand still, and can take a lot. */
const angler =
  ({ finds = [], foes = [], beats = [], steps = 200, load = 0 }: Shown) =>
  (): Scene =>
    inRoom({
      hero: "angler",
      stage(run: Run) {
        alone(run)
        // One that naps would sleep through it.
        run.heir = { ...run.heir, quirk: "storyteller" }
        for (const [away, kind = "candleback", up = 0] of foes) {
          const foe = put(run, kind, { away, up, health: 900 })
          Object.assign(foe, { stunSteps: 1e6, facing: -1 })
        }
        for (const find of finds) giveFind(run, find)
        const { knack, x, y } = run.hero
        if (knack?.of !== "angler") return
        for (const [i, look] of MOAT.slice(0, load).entries()) {
          knack.boat.push(fishUp(look, x, y - 160 - i * 34))
        }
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
  /** The fuller the boat, the harder it throws: one thing, and then the top of three. */
  "angler-one": angler({
    foes: [[7, "tollcrab"]],
    load: 1,
    beats: [[56, 1, "attack"]],
    steps: 100,
  }),
  "angler-full": angler({
    foes: [[7, "tollcrab"]],
    load: 3,
    beats: [[56, 1, "attack"]],
    steps: 100,
  }),
  "angler-throws-up": angler({
    foes: [[4, "biter", 6]],
    load: 3,
    beats: [[56, 4, "up", "attack"]],
    steps: 100,
  }),
  "angler-tips": angler({
    foes: [[4, "tollcrab"]],
    load: 3,
    beats: [[56, 4, "down", "attack"]],
    steps: 100,
  }),
  /** The oar goes straight down, and then up, and both put somebody on the boat. */
  "angler-plunges": angler({
    foes: [[1.5], [5, "biter", 3]],
    beats: [
      [8, 12, "jump", "right"],
      [22, 4, "down", "attack"],
      [80, 16, "right"],
      [100, 4, "up", "attack"],
    ],
    steps: 140,
  }),
  "angler-idle": angler({ steps: 620 }),
  ...fightsOf("angler", "boat"),
}
