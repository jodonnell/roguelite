import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import type { Find, Finds } from "./find"
import { type FindName, finds } from "./index"

const findOf = (name: FindName): Find => finds[name]

/**
 * What finds do is heard by other finds, which may do something in turn. Of a step
 * they hear no more than this, so that it always comes to an end.
 */
const MOST_HEARD = 120
/** What a find hits doesn't hold everything still for longer than this. */
const MOST_FREEZE = 4

export const createFinds = (at: number): Finds => ({
  has: [],
  changed: null,
  tallies: {},
  things: [],
  at,
})

/** Lets a find change the stats, and the hero have what they give at once. */
const changeBy = ({ hero, stats }: Run, name: FindName) => {
  const { change } = findOf(name)
  change?.(stats)
  hero.health = Math.min(hero.health, stats.health)
  hero.dashes = Math.max(hero.dashes, stats.dashes)
}

/** Puts a find into the bag. Nobody has the same one twice. */
export const giveFind = (run: Run, name: FindName) => {
  if (run.finds.has.includes(name)) return
  keepChanged(run)
  run.finds.has.push(name)
  changeBy(run, name)
}

/** If somebody has given the run other stats, the finds change those as well. */
const keepChanged = (run: Run) => {
  if (run.finds.changed === run.stats) return
  run.finds.changed = run.stats
  for (const name of run.finds.has) changeBy(run, name)
}

type Hear = (run: Run, event: GameEvent, isOwn: boolean) => void

const hear = (run: Run, event: GameEvent, isOwn: boolean) => {
  for (const name of run.finds.has) {
    // When a run is over, only what ended it can still be heard.
    if (run.ending && event.type !== "heroHurt") return
    const listen = findOf(name).on?.[event.type] as Hear | undefined
    listen?.(run, event, isOwn)
  }
}

const moveThings = (run: Run) => {
  for (const thing of run.finds.things) {
    thing.wasX = thing.x
    thing.wasY = thing.y
    thing.age += 1
    findOf(thing.find).move?.(run, thing)
  }
  run.finds.things = run.finds.things.filter(({ age, lasts }) => age < lasts)
}

/** Nothing moves while all stands still. */
export const holdFinds = ({ finds: { things } }: Run) => {
  for (const thing of things) {
    thing.wasX = thing.x
    thing.wasY = thing.y
  }
}

/** Lets all finds do what they do, by what has happened in this step. */
export const stepFinds = (run: Run) => {
  keepChanged(run)
  if (run.finds.at !== run.at) {
    run.finds.at = run.at
    run.finds.things = []
  }
  const { freeze } = run
  const { length: own } = run.events
  if (!run.ending) {
    for (const name of run.finds.has) findOf(name).step?.(run)
    moveThings(run)
  }
  for (let i = 0; i < Math.min(run.events.length, MOST_HEARD); i += 1) {
    hear(run, run.events[i], i < own)
  }
  if (run.ending) run.finds.things = []
  run.freeze = Math.max(freeze, Math.min(run.freeze, MOST_FREEZE))
}
