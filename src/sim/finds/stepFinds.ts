import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { stepBurning } from "./burn"
import { CRIT } from "./crits"
import { findOf } from "./index"
import { isKnackDash } from "./knackUse"
import { stepOffers } from "./offers"
import { gainOf } from "./themes"

/**
 * What finds do is heard by other finds, which may do something in turn. Of a step
 * they hear no more than this, so that it always comes to an end.
 */
const MOST_HEARD = 120
/**
 * What a find hits doesn't hold everything still, as only the hero's own blows do.
 * If it fells somebody, that is seen for so long.
 */
const FELL_FREEZE = 4

type Hear = (run: Run, event: GameEvent, isOwn: boolean) => void

const hear = (run: Run, event: GameEvent, isOwn: boolean) => {
  for (const name of run.finds.has) {
    // When a run is over, only what ended it can still be heard.
    if (run.ending && event.type !== "heroHurt") return
    // It may have lost some of them by what it has just heard.
    if (!run.finds.has.includes(name)) continue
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

/** Lets finds answer to a foe that the hero has met, before that hurts it. */
export const meetFoes = (run: Run) => {
  if (run.ending) return
  for (const name of run.finds.has) findOf(name).meets?.(run)
}

/** Lets all finds do what they do, by what has happened in this step. */
export const stepFinds = (run: Run) => {
  run.finds.force = 1
  run.finds.stretch = 1
  Object.assign(run.finds.crit, {
    isSure: false,
    isOneInThree: false,
    harm: CRIT + gainOf(run, "crits"),
  })
  if (run.finds.at !== run.at) {
    run.finds.at = run.at
    run.finds.things = run.finds.things.filter(
      ({ find }) => findOf(find).comesAlong,
    )
    run.finds.burning = []
    for (const name of run.finds.has) findOf(name).enter?.(run)
  }
  const { freeze } = run
  const { length: own } = run.events
  if (!run.ending) {
    for (const name of run.finds.has) findOf(name).step?.(run)
    moveThings(run)
    stepBurning(run)
  }
  for (let i = 0; i < Math.min(run.events.length, MOST_HEARD); i += 1) {
    const event = run.events[i]
    hear(run, event, i < own)
    if (!isKnackDash(event)) continue
    const { x, y } = event
    hear(run, { type: "dash", x, y, direction: run.hero.facing }, i < own)
  }
  if (run.ending) run.finds.things = []
  stepOffers(run)
  const hasFelled = run.events.slice(own).some(({ type }) => type === "foeFell")
  run.freeze = Math.max(freeze, hasFelled ? FELL_FREEZE : 0)
}
