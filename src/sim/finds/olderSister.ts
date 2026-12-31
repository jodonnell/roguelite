import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { bounce, isPlunging } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { burst, UNCUT } from "@/src/sim/stepShots"
import { plungeBox, swingBox } from "@/src/sim/strike"
import type { Find, Thing } from "./find"
import {
  floorUnder,
  foesNear,
  helpOf,
  heroMiddle,
  hit,
  isRested,
  putThing,
  rest,
  tell,
} from "./harm"

/** She is larger than he is, and doesn't let one forget it. */
export const SISTER = { width: 108, height: 172 }
/** So far from his middle to hers. */
const BEFORE = 84
export const SISTER_REACH = 250
const BLOW = 0.6
/** Each blow makes her ring, but none makes her ring twice. */
const RESTS = 14
/** He has to be this fast to make her ring with his own bell. */
const RAMS_FROM = 10

const boxOfSister = ({ x, y }: Thing): Box => ({
  left: x - SISTER.width / 2,
  right: x + SISTER.width / 2,
  top: y - SISTER.height / 2,
  bottom: y + SISTER.height / 2,
})

/** Right before him, so that his next blow meets her, if there is room for her. */
const placeFor = (run: Run) => {
  const { hero, rooms, at } = run
  const { grid } = rooms[at]
  const { x, y } = heroMiddle(run)
  const ahead = x + hero.facing * BEFORE
  const edge = ahead + (hero.facing * SISTER.width) / 2
  const under = isStoneAt(grid, edge, y) ? null : floorUnder(grid, ahead, y)
  if (under !== null && Math.abs(under - hero.y) < CELL) {
    return { x: ahead, floor: under }
  }
  const floor = floorUnder(grid, x, y)
  return floor === null ? null : { x, floor }
}

const stand = (run: Run) => {
  const place = placeFor(run)
  if (!place) return
  const { x, floor } = place
  const { finds } = run
  finds.things = finds.things.filter(({ find }) => find !== "olderSister")
  putThing(run, {
    find: "olderSister",
    x,
    y: floor - SISTER.height / 2,
    reach: SISTER_REACH,
    lasts: Infinity,
  })
  tell(run, "olderSister", { x, y: floor }, 0)
}

/** Whether his bell rings just now, which she can't hear without joining in. */
const hearsHim = ({ events }: Run) =>
  events.some(
    (event) =>
      event.type === "knack" && /^(ring|tolled|mighty 3)/.test(event.what),
  )

const isStruck = (run: Run, box: Box): boolean => {
  const { hero, stats } = run
  const swing = swingBox(hero, stats)
  if (swing && overlaps(swing, box)) return true
  if (hero.thrown && overlaps(boxOf(hero.thrown), box)) return true
  const isRamming = hero.move === "dash" || hero.move === "knack"
  return (
    isRamming && Math.abs(hero.vx) > RAMS_FROM && overlaps(boxOf(hero), box)
  )
}

/** Small things that fly at her break on her. */
const catchShots = (run: Run, box: Box): boolean => {
  const caught = run.shots.filter(
    (shot) =>
      !shot.isFriendly &&
      !UNCUT.includes(shot.look) &&
      overlaps(boxOf(shot), box),
  )
  for (const shot of caught) burst(run, shot)
  return caught.length > 0
}

export const olderSister: Find = {
  name: "The Bell's Older Sister",
  line: "She says the same as he does, only louder, and she stays.",
  does: "Your knack leaves a bell. Hit it!",
  more: "Its ring hurts all around it. It rings with you.",
  theme: "helpers",
  hero: "bellguard",
  on: {
    knack(run, { what }) {
      if (what === "duck") stand(run)
    },
  },
  move(run, sister) {
    const box = boxOfSister(sister)
    const { hero, stats, events } = run
    const isShot = catchShots(run, box)
    const isPlunged = isPlunging(hero) && overlaps(plungeBox(hero), box)
    if (!isRested(run, "olderSister") || sister.age < RESTS) return
    if (!isShot && !isPlunged && !isStruck(run, box) && !hearsHim(run)) return
    rest(run, "olderSister", RESTS)
    sister.since = sister.age
    // She sways away from whoever has struck her.
    sister.facing = hero.x < sister.x ? 1 : -1
    if (isPlunged) bounce(hero, stats, events)
    const from = { x: sister.x, y: sister.y }
    tell(run, "olderSister", from, SISTER_REACH)
    for (const foe of foesNear(run, from, SISTER_REACH)) {
      hit(run, foe, helpOf(run) * BLOW, from.x)
    }
  },
}
