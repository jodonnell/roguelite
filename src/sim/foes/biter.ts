import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  flyBy,
  setMood,
  stopShort,
  turnToHero,
  wayToHero,
} from "./foe"
import { freeSpot, standsFree } from "./apart"
import { flingUp, isHighUp, underCeiling, waitUp } from "./swoop"

const WIDTH = 184
const HOVER_SPEED = 7
const HOVER_ACCELERATION = 0.14
/** Where it likes to be: high over the hero, and this far beside it, out of its reach. */
const HOVER_ASIDE = 270
const HOVER_ABOVE = 290
/** If another has that place, it tries one that is so much further out. */
const APART = 120
const NOTICES = 800
const LUNGES_FROM = 480
/** Not from right over the hero, where nobody would see it open up. */
const LUNGES_BEYOND = 220
const IDLE_STEPS = 16
/**
 * In which steps of its wind-up it has clapped shut, rears back, and throws its covers
 * open. Then it is seen to snap them open still further, and from there on it aims no
 * more: there is time to step aside.
 */
export const OPENS = { rears: 6, opens: 22, snaps: 46, lunges: 62 } as const
const LUNGE_SPEED = 19
const LUNGE_STEPS = 56
const REST_STEPS = 36

/** In a wall or a floor its teeth hold it for so long, and a blow then counts so many times. */
const STUCK_STEPS = 84
const STUCK_SOFTNESS = 1.6

/** After a dive it takes so long to be level again. */
const RIGHTS_STEPS = 24

/** It flies to an inkpot that is so near, before every other lunge. */
const DIPS_WITHIN = 10 * CELL
const DIP_SPEED = 6
const DIP_STEPS = 150
/** It is there when it is so near to its mouth. */
const AT_POT = 30
/** Then it takes a moment before it lunges. */
const DIPPED_STEPS = 14
const DROP_EVERY = 7
const DROP = { look: "blot", size: 26, damage: 9, gravity: 0.24 } as const

const flyTo = (foe: Foe, x: number, y: number) =>
  flyBy(foe, x, y, HOVER_SPEED, HOVER_ACCELERATION)

/** The pot that it is about to dip its jaws into. */
const potFor = (foe: Foe, run: Run): Foe | null => {
  const isThirsty = !foe.isInked && !foe.reign && foe.turns % 2 === 0
  if (!isThirsty || foe.moodSteps > DIP_STEPS) return null
  const pot = run.rooms[run.at].foes.find(
    ({ kind, x, y, bond }) =>
      kind === "sloshpot" &&
      !bond &&
      Math.hypot(x - foe.x, y - foe.y) < DIPS_WITHIN,
  )
  return pot ?? null
}

/** Flies to its mouth, and drinks. */
const dip = (foe: Foe, run: Run, pot: Foe) => {
  const [x, y] = [pot.x - foe.x, pot.y - pot.height - foe.y]
  if (pot.x !== foe.x) foe.facing = pot.x < foe.x ? -1 : 1
  flyBy(foe, x * 4, y * 4, DIP_SPEED, HOVER_ACCELERATION)
  if (Math.hypot(x, y) > AT_POT) return
  foe.isInked = true
  foe.moodSteps = IDLE_STEPS - DIPPED_STEPS
  run.events.push({
    type: "antic",
    foe: "biter",
    what: "dips",
    x: foe.x,
    y: foe.y,
  })
}

/** In its heave it gets itself out of reach. He with the crown is above such haste. */
const HEAVES = { aside: 3, up: 9 }
/** But no higher than this over the hero, where it would be out of the picture. */
const HIGHEST = 350
/** Away from where it will go: with a heave, then hardly at all, and with a last jerk. */
const drawBack = (foe: Foe, { hero }: Run) => {
  const { rears, opens, snaps } = OPENS
  const at = foe.moodSteps
  const isHeaving = at > rears && at < opens + 8
  const speed = isHeaving ? 2.6 : at > snaps && at < snaps + 8 ? 2.2 : 0.3
  const isHasty = isHeaving && !foe.reign
  const back = isHasty ? foe.facing * HEAVES.aside : foe.aimX * speed
  const isTooHigh = !foe.reign && hero.y - foe.y > HIGHEST
  const up = isTooHigh ? -3 : isHasty ? HEAVES.up : foe.aimY * speed
  foe.vx += (-back - foe.vx) * 0.3
  foe.vy += (-up - foe.vy) * 0.3
}

/** Whether it has come down on stone: what flies is stopped by that alone. */
const hasLanded = ({ vy, aimY }: Foe) => vy === 0 && aimY > 0

