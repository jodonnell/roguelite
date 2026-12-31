import { createBees, stepBees } from "./bees"
import { holdStill } from "./body"
import { buildCastle } from "./castle"
import { colorRoom } from "./color"
import { stepDoor } from "./door"
import { goThroughDoors } from "./doors"
import type { Heir } from "./heirs"
import { createHero, readInput, stepHero } from "./hero"
import { touchFoes, touchSpikes } from "./hurt"
import { type Input, NO_INPUT } from "./input"
import { createKnack, tellKnack } from "./knack"
import { stepLeaves } from "./leaves"
import { stepLoot } from "./loot"
import { quirks } from "./quirks"
import type { Quirk } from "./quirks/quirk"
import { createRoom } from "./room"
import { rooms } from "./rooms"
import { readPicture, SIDES } from "./rooms/template"
import { castSpell } from "./spell"
import type { Run } from "./state"
import { stepFoes } from "./stepFoes"
import { stepShots } from "./stepShots"
import { strike } from "./strike"
import type { Stats } from "./stats"

type RunOptions = Readonly<{
  random: number
  heir: Heir
  stats: Stats
  /** The color that every room has from the start, from 0 to 1. */
  color: number
}>

export const startRun = ({ random, heir, stats, color }: RunOptions): Run => {
  const keeper = { random }
  const castle = buildCastle(keeper)
  const plans = castle.rooms.map(({ template }) =>
    readPicture(rooms[template].picture),
  )
  const start = plans[castle.start].marks.find(({ mark }) => mark === "@")
  if (!start) throw new Error("The start room has no @ for the hero")
  const knack = createKnack(heir.hero, stats)
  const hero = createHero(start.x, start.y, stats, knack)
  const run: Run = {
    random: keeper.random,
    step: 0,
    heir,
    // Some of them change while it is on its way.
    stats: { ...stats },
    castle,
    rooms: plans.map((plan, room) =>
      createRoom(
        plan,
        SIDES.filter((side) => castle.rooms[room].exits[side] !== undefined),
        color,
      ),
    ),
    at: castle.start,
    enteredBy: null,
    hero,
    shots: [],
    bees: createBees(hero, stats),
    door: null,
    gold: 0,
    freeze: 0,
    ending: null,
    endingSteps: 0,
    events: [],
  }
  run.rooms[run.at].isVisited = true
  colorRoom(run.rooms[run.at])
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
    const bodies = [hero, ...foes, ...run.shots, ...run.bees, ...loot]
    for (const body of bodies) holdStill(body)
    return
  }
  stepHero(hero, run.stats, held, grid, run.events, (what) =>
    tellKnack(run, what),
  )
  run.step += 1
  const { step }: Quirk = quirks[run.heir.quirk]
  if (!run.ending) step?.(run)
  castSpell(run)
  stepDoor(run)
  strike(run)
  stepLeaves(run)
  stepFoes(run)
  stepShots(run)
  stepBees(run)
  stepLoot(run)
  touchFoes(run)
  touchSpikes(run)
  tellKnack(run, "after")
  goThroughDoors(run)
}
