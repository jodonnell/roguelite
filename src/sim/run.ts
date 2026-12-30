import { buildCastle } from "./castle"
import { goThroughDoors } from "./doors"
import { createHero, stepHero } from "./hero"
import type { Input } from "./input"
import { createRoom } from "./room"
import { rooms } from "./rooms"
import { readPicture, SIDES } from "./rooms/template"
import type { Run } from "./state"
import { stepFoes } from "./stepFoes"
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
    events: [],
  }
  run.rooms[run.at].isVisited = true
  return run
}

/** Plays one step with the buttons that are held. */
export const stepRun = (run: Run, input: Input) => {
  run.events = []
  const { grid } = run.rooms[run.at]
  stepHero(run.hero, run.stats, input, grid, run.events)
  stepFoes(run)
  goThroughDoors(run)
}