/** It can be hit wherever it is seen: its wings too, and as it stands on its head. */
const WINGS = 200
const TALL = 222
/** With its covers wide apart it reaches so far over its middle, under it, and back. */
const SPREAD = { over: 196, under: 140, back: 30 }
const seenAt = (foe: Foe): Part[] => {
  const { mood, moodSteps, attack } = foe
  const { aimX, aimY, x, y, width, height } = foe
  const larger = width / WIDTH
  const half = width / 2 + 20
  const from = (top: number, bottom: number, back = 0) => [
    {
      box: {
        left: x - half - (foe.facing > 0 ? back : 0),
        right: x + half + (foe.facing > 0 ? 0 : back),
        top,
        bottom,
      },
      hurts: false,
    },
  ]
  const isOpening = attack !== "" || moodSteps >= OPENS.rears
  if (mood === "windup" && !foe.bond && isOpening) {
    const middle = y - height / 2
    return from(
      middle - SPREAD.over * larger,
      middle + SPREAD.under * larger,
      SPREAD.back * larger,
    )
  }
  const isSteep = Math.abs(aimY) > Math.abs(aimX) * 0.25
  const isDown = isSteep && (mood !== "idle" || moodSteps < RIGHTS_STEPS)
  return from(y - (isDown ? TALL : WINGS) * larger, y)
}

/**
 * A heavy book that hangs in the air over one's head, opens as wide as it can, and dives.
 * Step aside as it snaps open all the way, and its teeth hold it in the floor. With ink from a pot in its jaws it strews
 * drops as it lunges: don't stand under its way.
 */
export const biter: FoeKind = {
  name: "Biter",
  mark: "b",
  width: WIDTH,
  height: 132,
  health: 34,
  weight: 1.2,
  touch: 23,
  flies: true,
  parts: seenAt,
  gold: 7,
  // One at the feet and one overhead.
  goesWith: ["leaflet", "lumbago", "candleback", "sloshpot"],
  bestWith: ["sloshpot"],
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "stuck" ? STUCK_SOFTNESS : 1,
  onHit(foe) {
    foe.isInked = false
  },
  feels(foe) {
    if (!foe.reign) flingUp(foe)
  },
  act(foe, run) {
    const way = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        const pot = potFor(foe, run)
        if (pot) {
          dip(foe, run, pot)
          break
        }
        const bob = sinOf(foe.moodSteps / 14) * 40
        if (way.distance > NOTICES) {
          waitUp(foe, run, HOVER_ABOVE, HOVER_SPEED, HOVER_ACCELERATION, bob)
          break
        }
        turnToHero(foe, run)
        const side = way.x > 0 ? -1 : 1
        const spots = [0, 1, 2].flatMap((out) =>
          [side, -side].map((to) => {
            const x = run.hero.x + to * (HOVER_ASIDE + out * APART)
            return { x, y: underCeiling(foe, run, x, HOVER_ABOVE) }
          }),
        )
        const { x, y } = freeSpot(foe, run, spots)
        flyTo(foe, x - foe.x, y - foe.y + bob)
        if (
          foe.moodSteps > IDLE_STEPS &&
          way.distance < LUNGES_FROM &&
          way.distance > LUNGES_BEYOND &&
          isHighUp(foe, run) &&
          standsFree(foe, run)
        ) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        // Until it has had its turn nobody can say that it runs away.
        if (foe.strikes === 0) foe.panted = 0
        if (foe.moodSteps <= OPENS.snaps) {
          turnToHero(foe, run)
          foe.aimX = way.x / way.distance
          foe.aimY = way.y / way.distance
        }
        drawBack(foe, run)
        if (foe.moodSteps >= OPENS.lunges) setMood(foe, "strike")
        break
      case "strike": {
        // Before it goes on: a stone has taken its speed.
        const isStopped = foe.hitWall || hasLanded(foe)
        foe.vx = foe.aimX * LUNGE_SPEED
        foe.vy = foe.aimY * LUNGE_SPEED
        if (foe.moodSteps === 1) foe.turns += 1
        if (foe.isInked && foe.moodSteps % DROP_EVERY === 0) {
          launch(run, { ...DROP, x: foe.x, y: foe.y, vx: 0, vy: 0 })
        }
        if (isStopped && foe.moodSteps > 1) {
          foe.attack = "stuck"
          run.events.push({
            type: "bonk",
            x: foe.x + (foe.facing * foe.width) / 2,
            y: foe.y - foe.height / 2,
          })
        } else if (foe.moodSteps < LUNGE_STEPS) break
        foe.isInked = false
        setMood(foe, "rest")
        break
      }
      case "rest":
        if (foe.attack === "stuck") {
          foe.vx = 0
          foe.vy = 0
          if (foe.moodSteps < STUCK_STEPS) break
          foe.attack = ""
          foe.vx = -foe.facing * HOVER_SPEED
          setMood(foe, "idle")
          break
        }
        stopShort(foe)
        foe.vy -= 0.36
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
