import { crown } from "@/src/sim/champions/crown"
import { CELL } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import { kindOf } from "@/src/sim/stepFoes"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * What six of the champions do, one thing at a time: "crowned-biter-comes", "-tricks" and
 * "-falls". The hero stands there, and can't be hurt.
 */

const KINDS = [
  "overdue",
  "lonesole",
  "tapewyrm",
  "moonbob",
  "biter",
  "omnibus",
] as const satisfies readonly FoeName[]

/** How far off it begins, and how high. */
const AT: Readonly<Record<(typeof KINDS)[number], readonly [number, number]>> =
  {
    overdue: [6, 1],
    lonesole: [5, 0],
    tapewyrm: [6, 0],
    moonbob: [3, 2],
    biter: [6, 4],
    omnibus: [5, 0],
  }

type Part = Readonly<{
  /** Whether it has greeted the hero already, and begins with its trick. */
  isOn?: boolean
  /** But before that it does what others of its kind do. */
  isCommon?: boolean
  health?: number
  steps: number
  press?: Press
}>

const scene =
  (
    kind: (typeof KINDS)[number],
    { isOn, isCommon, health, steps, press }: Part,
  ) =>
  (): Scene =>
    inRoom({
      column: 38,
      stage(run) {
        alone(run)
        run.heir = { ...run.heir, quirk: "storyteller" }
        run.hero.safeSteps = 99_999
        const [away, up] = AT[kind]
        const foe = put(run, kind, { away, up })
        if (kindOf(kind).hangs) foe.homeY = foe.y = foe.wasY = foe.y - CELL / 2
        crown(foe)
        Object.assign(foe, { stunSteps: 0, facing: -1 })
        if (health) foe.health = health
        if (isOn && foe.reign) {
          Object.assign(foe.reign, { greeted: 1, attacks: isCommon ? 0 : 1 })
          foe.isNicked = true
        }
      },
      press,
      steps,
    })

export const crownedFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    KINDS.flatMap((kind) => [
      [`crowned-${kind}-comes`, scene(kind, { steps: 90 })],
      [
        `crowned-${kind}-tricks`,
        scene(kind, {
          isOn: true,
          steps: kind === "moonbob" || kind === "omnibus" ? 440 : 280,
        }),
      ],
      [
        `crowned-${kind}-common`,
        scene(kind, { isOn: true, isCommon: true, steps: 260 }),
      ],
      [
        `crowned-${kind}-falls`,
        scene(kind, {
          isOn: true,
          health: 1,
          steps: 130,
          press: (at) => ({ attack: at % 24 < 3, right: at < 60 }),
        }),
      ],
    ]),
  )
