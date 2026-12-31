import { type Body, boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { ownWays } from "@/src/sim/ownWays"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { ON_FLOOR } from "@/src/sim/stepShots"
import {
  conjure,
  type Conjured,
  daze,
  foesHere,
  groundBelow,
  isFree,
  isSteady,
  type Spell,
  tell,
} from "./spell"

export const WIDTH = 84
export const HEIGHT = 138
/** What gets to so near the middle of one goes through it. */
const OPENING = 16
/** How far ahead they are: the first, and the second at the nearest and farthest. */
const FIRST = 2 * CELL
const NEAREST = 7 * CELL
const FARTHEST = 14 * CELL
/** How much higher or lower the ground at the other may be. */
const HIGHER = 6
/** They open in so many steps. */
export const OPENING_STEPS = 14
const LASTS = 600
const DAZED_STEPS = 50
/** What was thrown comes out as the hero's own, and hits as hard as this. */
const SHOT_DAMAGE = 1.4
const FASTER = 1.2
const FASTEST = 34

type Place = Readonly<{ x: number; y: number }>

/** A place on the ground there, where a door has room. */
const placeAt = (run: Run, x: number): Place | null => {
  const { grid } = run.rooms[run.at]
  const { y } = run.hero
  // As high as the hero is at best, or lower, or higher.
  const starts = Array.from({ length: HIGHER + 1 }, (_, i) => y - 1 - i * CELL)
  for (const start of starts) {
    const ground = groundBelow(grid, x, start, HIGHER)
    if (ground === null) continue
    const box = {
      left: x - WIDTH / 2,
      right: x + WIDTH / 2,
      top: ground - HEIGHT,
      bottom: ground - 1,
    }
    if (isFree(grid, { ...box, bottom: ground - WIDTH / 2 })) {
      return { x, y: ground }
    }
  }
  return null
}

/** The way that it looks, or back, if there is no room ahead. */
const placesFor = (run: Run): readonly [Place, Place] | null => {
  const { x, facing } = run.hero
  for (const way of [facing, -facing]) {
    const first = placeAt(run, x + way * FIRST)
    if (!first) continue
    for (let far = FARTHEST; far >= NEAREST; far -= CELL / 2) {
      const second = placeAt(run, x + way * far)
      if (second) return [first, second]
    }
  }
  return null
}

/** Whether something goes into a door in this step. */
const goesIn = (body: Body, door: Conjured) => {
  const [from, to] = [body.wasX, body.x].map((x) => x - door.x)
  const isThrough = from * to < 0 && Math.abs(to - from) < 2 * CELL
  const isIn = Math.abs(to) < OPENING && Math.abs(to) < Math.abs(from)
  const box = { ...boxOf(door), left: -Infinity, right: Infinity }
  return (isThrough || isIn) && overlaps(boxOf(body), box)
}

/** Puts it before the other door, on its way as before, if it has room there. */
const letOut = (
  run: Run,
  body: Body,
  [from, to]: readonly [Conjured, Conjured],
): boolean => {
  const way = Math.sign(body.x - body.wasX) || Math.sign(body.vx) || 1
  const x = to.x + way * (OPENING + 6)
  const y = to.y - Math.max(0, from.y - body.y)
  const { grid } = run.rooms[run.at]
  const box = boxOf({ ...body, x, y })
  if (!isFree(grid, { ...box, bottom: box.bottom - 2 })) return false
  Object.assign(body, { x, y, wasX: x, wasY: y })
  for (const door of [from, to]) tell(run, door, "worked")
  return true
}

/** Not all shots fly: some lie or roll on the floor, and some know their way. */
const canPass = ({ look }: Shot) => !ON_FLOOR.includes(look) && !ownWays[look]

const letThrough = (run: Run, pair: readonly [Conjured, Conjured]) => {
  const [door] = pair
  const { hero } = run
  if (hero.move !== "hurt" && goesIn(hero, door)) letOut(run, hero, pair)
  for (const foe of foesHere(run)) {
    if (isSteady(foe) || kindOf(foe.kind).height > HEIGHT) continue
    if (goesIn(foe, door) && letOut(run, foe, pair)) daze(foe, DAZED_STEPS)
  }
  for (const shot of run.shots) {
    if (!canPass(shot) || !goesIn(shot, door)) continue
    if (!letOut(run, shot, pair) || shot.isFriendly) continue
    shot.isFriendly = true
    shot.damage = Math.max(shot.damage, door.might * SHOT_DAMAGE)
  }
  for (const thing of run.conjured) {
    if (thing.look !== "standing" && thing.look !== "frame") continue
    if (!goesIn(thing, door) || !letOut(run, thing, pair)) continue
    thing.vx = Math.max(-FASTEST, Math.min(FASTEST, thing.vx * FASTER))
    thing.struck = []
    thing.count = 0
  }
}

export const sameDoorTwice: Spell = {
  name: "The Same Door Twice",
  blurb: "Two doors. What goes in at one comes out at the other.",
  cost: 130,
  cast(run) {
    const places = placesFor(run)
    if (!places) return false
    const spell = "sameDoorTwice"
    run.conjured = run.conjured.filter((thing) => thing.spell !== spell)
    const size = { width: WIDTH, height: HEIGHT }
    for (const place of places) {
      conjure(run, { spell, look: "door", ...place, ...size })
    }
    return true
  },
  step(run, thing) {
    if (thing.age < OPENING_STEPS) return true
    // It counts for how long it has been open.
    thing.count += 1
    const twin = run.conjured.find(
      (one) => one.look === "door" && one !== thing,
    )
    if (twin && twin.count > 0) letThrough(run, [thing, twin])
    if (thing.age < LASTS) return true
    tell(run, thing, "ended")
    return false
  },
}
