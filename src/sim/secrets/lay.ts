import { isAtBeginning } from "@/src/sim/entrance"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { hasAllHidden } from "@/src/sim/hidden/lay"
import type { Keeper } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { secrets } from "./index"
import {
  ODDMENT_NAMES,
  type OddmentName,
  SECRET_NAMES,
  type SecretName,
} from "./names"
import { oddments } from "./oddments"
import { shuffled } from "./places"
import { isWholeRecipe } from "./recipe"
import { isOddment, type Laid, type SecretKind } from "./secret"
import { isWhole, PANES_EACH } from "./window"

/** So many rooms of each part keep a pane, and so many are small, or more in a large one. */
const PANED = 4
const SMALL = 3
const MANY_ROOMS = 12
/** There are never fewer than this, even if two have to share a room. */
export const FEWEST = 4
export const MOST = PANED + SMALL + 1
/** So many of those with panes take a while: they lead elsewhere, or have to be thought about. */
export const LARGE: readonly SecretName[] = [
  "roomBehind",
  "sealedDoor",
  "tellingWindow",
  "strayKey",
  "foesBell",
]
export const MOST_LARGE = 2

/**
 * What the first heir may come upon. Each of them is understood by looking at it, or
 * happens to whoever plays about. They lie where that heir has learned all it needs.
 */
export const FIRST_ONES: readonly OddmentName[] = [
  "dizzyAunt",
  "frontRow",
  "shadowJar",
  "tableForTwo",
]
export const FIRST_COUNT = 2
const FIRST_ROOMS: readonly RoomName[] = ["bandRoom", "guardRoom", "giantTable"]
/** One that hangs as high as a window that teaches would hide its keys, and is only here. */
const HANGS_HIGH: readonly OddmentName[] = ["dizzyAunt", "shadowJar"]
const WITHOUT_WINDOWS: readonly RoomName[] = ["giantTable"]

const roomsOf = ({ room, sign, way }: Laid) => [
  room,
  ...(sign ? [sign.room] : []),
  ...(way ? [way.to] : []),
]

/** Those that the family still misses something of come first, or it would look forever. */
const inOrder = <Name>(
  keeper: Keeper,
  names: readonly Name[],
  isMissed: (name: Name) => boolean,
): Name[] => {
  const all = shuffled(keeper, names)
  return [...all.filter(isMissed), ...all.filter((name) => !isMissed(name))]
}

/** Hides one in one of these rooms. Tells whether there was a place for it. */
const hide = (
  run: Run,
  keeper: Keeper,
  among: readonly number[],
  { lay }: SecretKind,
): boolean => {
  const isBeside = (room: number) =>
    run.hidden.ways.some((way) => way.room === room)
  const mixed = shuffled(keeper, among)
  // Rather not beside the way into a hidden room, where there is enough to be found.
  const rooms = [
    ...mixed.filter((room) => !isBeside(room)),
    ...mixed.filter(isBeside),
  ]
  const one = rooms.length > 0 && lay({ run, keeper, rooms })
  if (one) run.secrets.laid.push(one)
  return !!one
}

/** Hides the next of these that there is a place for, and takes it from the list. */
const hideNext = <Name>(
  names: Name[],
  isAllowed: (name: Name) => boolean,
  tryIt: (name: Name) => boolean,
): boolean => {
  let i = 0
  while (i < names.length) {
    if (isAllowed(names[i])) {
      const [name] = names.splice(i, 1)
      if (tryIt(name)) return true
    } else i += 1
  }
  return false
}

/**
 * Hides secrets in this part of the castle, large and small ones by turns, each in a room of its
 * own, for as long as there are rooms.
 */
export const placeSecrets = (run: Run) => {
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x5ec2e7) >>> 0 }
  const { castle } = run
  const isWholeSoup = isWholeRecipe(run.recipe)
  const isFirst = run.gone === 0
  const order = inOrder<OddmentName>(
    keeper,
    isFirst ? FIRST_ONES : ODDMENT_NAMES,
    (name) => isWholeSoup || !run.recipe.includes(name),
  )
  const small = [...order]
  const { laid } = run.secrets
  /** Those of these rooms that have none yet, or none of the kind that is asked about. */
  const free = (
    among: readonly number[],
    isLike: (one: Laid) => boolean = () => true,
  ) => {
    const used = new Set(laid.filter(isLike).flatMap(roomsOf))
    return among.filter((room) => !used.has(room))
  }
  const roomsWhere = (isGood: (template: RoomName, room: number) => boolean) =>
    castle.rooms.flatMap(({ template }, room) => {
      // Nobody searches an entrance each time, nor while there is something to learn.
      if (isAtBeginning(run, room)) return []
      return isGood(template, room) ? [room] : []
    })
  if (isFirst) {
    // The first castle teaches, and one can't learn two things at a time.
    const later = roomsWhere((template) => FIRST_ROOMS.includes(template))
    const high = roomsWhere((template) => WITHOUT_WINDOWS.includes(template))
    const roomsFor = (name: OddmentName) =>
      HANGS_HIGH.includes(name) ? high : later
    for (let i = 0; i < FIRST_COUNT; i += 1) {
      hideNext(
        small,
        () => true,
        (name) => hide(run, keeper, free(roomsFor(name)), oddments[name]),
      )
    }
    return
  }
  // Whoever lives in the castle has enough to say without them.
  const all = roomsWhere((template, room) => {
    const { kind } = rooms[template]
    const isLived = room === castle.boss || room === castle.lodger
    return !isLived && kind !== "nook" && kind !== "hidden"
  })
  const beside = new Set(run.hidden.ways.map(({ room }) => room))
  const roomy = all.filter((room) => !beside.has(room))
  const paned = inOrder(
    keeper,
    SECRET_NAMES,
    (name) => isWhole(run.panes) || (run.panes[name] ?? 0) < PANES_EACH,
  )
  let large = 0
  const hidePaned = () =>
    hideNext(
      paned,
      (name) =>
        (large < MOST_LARGE || !LARGE.includes(name)) &&
        (name !== "roomBehind" || !hasAllHidden(run)),
      (name) => {
        // Those that take a while leave the room of a hidden way alone.
        const among = LARGE.includes(name) ? roomy : all
        const isHidden = hide(run, keeper, free(among), secrets[name])
        if (isHidden && LARGE.includes(name)) large += 1
        return isHidden
      },
    )
  const hideSmall = (among: readonly number[]) =>
    hideNext(
      small,
      () => true,
      (name) => hide(run, keeper, among, oddments[name]),
    )
  const isLarge = castle.rooms.length - beside.size >= MANY_ROOMS
  const smallOnes = SMALL + (isLarge ? 1 : 0)
  for (let i = 0; i < Math.max(PANED, smallOnes); i += 1) {
    if (i < PANED) hidePaned()
    if (i < smallOnes) hideSmall(free(all))
  }
  // Some that had no place in an empty room have one beside another. In the smallest castles
  // even two small ones have to share.
  const besideLarge = () => free(all, ({ kind }) => isOddment(kind))
  for (const among of [besideLarge, () => all]) {
    small.splice(
      0,
      small.length,
      ...order.filter((name) => laid.every(({ kind }) => kind !== name)),
    )
    while (laid.length < FEWEST && small.length > 0) hideSmall(among())
  }
}
