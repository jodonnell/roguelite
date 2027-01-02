import { boxOf, type Box } from "@/src/sim/body"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { type Door, type Place, tell } from "./door"
import { kindOfDoor } from "./kind"
import { wind } from "./wind"

/*
 * A door that stands where nobody is does nothing. So it comes when it is called: for as
 * long as he holds his key after a slam, it flies to where he is, over all who are between
 * them, and through walls. So where he runs to says whom it gets.
 */

const SETS_OFF_AT = 9
const FASTER = 2.5
const MOST_SPEED = 30
/** As near as this it is there. */
const ARRIVES = 20
/** What it takes, as a part of what the door does. */
export const COME_DAMAGE = 1.2
const COME_PUSH = 1
/** As wide as its leaves flap. */
const HALF = 72
const HEIGHT = 136
/** A hatch comes sliding over the floor. */
const HATCH_HEIGHT = 50

export const comeBox = (run: Run, { x, y }: Readonly<Place>): Box => ({
  left: x - HALF,
  right: x + HALF,
  top: y - (kindOfDoor(run) === "hatch" ? HATCH_HEIGHT : HEIGHT),
  bottom: y,
})

/** The revolving door has something else to do while he holds the key. */
export const canCome = (run: Run) =>
  kindOfDoor(run) !== "revolving" && run.hero.held.attack && isAble(run)

const isAble = ({ hero }: Run) => hero.move !== "hurt"

export const setOff = (run: Run, door: Door, struck: number[]) => {
  door.comes = { steps: 0, speed: SETS_OFF_AT, struck }
  door.slam = null
  door.shove = 0
  tell(run, "come", 0, door)
}

/** Whether he would stand in stone if he came out of it here. */
const isInStone = (run: Run, { x, y }: Place) => {
  const { left, right, top } = boxOf({ ...run.hero, x, y })
  const { grid } = run.rooms[run.at]
  return [left + 1, x, right - 1].some((aside) =>
    [top + 1, (top + y) / 2, y - 1].some((at) => isStoneAt(grid, aside, at)),
  )
}

/**
 * Where he comes out of it: there, or as near as he has room, on its way to him. He may be
 * in a hurry while it is still on its way through a wall.
 */
export const wayOut = (run: Run, door: Door): Place => {
  const { x, y } = door
  if (!door.comes) return { x, y }
  const { hero } = run
  const [aside, down] = [hero.x - x, hero.y - y]
  const far = Math.hypot(aside, down)
  for (let gone = 0; gone < far; gone += CELL / 4) {
    const there = {
      x: x + (aside / far) * gone,
      y: y + (down / far) * gone,
    }
    if (!isInStone(run, there)) return there
  }
  return { x: hero.x, y: hero.y }
}

/** How far down a hatch falls from here: onto a floor where he has room to come out. */
export const hatchFloor = (run: Run, { x, y }: Place): number => {
  const { grid } = run.rooms[run.at]
  const middle = floorUnder(grid, x, y - 1)
  if (middle === null) return y
  const { left, right } = boxOf({ ...run.hero, x, y })
  const sides = [left + 1, right - 1].map(
    (aside) => floorUnder(grid, aside, y - 1) ?? middle,
  )
  return Math.min(middle, ...sides)
}

const stop = (run: Run, door: Door) => {
  door.comes = null
  if (kindOfDoor(run) === "hatch") door.y = hatchFloor(run, door)
  tell(run, "stand", 0, door)
}

export const stepCome = (run: Run, door: Door) => {
  const { comes } = door
  if (!comes) return
  const { hero } = run
  const [aside, down] = [hero.x - door.x, hero.y - door.y]
  const far = Math.hypot(aside, down)
  comes.steps += 1
  const isThere = far <= Math.max(ARRIVES, comes.speed)
  if (isThere) Object.assign(door, { x: hero.x, y: hero.y })
  else {
    door.x += (aside / far) * comes.speed
    door.y += (down / far) * comes.speed
  }
  comes.speed = Math.min(MOST_SPEED, comes.speed + FASTER)
  const way = aside < 0 ? -1 : 1
  const { struck } = comes
  const count = struck.length
  hitIn(run, comeBox(run, door), () => run.stats.doorDamage * COME_DAMAGE, {
    kind: "knack",
    struck,
    wayTo: () => way,
    pushTo: () => COME_PUSH * run.stats.push,
  })
  const hit = struck.slice(count)
  if (run.rooms[run.at].foes.some(({ id }) => hit.includes(id))) wind(run, door)
  const wantsOn = hero.held.attack && isAble(run)
  if (isThere || (!wantsOn && !isInStone(run, door))) stop(run, door)
}
