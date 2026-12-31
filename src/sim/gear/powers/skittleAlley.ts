import {
  type Box,
  boxOf,
  type Direction,
  middleOf,
  overlaps,
} from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import { mightOf } from "@/src/sim/finds/harm"
import type { Foe } from "@/src/sim/foes/foe"
import { WHOLE } from "@/src/sim/gear"
import { startMove } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf, natureOf } from "@/src/sim/stepFoes"
import type { Flight, Power } from "./power"
import { tellPower } from "./tell"

/*
 * Whoever is hit flies into the next foe behind it, that one into the one after it,
 * and so on. A foe with nobody behind it is thrown no farther than ever, so that
 * the hero needn't run after it.
 */

/** From how far off a foe flies at another, and how much higher or lower that may be. */
export const FLIES_WITHIN = 330
const FLIES_UP = 190
const FLIGHT_SPEED = 22
const FLIGHT_STEPS = 20
/** What is left of its speed once it has met the other. */
const STOPS = 0.25
const KNOCK_PART = 0.9
/** From so many foes in one row on, it is a strike. */
const STRIKE = 3
/** From this weight on nobody flies. */
const FIRM = 5

const SKITTLE_SIZE = 56
const SKITTLE_STEPS = 26

/** How far it is from the middle of the ball to its rim. It rolls on the floor, and is painted as large. */
export const BALL_REACH = 74
const BALL_PART = 1.2
/** Nothing hurts the hero for so long after the ball has hit somebody. */
const BALL_SAFE = 22
const BACK_SPEED = 13
const BACK_UP = 9
const BACK_STEPS = 10

const foeOf = (run: Run, id: number) =>
  run.rooms[run.at].foes.find((foe) => foe.id === id)

const isFirm = (foe: Foe) => natureOf(foe).weight >= FIRM || isAtTrick(foe)

/** The nearest foe that way, or null if there is nobody near enough. */
const nextTo = (
  run: Run,
  { x, y }: Readonly<{ x: number; y: number }>,
  way: Direction,
  struck: readonly number[],
): Foe | null => {
  const farTo = (foe: Foe) => (middleOf(foe).x - x) * way
  const [next] = run.rooms[run.at].foes
    .filter(
      (foe) =>
        !struck.includes(foe.id) &&
        foe.safeSteps === 0 &&
        farTo(foe) > 0 &&
        farTo(foe) <= FLIES_WITHIN &&
        Math.abs(middleOf(foe).y - y) <= FLIES_UP,
    )
    .sort((a, b) => farTo(a) - farTo(b))
  return next ?? null
}

/** Sends a foe on its way into the next one, if there is any and it isn't too heavy. */
const sendOff = (run: Run, foe: Foe, way: Direction, struck: number[]) => {
  if (!struck.includes(foe.id)) struck.push(foe.id)
  if (isFirm(foe)) return
  const next = nextTo(run, middleOf(foe), way, struck)
  if (!next) return
  const { powers } = run.gear
  powers.flights = powers.flights.filter((flight) => flight.foe !== foe.id)
  powers.flights.push({ foe: foe.id, to: next.id, steps: 0, struck })
}

/** Makes a foe fly on, and tells whether it is still on its way. */
const fly = (run: Run, flight: Flight): boolean => {
  const foe = foeOf(run, flight.foe)
  const other = foeOf(run, flight.to)
  if (!foe || !other || flight.steps >= FLIGHT_STEPS) return false
  flight.steps += 1
  const [from, to] = [middleOf(foe), middleOf(other)]
  const way: Direction = to.x < from.x ? -1 : 1
  const far = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y))
  foe.stunSteps = Math.max(foe.stunSteps, 2)
  foe.vx = ((to.x - from.x) / far) * FLIGHT_SPEED
  foe.vy = ((to.y - from.y) / far) * FLIGHT_SPEED
  const ahead = boxOf(foe)
  const isMet = boxesOf(other).some((box) => overlaps(ahead, box))
  if (!isMet) return true
  foe.vx *= STOPS
  foe.vy = 0
  const { struck } = flight
  struck.push(other.id)
  hurtFoe(run, other, mightOf(run) * KNOCK_PART, way)
  const isStrike = struck.length === STRIKE
  const at = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  tellPower(run, "skittleAlley", isStrike ? "strike" : "clack", at)
  if (other.health > 0) sendOff(run, other, way, struck)
  return false
}

const ballOf = ({ hero }: Run): Box => {
  const { x, y } = hero
  return {
    // It is there before the hero is, or it would be hurt by whom it hits.
    left: x - BALL_REACH + Math.min(0, hero.vx),
    right: x + BALL_REACH + Math.max(0, hero.vx),
    top: y - BALL_REACH * 2,
    bottom: y,
  }
}

/** Rolls into all that is in the way, and back from who stands firm. */
const roll = (run: Run) => {
  const { hero } = run
  const { powers } = run.gear
  if (hero.move !== "dash") return
  if (hero.moveSteps === 0) powers.rolled = []
  // Some dash away from where they look.
  const way: Direction = hero.vx === 0 ? hero.facing : hero.vx < 0 ? -1 : 1
  const before = new Map(
    run.rooms[run.at].foes
      .filter(({ id }) => !powers.rolled.includes(id))
      .map((foe) => [foe, foe.health]),
  )
  const damage = mightOf(run) * BALL_PART
  hitIn(run, ballOf(run), () => damage, {
    kind: "find",
    struck: powers.rolled,
    wayTo: () => way,
  })
  const met = [...before].filter(([{ id }]) => powers.rolled.includes(id))
  if (met.length === 0) return
  hero.safeSteps = Math.max(hero.safeSteps, BALL_SAFE)
  tellPower(run, "skittleAlley", "ball", middleOf(met[0][0]), BALL_REACH)
  const stands = ([foe, health]: [Foe, number]) =>
    foe.health > 0 && (isFirm(foe) || foe.health === health)
  if (!met.some(stands)) return
  startMove(hero, "free")
  hero.vx = -way * BACK_SPEED
  hero.vy = -BACK_UP
  hero.isGrounded = false
  hero.isJumping = false
  hero.hopSteps = BACK_STEPS
}

export const skittleAlley: Power = {
  step(run, count) {
    const { powers } = run.gear
    // Some of them send off others, which are only then on their way.
    const now = powers.flights
    powers.flights = []
    const still = now.filter((flight) => fly(run, flight))
    powers.flights.push(...still)
    if (count >= WHOLE) roll(run)
  },
  hear(run) {
    const { flights } = run.gear.powers
    for (const event of run.events) {
      if (event.type === "foeHit" && !event.isLight) {
        const foe = foeOf(run, event.foe)
        const isOnItsWay = flights.some((flight) => flight.foe === event.foe)
        if (foe && !isOnItsWay) sendOff(run, foe, event.direction, [])
      } else if (event.type === "foeFell") {
        // Nothing is left of it but a skittle, which flies on in its place.
        const next = nextTo(run, event, event.direction, [])
        if (!next) continue
        const to = middleOf(next)
        const far = Math.max(1, Math.hypot(to.x - event.x, to.y - event.y))
        launch(run, {
          look: "skittle",
          isFriendly: true,
          size: SKITTLE_SIZE,
          damage: mightOf(run) * KNOCK_PART,
          gravity: 0,
          x: event.x,
          y: event.y + SKITTLE_SIZE / 2,
          vx: ((to.x - event.x) / far) * FLIGHT_SPEED,
          vy: ((to.y - event.y) / far) * FLIGHT_SPEED,
          lasts: SKITTLE_STEPS,
        })
      }
    }
  },
}
