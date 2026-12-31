import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { keepChanged } from "./bag"
import { findOf } from "./index"
import { stepOffers } from "./offers"

/**
 * What finds do is heard by other finds, which may do something in turn. Of a step
 * they hear no more than this, so that it always comes to an end.
 */
const MOST_HEARD = 120
/** What a find hits doesn't hold everything still for longer than this. */
const MOST_FREEZE = 4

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
  stepOffers(run)
  run.freeze = Math.max(freeze, Math.min(run.freeze, MOST_FREEZE))
}
