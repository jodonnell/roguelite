import { doorPassed } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { createHero, type Hero, stepHero } from "@/src/sim/hero"
import { heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import type { Door, Plan } from "@/src/sim/rooms/template"
import type { Stats } from "@/src/sim/stats"

/*
 * What a hero may try from where it stands, by the real movement: one jump or run,
 * turning once. The tests of the rooms go through them this way, and so does the bot.
 */

/** The slowest hero has to get everywhere too. All jump equally high. */
export const SLOW: Stats = {
  ...heroes.bellguard.stats,
  speed: Math.min(...Object.values(heroes).map(({ stats }) => stats.speed)),
}

export type Spot = Readonly<{ x: number; y: number }>
type Ground = Readonly<{
  plan: Plan
  /** Holds a hero that has come down on something that isn't in the grid. */
  hold: (hero: Hero, wasGrounded: boolean) => void
  touchesSpikes: (hero: Hero) => boolean
}>
/** Where one try leads to, how long that takes, and if it touches spikes on its way. */
export type Trip = Readonly<{
  door: number | null
  stop: Spot | null
  steps: number
  isPricked: boolean
}>

/** After so many steps it may turn. */
const TURNS = [4, 14, 26]
/** A fall through a room of three screens takes about half of this. */
const LONGEST_TRY = 300

type Keys = Readonly<{ way: number; jump: boolean; down: boolean }>
type Try = { hero: Hero; steps: number; door: number; isPricked: boolean }

const goOn = (
  { plan, hold, touchesSpikes }: Ground,
  trip: Try,
  { way, jump, down }: Keys,
) => {
  const { hero } = trip
  const wasGrounded = hero.isGrounded
  const input = { ...NO_INPUT, left: way < 0, right: way > 0, jump, down }
  stepHero(hero, SLOW, input, plan.grid, [])
  hold(hero, wasGrounded)
  trip.steps += 1
  trip.door = doorPassed(plan.doors, hero)
  if (trip.door < 0) trip.isPricked ||= touchesSpikes(hero)
}

const begin = ({ x, y }: Spot): Try => {
  const hero = createHero(x, y, SLOW)
  hero.isGrounded = true
  return { hero, steps: 0, door: -1, isPricked: false }
}

const endOf = ({ hero, steps, door, isPricked }: Try): Trip => ({
  door: door < 0 ? null : door,
  stop: door < 0 && hero.isGrounded ? { x: hero.x, y: hero.y } : null,
  steps: steps - 1,
  isPricked,
})

/** Whether it stands on what it can drop through. If not, down changes nothing. */
const canDrop = ({ plan }: Ground, spot: Spot) => {
  const { hero } = begin(spot)
  const input = { ...NO_INPUT, jump: true, down: true }
  stepHero(hero, SLOW, input, plan.grid, [])
  return hero.vy >= 0
}

/** All that can be tried from a spot. */
export const triesFrom = (ground: Ground, spot: Spot): Trip[] => {
  const keys = [
    { jump: true, down: false },
    { jump: false, down: false },
    ...(canDrop(ground, spot) ? [{ jump: true, down: true }] : []),
  ]
  return [1, -1, 0].flatMap((way) =>
    keys.flatMap(({ jump, down }) => {
      const trips: Trip[] = []
      // They are all the same until they turn, so that is gone through once.
      const line = begin(spot)
      // One that stands has nothing to turn from.
      for (const turn of way === 0 ? [TURNS[0]] : TURNS) {
        while (line.steps < turn && line.door < 0) {
          goOn(ground, line, { way, jump, down })
        }
        if (line.door >= 0) return [...trips, endOf(line)]
        for (const after of new Set([way, 0, -way])) {
          const trip = { ...line, hero: { ...line.hero } }
          do goOn(ground, trip, { way: after, jump, down: false })
          while (
            trip.door < 0 &&
            trip.steps < LONGEST_TRY &&
            (trip.steps < turn + 2 || !trip.hero.isGrounded)
          )
          trips.push(endOf(trip))
        }
      }
      return trips
    }),
  )
}

/** Where a hero comes to stand after coming in by a door. */
export const standAt = (plan: Plan, { side, box }: Door): Spot => {
  const middle = (box.left + box.right) / 2
  if (side === "left") return { x: box.right + CELL, y: box.bottom }
  if (side === "right") return { x: box.left - CELL, y: box.bottom }
  if (side === "bottom") return { x: middle, y: box.top - CELL }
  const hero = createHero(middle, box.bottom + CELL, SLOW)
  while (!hero.isGrounded) stepHero(hero, SLOW, NO_INPUT, plan.grid, [])
  return { x: hero.x, y: hero.y }
}
