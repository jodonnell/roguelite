import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { nextIdIn } from "@/src/sim/room"
import { PROPS } from "@/src/sim/props"
import { draw, type Keeper, pick, shuffled } from "@/src/sim/random"
import { spotsIn } from "@/src/sim/secrets/places"
import type { Run } from "@/src/sim/state"
import { hallsForWayHome, sideHalls } from "@/src/sim/waysOn"
import { hatOf, hatsOut } from "./lost"
import { type HatVow, payFor, type VowKind } from "./vow"

const SHARE = 0.33

/** How much room it has, in cells, and what will do if there isn't as much. */
const NEEDS = [
  { aside: 2, over: 4 },
  { aside: 1, over: 3 },
  { aside: 0, over: 3 },
]
/** It is no nearer to a door than this, where there is room enough. */
const FROM_DOOR = 8 * CELL
/** Who walks by on the floor has it. */
const WIDE = 104
const HIGH = 70
const MOST_JARS = 3
const JARS_APART = 1.5 * CELL

type Spot = Readonly<{ x: number; y: number }>

/** The halls where it may lie: off the way first, and not where somebody is taken home. */
const hallsFor = (run: Run, keeper: Keeper): number[] => {
  const { castle, rooms, homeward } = run
  const aside = sideHalls(castle)
  const others = hallsForWayHome(castle).filter((one) => !aside.includes(one))
  const isFree = (room: number) =>
    !rooms[room].siege && !homeward.ways.some((way) => way.room === room)
  const all = [...shuffled(keeper, aside), ...shuffled(keeper, others)]
  return [...all.filter(isFree), ...all.filter((room) => !isFree(room))]
}

const placeIn = (run: Run, room: number, keeper: Keeper): Spot | null => {
  const { doors } = run.rooms[room]
  const isFar = ({ x, y }: Spot) =>
    doors.every(
      ({ box }) => Math.hypot(box.left - x, box.bottom - y) > FROM_DOOR,
    )
  for (const need of NEEDS) {
    const spots = spotsIn(run, room, need)
    const far = spots.filter(isFar)
    if (spots.length > 0) return pick(keeper, far.length > 0 ? far : spots)
  }
  return null
}

/** What else was left behind lies about it. */
const putJars = (run: Run, room: number, hat: Spot, keeper: Keeper) => {
  const { props } = run.rooms[room]
  const jars = 1 + draw(keeper, MOST_JARS)
  const spots = spotsIn(run, room, { aside: 0, over: 3 })
    .filter(({ x, y }) => y === hat.y && Math.abs(x - hat.x) >= JARS_APART)
    .sort((a, b) => Math.abs(a.x - hat.x) - Math.abs(b.x - hat.x))
  const taken: Spot[] = []
  for (const spot of spots) {
    if (taken.length === jars) break
    if (taken.some(({ x }) => Math.abs(x - spot.x) < JARS_APART)) continue
    taken.push(spot)
    const { hits } = PROPS.jar
    props.push({ kind: "jar", id: nextIdIn(run.rooms[room]), ...spot, hits })
  }
}

/** To find the hat of who fell, which lies near there, and can be seen. */
export const hat: VowKind<HatVow> = {
  offers: (past) =>
    hatsOut(past.family).map((one) => ({
      kind: "hat",
      of: hatOf(one),
      part: one.part ?? 0,
      isLast: one === past.family.at(-1),
      pays: payFor(past, SHARE),
    })),
  lay(run, sworn, { part, isLast }, keeper) {
    if (part !== run.part) return
    for (const room of hallsFor(run, keeper)) {
      const spot = placeIn(run, room, keeper)
      if (!spot) continue
      sworn.place = { room, ...spot }
      if (isLast) putJars(run, room, spot, keeper)
      return
    }
  },
  isKept({ hero, at, ending }, { place }) {
    if (!place || place.room !== at || ending) return false
    const { x, y } = place
    const box = {
      left: x - WIDE / 2,
      right: x + WIDE / 2,
      top: y - HIGH,
      bottom: y,
    }
    return overlaps(boxOf(hero), box)
  },
}
