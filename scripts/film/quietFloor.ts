import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * What foes of the Quiet Floor do together. All of it is staged: the keys are held by a
 * script, and the two begin as soon as they can.
 */

/** Under the high roof of the reading pile, where there is room to jump. */
const COLUMN = 40
const stageOf =
  (...all: readonly (readonly [kind: FoeName, away: number, up: number])[]) =>
  (run: Run) => {
    alone(run)
    run.gone = 12
    run.pairRest = 0
    for (const [kind, away, up] of all) {
      const foe = put(run, kind, { away, up, health: 60 })
      Object.assign(foe, { stunSteps: 0, moodSteps: 74 })
      foe.facing = away > 0 ? -1 : 1
    }
  }

export const quietFloorFilms: Readonly<Record<string, () => Scene>> = {
  /** All six of them at once, as they never are, to tell them apart. */
  "quiet-six": () =>
    inRoom({
      column: COLUMN,
      stage: stageOf(
        ...[2, 2.8, 3.6, 4.4, 5.2].map((away) => ["leaflet", away, 0] as const),
        ["hushpuppet", 8, 0],
        ["lumbago", -5, 0],
        ["biter", 3, 5],
        ["overdue", -7, 3],
        ["eavesdropper", -2, 4],
      ),
      press: () => ({}),
      steps: 240,
    }),
  /** One runs into the light, and jumps over who sweeps through it. */
  "quiet-lights-out": () =>
    inRoom({
      column: COLUMN,
      stage: stageOf(["lumbago", 5, 0], ["overdue", 9, 1]),
      press: (_, run) => {
        const [lamp, ghost] = run.rooms[run.at].foes
        if (!lamp || !ghost) return {}
        const comes =
          ghost.mood === "strike" && Math.abs(ghost.x - run.hero.x) < 260
        return {
          right: lamp.moodSteps > 60 && run.hero.x < lamp.x - 30,
          jump: comes,
        }
      },
      steps: 260,
    }),
  /** One jumps over the ghost, who ends up in the flames. */
  "quiet-shown-out": () =>
    inRoom({
      column: COLUMN,
      stage: (run) => {
        stageOf(["puddlewick", 5, 0], ["overdue", 8, 1])(run)
        // It has just spilled, and would rather not do it alone again.
        run.rooms[run.at].foes[0].moodSteps = 0
      },
      press: (_, run) => {
        const ghost = run.rooms[run.at].foes[1]
        const comes =
          ghost?.mood === "strike" && Math.abs(ghost.x - run.hero.x) < 250
        const leaps = ghost?.mood === "strike" && ghost.moodSteps < 26
        return { left: leaps, jump: comes }
      },
      steps: 260,
    }),
  /** Somebody took the silver, and is out of each row just in time. */
  "quiet-letters": () =>
    inRoom({
      room: "paperVault",
      floor: 16,
      column: 15,
      stage: (run) => {
        const room = run.rooms[run.at]
        room.foes = []
        room.props = []
      },
      press: (_, run) => {
        const [trap] = run.rooms[run.at].traps
        const isSoon =
          trap.mood === "windup" ? trap.moodSteps > 56 : trap.mood === "strike"
        return { jump: isSoon && trap.at < 300, attack: trap.at > 700 }
      },
      steps: 420,
    }),
  /** The one that lies about goes home, and both show the way. */
  "quiet-boots": () =>
    inRoom({
      room: "landing",
      floor: 16,
      column: 21,
      stage: (run) => {
        const { pieces } = run.rooms[run.at]
        const [boot] = pieces.filter(({ kind }) => kind === "boot")
        Object.assign(boot, { x: run.hero.x - 100, y: run.hero.y })
        run.hero.facing = -1
      },
      press: (at) => ({ attack: at % 60 > 50 && at < 120 }),
      steps: 420,
    }),
  /** Each drop that is knocked off the pen is one more line. */
  "quiet-poem": () =>
    inRoom({
      room: "inkDrip",
      floor: 34,
      column: 16,
      stage: (run) => {
        run.rooms[run.at].foes = []
      },
      press: (at, run) => {
        const { pieces } = run.rooms[run.at]
        if (at % 110 === 4) {
          const [pen] = pieces.filter(({ kind }) => kind === "inkNib")
          pen.state = "swells"
          pen.steps = 50
          pen.length = 2
        }
        return {}
      },
      steps: 420,
    }),
}
