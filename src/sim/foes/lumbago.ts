import { type Body, isLedgeAhead, middleOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const SHUFFLE_SPEED = 1.3
/** It wants to give light to whoever is there, but not to be hit for it. */
const NEAR = 5 * CELL
const NOTICES = 12 * CELL
/** It begins only where one can get into its light by a jump. */
export const LEVEL = 3 * CELL
const IDLE_STEPS = 96
export const WINDUP_STEPS = 116
const STRIKE_STEPS = 22
const REST_STEPS = 116
const SOFTNESS = 1.6
const DAMAGE = 16
const FOE_DAMAGE = 14

/** So far around it nobody is in the dark. */
export const LIGHT_REACH = 3.2 * CELL
/** And so far around it, it gets dark. */
export const DARK_REACH = 10.5 * CELL
const HEIGHT = 238
/** Its light is so high over its feet: where a hero is, and not where its shade is. */
const LIT_AT = 76

/** The middle of its light. */
export const lightOf = ({ x, y }: Pick<Foe, "x" | "y">) => ({
  x,
  y: y - LIT_AT,
})

const isInDark = (foe: Foe, body: Body) => {
  const light = lightOf(foe)
  const { x, y } = middleOf(body)
  const away = Math.hypot(x - light.x, y - light.y)
  return away > LIGHT_REACH && away < DARK_REACH
}

const shuffle = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, distance } = wayToHero(foe, run)
  if (distance > NOTICES || !hasClearWay(foe, run)) {
    patrol(foe, grid, SHUFFLE_SPEED)
    return
  }
  turnToHero(foe, run)
  const goes = Math.abs(x) > NEAR && !isLedgeAhead(foe, grid, foe.facing)
  foe.vx = goes ? foe.facing * SHUFFLE_SPEED : 0
  const isThere = distance < DARK_REACH && Math.abs(y) < LEVEL
  if (foe.moodSteps > IDLE_STEPS && isThere) setMood(foe, "windup")
}

/** Its back goes, and with it the light. In the dark everybody stubs a toe. */
export const goOut = (foe: Foe, run: Run) => {
  const { x, y } = lightOf(foe)
  const what = "dark"
  run.events.push({ type: "antic", foe: "lumbago", what, x, y })
  // Whoever fools it isn't where it thinks.
  if (!run.lure && isInDark(foe, run.hero)) {
    hurtHero(run, DAMAGE, x, { foe })
  }
  for (const other of run.rooms[run.at].foes) {
    // Whoever has a plan with it knows its way in the dark.
    const isMate = foe.bond?.mate === other.id
    if (other === foe || isMate || !isInDark(foe, other)) continue
    hurtFoe(run, other, FOE_DAMAGE, other.x < x ? -1 : 1, { push: 0.4 })
  }
}

/**
 * A reading lamp as high as a bookcase, with a bad back. As it straightens up, it gets dark all around,
 * and in the dark everybody stubs a toe, friend or foe. Only right under it there is
 * light: get in there, or give it a push before its back goes.
 */
export const lumbago: FoeKind = {
  name: "Lumbago",
  mark: "a",
  width: 132,
  height: HEIGHT,
  health: 40,
  weight: 1.7,
  touch: 0,
  // Others go on in the dark, and stub their toes as well.
  helps: true,
  gold: 16,
  goesWith: ["leaflet", "biter", "overdue"],
  // She sweeps through its light.
  bestWith: ["overdue"],
  // One is meant to stand right beside it.
  softness: ({ mood }) => (mood === "rest" ? SOFTNESS : 1),
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle":
        shuffle(foe, run)
        break
      case "windup":
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1) goOut(foe, run)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
