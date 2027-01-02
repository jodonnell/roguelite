import { CELL, ceilingAbove, isStoneAt } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import { type Foe, type FoeKind, type Part, setMood, turnToHero } from "./foe"

const WIDTH = 138
const HEIGHT = 128
const FARTHEST = 14 * CELL
/** Whoever is as near as this is under its arc. */
export const NEAREST = 2.5 * CELL
const IDLE_STEPS = 16
/** Its pestle grinds down, is hauled all the way up, and hangs there. */
export const HAULS_AT = 14
export const HANGS_AT = 36
export const WINDUP_STEPS = 54
/** In this step of its strike the pestle is down, and the nut is out. */
export const THUDS = 3
const STRIKE_STEPS = 16
/** It is empty for so long, and its cap has to come down again. */
const REST_STEPS = 64

/** What stands up out of it, and leans back: its pestle with the cap, which flies up later. */
const PESTLE = { stands: 45, up: 105, aside: 40, back: 105 }
const CAP_LANDS = 26

const partsOf = ({ mood, moodSteps, facing, x, y }: Foe): readonly Part[] => {
  const isUp =
    (mood === "windup" && moodSteps > HAULS_AT) ||
    mood === "strike" ||
    (mood === "rest" && moodSteps < CAP_LANDS)
  const back = x - facing * (isUp ? PESTLE.back : PESTLE.aside)
  const ahead = x + facing * PESTLE.aside
  return [
    {
      box: {
        left: Math.min(back, ahead),
        right: Math.max(back, ahead),
        top: y - HEIGHT - (isUp ? PESTLE.up : PESTLE.stands),
        bottom: y - HEIGHT / 2,
      },
      hurts: false,
    },
  ]
}

const NUT = { size: 58, damage: 15, gravity: 0.34 }
/** So high over the higher end its arc goes, if nothing is in the way. */
const HEIGHTS = [5.5, 4, 2.6, 1.4, 0.4, 0.05].map((cells) => cells * CELL)
/** In so many places its way is looked at. */
const LOOKS = 16

type Throw = Readonly<{ x: number; y: number; vx: number; vy: number }>

/**
 * The highest arc onto where the hero stands that no stone is in the way of. If there is
 * none, but it sees the hero, the lowest.
 */
const arcTo = (foe: Foe, run: Run): Throw | null => {
  const { hero, rooms, at } = run
  const { grid } = rooms[at]
  const { size, gravity } = NUT
  const top = foe.y - foe.height
  const roof = ceilingAbove(grid, foe.x, top)
  const from = { x: foe.x, y: Math.max(top, roof + size + 6) }
  const aside = hero.x - from.x
  const down = hero.y - hero.height / 3 - from.y
  let lowest: Throw | null = null
  for (const height of HEIGHTS) {
    const over = height + Math.max(0, -down)
    const vy = -Math.sqrt(2 * gravity * over)
    const steps = (-vy + Math.sqrt(2 * gravity * (over + down))) / gravity
    const vx = aside / steps
    lowest = { ...from, vx, vy }
    const isClear = Array.from({ length: LOOKS }, (_, i) => {
      const time = (steps * i) / LOOKS
      const x = from.x + vx * time
      const y = from.y + vy * time + (gravity * time ** 2) / 2
      return [-size / 2, size / 2].every(
        (by) =>
          !isStoneAt(grid, x + by, y) && !isStoneAt(grid, x + by, y - size),
      )
    }).every(Boolean)
    if (isClear) return lowest
  }
  return hasClearWay(foe, run) ? lowest : null
}

const canReach = (foe: Foe, run: Run) => {
  const aside = Math.abs(run.hero.x - foe.x)
  return aside > NEAREST && aside < FARTHEST && arcTo(foe, run) !== null
}

/**
 * A kitchen mortar that has been to university, and lobs nutmegs over everybody's head, onto
 * where the hero stands. Keep moving, and get to it: it can do nothing to who is right there.
 */
export const mortarboard: FoeKind = {
  name: "Mortarboard",
  mark: "µ",
  width: WIDTH,
  height: HEIGHT,
  health: 30,
  // It is of stone, and stands where it was put.
  weight: 5,
  touch: 9,
  gold: 11,
  // Two arcs at once would come down on one spot.
  oneAtATime: true,
  enough: 1,
  // It only leaves its place if nobody else is left.
  comesLast: true,
  // Those who keep the hero busy on the floor.
  goesWith: ["candleback", "puddlewick", "crumbailiff", "lumbago", "leaflet"],
  apartFrom: ["overdue", "biter"],
  parts: partsOf,
  act(foe, run) {
    foe.vx *= 0.8
    switch (foe.mood) {
      case "idle":
        turnToHero(foe, run)
        if (foe.moodSteps > IDLE_STEPS && canReach(foe, run))
          setMood(foe, "windup")
        break
      case "windup":
        turnToHero(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === THUDS) {
          const way = arcTo(foe, run)
          if (way) launch(run, { look: "nutmeg", ...NUT, ...way, by: foe.id })
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
