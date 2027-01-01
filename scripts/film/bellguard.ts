import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { FoeName } from "@/src/sim/foes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { fight, LORDS } from "./doorward"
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

/** So many steps before he would be hit, he ducks. */
const SEES_IT = 6
/** Then he waits until all moves again, and strikes. */
const ANSWERS_AFTER = 7

/** He stands still before the crab until it strikes, and his hands know when. */
const paying = ({ game }: Scene): Scene => {
  const { run } = game.screen as { run: Run }
  let duckedFor = -1
  let freeFor = 0
  const [crab] = run.rooms[run.at].foes
  for (let i = 0; i < 600 && crab.mood !== "windup"; i += 1) {
    stepRun(run, NO_INPUT)
  }
  Object.assign(run.hero, { x: crab.x - 420, facing: 1 })
  Object.assign(crab, { attack: "scuttle", facing: -1, moodSteps: 0 })
  const isAboutToBeHit = () => {
    const thought = structuredClone(run)
    for (let i = 0; i < SEES_IT; i += 1) {
      stepRun(thought, NO_INPUT)
      if (thought.hero.health < run.hero.health) return true
    }
    return false
  }
  return {
    game,
    skips: 0,
    steps: 170,
    step() {
      if (duckedFor < 0 && isAboutToBeHit()) duckedFor = 0
      if (duckedFor >= 0) duckedFor += 1
      const { knack } = run.hero
      const owes = knack?.of === "bellguard" && knack.tolls > 0
      if (owes && run.freeze === 0) freeFor += 1
      stepRun(run, {
        ...NO_INPUT,
        spell: duckedFor > 0 && duckedFor < SEES_IT,
        attack: freeFor === ANSWERS_AFTER,
      })
    },
  }
}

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
  /** Against each lord, as a bot fights it: `bell-at-crab` and so on. */
  const fights = Object.fromEntries(
    Object.entries(LORDS).map(([name, { lord, spent }]) => [
      `bell-at-${name}`,
      () => fight(lord, { spent, hero: "bellguard", steps: 900 }),
    ]),
  )
  return {
    ...fights,
    /** He catches the blow of a lord, and pays it back. */
    "bell-pays": (): Scene => {
      const scene = fight("bellChamber", { spent: 2000, hero: "bellguard" })
      return paying(scene)
    },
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
