import { type Body, boxOf, createBody, holdStill } from "./body"
import { isStoneAt } from "./grid"
import type { Hero } from "./hero"
import type { Run } from "./state"
import { cutShots } from "./stepShots"
import { callBack } from "./callBack"
import { hitIn } from "./hits"

/** A weapon that has left the hand, and comes back to it. */
export type Thrown = Body & {
  isReturning: boolean
  /** For how many steps it has flown. */
  age: number
  /** What it has hit on this way already, by number. */
  struck: number[]
  /** What the blow that has thrown it does otherwise than the hero's stats. */
  blow: Hero["blow"]
  /** Which one in a row that was. */
  chain: number
}

const SIZE = 66
/** For so many steps it flies away, slower and slower. */
const OUT_STEPS = 27
/** How much of its speed goes up when it is thrown high. */
const HIGH = 0.98
const HOME_ACCELERATION = 1.7
const HOME_SPEED = 32
const HOME_WITHIN = 46
/** How much harder it hits on its way home. */
const HUNGER = 1.5

/** Throws the weapon the way that the hero looks. */
export const throwWeapon = ({ hero, stats }: Run) => {
  if (hero.thrown) return
  const { x, y, height, facing, isHigh } = hero
  const speed = (2 * stats.reach) / OUT_STEPS
  const up = isHigh ? HIGH : 0
  hero.thrown = {
    ...createBody(x, y - height / 2 + SIZE / 2, SIZE, SIZE),
    vx: facing * speed * Math.sqrt(1 - up ** 2),
    vy: -speed * up,
    isReturning: false,
    age: 0,
    struck: [],
    blow: hero.blow,
    chain: hero.chain,
  }
}

const flyOut = (run: Run, thrown: Thrown) => {
  const left = OUT_STEPS - thrown.age
  if (left <= 0) {
    callBack(thrown)
    return
  }
  // From full speed to none, in even steps.
  const slower = left / (left + 1)
  thrown.x += thrown.vx
  thrown.y += thrown.vy
  thrown.vx *= slower
  thrown.vy *= slower
  const { grid } = run.rooms[run.at]
  const front = thrown.x + (Math.sign(thrown.vx) * SIZE) / 2
  if (isStoneAt(grid, front, thrown.y - SIZE / 2)) callBack(thrown)
}

/** Flies to the hero, through everything. Tells whether it is there. */
const flyHome = ({ hero }: Run, thrown: Thrown): boolean => {
  const x = hero.x - thrown.x
  const y = hero.y - hero.height / 2 + SIZE / 2 - thrown.y
  const distance = Math.hypot(x, y)
  const faster = Math.hypot(thrown.vx, thrown.vy) + HOME_ACCELERATION
  const speed = Math.min(HOME_SPEED, faster, distance)
  thrown.vx = (x / Math.max(1, distance)) * speed
  thrown.vy = (y / Math.max(1, distance)) * speed
  thrown.x += thrown.vx
  thrown.y += thrown.vy
  return distance - speed < HOME_WITHIN
}

export const stepThrown = (run: Run) => {
  const { hero, stats, events } = run
  const { thrown } = hero
  if (!thrown) return
  holdStill(thrown)
  thrown.age += 1
  const isHome = thrown.isReturning && flyHome(run, thrown)
  if (!thrown.isReturning) flyOut(run, thrown)
  const box = boxOf(thrown)
  cutShots(run, box)
  const { damage, push, tipFrom, nearDamage } = { ...stats, ...thrown.blow }
  const isFar = Math.abs(thrown.x - hero.x) >= stats.reach * tipFrom
  const hunger = thrown.isReturning ? HUNGER : 1
  const takes = damage * hunger * (isFar ? 1 : nearDamage)
  const way = thrown.vx < 0 ? -1 : 1
  hitIn(run, box, () => takes, {
    kind: "throw",
    struck: thrown.struck,
    wayTo: () => way,
    pushTo: () => push,
  })
  if (!isHome) return
  hero.thrown = null
  events.push({ type: "catch", x: hero.x, y: hero.y - hero.height / 2 })
}
