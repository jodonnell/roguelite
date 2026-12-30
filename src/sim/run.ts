import { holdStill } from "./body"
import { buildCastle } from "./castle"
import { goThroughDoors } from "./doors"
import { createHero, readInput, stepHero } from "./hero"
import { touchFoes, touchSpikes } from "./hurt"
import { type Input, NO_INPUT } from "./input"
import { stepLoot } from "./loot"
import { createRoom } from "./room"
import { rooms } from "./rooms"
import { readPicture, SIDES } from "./rooms/template"
import { castSpell } from "./spell"
import type { Run } from "./state"
import { stepFoes } from "./stepFoes"
import { stepShots } from "./stepShots"
import { strike } from "./strike"
import type { Stats } from "./stats"

type RunOptions = Readonly<{ random: number; stats: Stats }>

export const startRun = ({ random, stats }: RunOptions): Run => {
  const keeper = { random }
  const castle = buildCastle(keeper)
  const plans = castle.rooms.map(({ template }) =>
    readPicture(rooms[template].picture),
  )
  const start = plans[castle.start].marks.find(({ mark }) => mark === "@")
  if (!start) throw new Error("The start room has no @ for the hero")
  const run: Run = {
    random: keeper.random,
    stats,
    castle,
    rooms: plans.map((plan, room) =>
      createRoom(
        plan,
        SIDES.filter((side) => castle.rooms[room].exits[side] !== undefined),
      ),
    ),
    at: castle.start,
    enteredBy: null,
    hero: createHero(start.x, start.y, stats),
    shots: [],
    gold: 0,
    freeze: 0,
    ending: null,
    endingSteps: 0,
    events: [],
  }
  run.rooms[run.at].isVisited = true
  return run
}

/** Plays one step with the buttons that are held. */
export const stepRun = (run: Run, input: Input) => {
  run.events = []
  const { hero } = run
  const { grid, foes, loot } = run.rooms[run.at]
  if (run.ending) run.endingSteps += 1
  const held = run.ending === "fallen" ? NO_INPUT : input
  if (run.freeze > 0) {
    run.freeze -= 1
    readInput(hero, held)
    for (const body of [hero, ...foes, ...run.shots, ...loot]) holdStill(body)
    return
  }
  stepHero(hero, run.stats, held, grid, run.events)
  castSpell(run)
  strike(run)
  stepFoes(run)
  stepShots(run)
  stepLoot(run)
  touchFoes(run)
  touchSpikes(run)
  goThroughDoors(run)
}
