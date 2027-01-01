import { boldnessAt } from "@/src/sim/climb"
import { draw, type Keeper } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { rooms as templates } from "@/src/sim/rooms"
import { type RoomTemplate, wayOf } from "@/src/sim/rooms/template"
import { planOf } from "@/src/sim/rooms/plans"
import { type Need, shuffled, spotsIn } from "@/src/sim/secrets/places"
import { isOddment, put } from "@/src/sim/secrets/secret"
import { mapOf, placeKey } from "@/src/sim/secrets/ways"
import type { Run } from "@/src/sim/state"
import type { Lore } from "./lore"
import type { Place } from "@/src/sim/doors"
import { arrive } from "./goIn"
import { greatThings } from "./great"
import { BED_PART, isDressed, UNDER_BED, wornIn } from "./nobody"
import { HIDDEN_NAMES, type HiddenName, NEXT_DOOR } from "./names"
import { hiddenRooms } from "./ways"

/** So many are in one part at most, with the room behind a room. */
const MOST = 2

/** Its way in is so small that there is a place for it in nearly every castle. */
const FITS_ANYWHERE: HiddenName = "smallHouse"

const kindIn = ({ castle }: Run, room: number): RoomTemplate["kind"] =>
  templates[castle.rooms[room].template].kind

/** The rooms where nobody lives, waits or keeps something great. */
const hostsIn = (run: Run): number[] => {
  const { castle, secrets, folk, finds } = run
  const taken = new Set([
    castle.start,
    castle.boss,
    castle.lodger,
    finds.seller?.room,
    ...folk.guests.map(({ room }) => room),
    ...secrets.laid
      .filter(({ kind }) => !isOddment(kind))
      .flatMap(({ room, sign, way, keptIn }) => [
        room,
        sign?.room,
        way?.to,
        keptIn,
      ]),
  ])
  return castle.rooms.flatMap((_, room) => {
    const kind = kindIn(run, room)
    const isOther = kind === "nook" || kind === "hidden"
    return taken.has(room) || isOther || run.rooms[room].siege ? [] : [room]
  })
}

type Fit = Readonly<{ door: number; column: number; row: number }>

/** Whether a room of this kind would be in the way of nothing at a place on the map. */
const freeOn = (run: Run, kind: HiddenName) => {
  const map = mapOf(run)
  const { screens } = planOf(kind)
  return ({ column, row }: { column: number; row: number }) =>
    screens.every(
      (one) =>
        !map.has(placeKey({ column: column + one.column, row: row + one.row })),
    )
}

/** Where on the map it can go, so that one of its doors is at a screen of this room. */
const fitsBy = (run: Run, kind: HiddenName, host: number): Fit[] => {
  const isFree = freeOn(run, kind)
  const plan = planOf(kind)
  const { column, row } = run.castle.rooms[host]
  return run.rooms[host].screens.flatMap((at) =>
    plan.doors.flatMap(({ side, screen }, door) => {
      const [right, down] = wayOf(side)
      const place = {
        column: column + at.column - right - screen.column,
        row: row + at.row - down - screen.row,
      }
      return isFree(place) ? [{ door, ...place }] : []
    }),
  )
}

/** The free place on the map that is nearest to this room, though not next to it. */
const fitNear = (run: Run, kind: HiddenName, host: number): Fit => {
  const isFree = freeOn(run, kind)
  const { column, row } = run.castle.rooms[host]
  for (let far = 1; ; far += 1) {
    for (let right = -far; right <= far; right += 1) {
      const down = far - Math.abs(right)
      for (const by of [down, -down]) {
        const place = { column: column + right, row: row + by }
        if (isFree(place)) return { door: 0, ...place }
      }
    }
  }
}

/** Builds it there, behind a way in that is put at that place of the host. */
const build = (
  run: Run,
  kind: HiddenName,
  host: number,
  { door, ...place }: Fit,
  spot: Place,
) => {
  const { away } = run.castle.rooms[host]
  const to = run.castle.rooms.length
  const plan = planOf(kind)
  run.castle = {
    ...run.castle,
    rooms: [
      ...run.castle.rooms,
      { template: kind, ...place, exits: [], away: away + 1 },
    ],
  }
  const { startColor } = run.rooms[run.castle.boss]
  const { furniture }: RoomTemplate = templates[kind]
  const room = createRoom(plan, [plan.doors[door]], startColor, furniture)
  room.riches = run.rooms[host].riches
  room.boldness = boldnessAt(away + 1, run.castle, run.part)
  // It is painted with its door, but has none that anybody could know of.
  room.painted = { grid: room.grid, doors: room.doors }
  room.doors = []
  run.rooms.push(room)
  const piece = put({ run }, host, hiddenRooms[kind].way, spot)
  run.hidden.ways.push({ kind, room: host, piece, to, door })
}

const layIn = (
  run: Run,
  keeper: Keeper,
  kind: HiddenName,
  host: number,
  needs: Need = hiddenRooms[kind],
): boolean => {
  const [fit] = shuffled(keeper, fitsBy(run, kind, host))
  if (!fit) return false
  const [spot] = shuffled(keeper, spotsIn(run, host, needs))
  if (!spot) return false
  build(run, kind, host, fit, spot)
  return true
}

/** Those that the family hasn't seen come first. */
const inOrder = (keeper: Keeper, { seen }: Lore): HiddenName[] => {
  const names = shuffled(
    keeper,
    HIDDEN_NAMES.filter((name) => name !== NEXT_DOOR),
  )
  const isNew = (name: HiddenName) => !seen.includes(name)
  return [...names.filter(isNew), ...names.filter((name) => !isNew(name))]
}

/** Where else something can stand, if need be: beside whatever is there. */
const othersIn = (run: Run, hosts: readonly number[]): number[] =>
  run.castle.rooms.flatMap(({ away }, room) => {
    const { boss, lodger } = run.castle
    const isEnd = room === boss || room === lodger || away === 0
    const kind = kindIn(run, room)
    const isOther = kind === "nook" || kind === "hidden"
    return isEnd || isOther || hosts.includes(room) ? [] : [room]
  })

/** Puts what is in the small house into the castle, for whoever is not that small. */
const placeGreat = (run: Run, keeper: Keeper, { small }: Lore) => {
  const { hidden } = run
  const taken = hidden.ways.map(({ room }) => room)
  const isFree = (room: number) => !taken.includes(room)
  const hosts = shuffled(keeper, hostsIn(run).filter(isFree))
  // It is only large. If need be, it stands beside something else that is odd.
  for (const room of [...hosts, ...othersIn(run, hosts)]) {
    const [spot] = shuffled(keeper, spotsIn(run, room, { aside: 2, over: 4 }))
    if (!spot) continue
    hidden.great = { toy: small, room }
    const piece = put({ run }, room, greatThings[small], spot)
    const house = hidden.ways.find(({ kind }) => kind === "smallHouse")
    // Last, as one comes back by the first way that leads there.
    if (small === "door" && house) hidden.ways.push({ ...house, room, piece })
    return
  }
}

/** What Nobody wears, or the bed that he is under. */
const placeNobody = (run: Run, keeper: Keeper, { worn }: Lore) => {
  const one = wornIn(run.part)
  const isBed = run.part === BED_PART
  if (!isBed && (!one || worn.includes(one))) return
  const taken = run.hidden.ways.map(({ room }) => room)
  const hosts = shuffled(keeper, hostsIn(run)).filter(
    (room) => !taken.includes(room) && room !== run.hidden.great?.room,
  )
  const { aside, over } = hiddenRooms[UNDER_BED]
  const isPutIn = (room: number, needs: Need) => {
    // Only for whoever may go in is there something to go into.
    if (isBed && isDressed(run)) {
      return layIn(run, keeper, UNDER_BED, room, needs)
    }
    const [spot] = shuffled(keeper, spotsIn(run, room, needs))
    if (spot) put({ run }, room, isBed ? "leadBed" : "leftBehind", spot)
    return !!spot
  }
  // Rather where there is also room for whoever strikes the lamp.
  const all = [...hosts, ...othersIn(run, hosts)]
  const isThere = [aside + 1, aside].some((wide) =>
    all.some((room) => isPutIn(room, { aside: wide, over })),
  )
  if (isThere || !isBed) return
  // One goes under it and through no wall, so his hall doesn't have to be next door.
  for (const room of all) {
    const [spot] = shuffled(keeper, spotsIn(run, room, { aside, over }))
    if (!spot) continue
    build(run, UNDER_BED, room, fitNear(run, UNDER_BED, room), spot)
    return
  }
}

/** Somewhere on the map where nothing else is. */
const FAR_OFF = { door: 0, column: -40, row: 0 }

/** Goes straight to him, for whoever looks into the game. */
export const goToHall = (run: Run) => {
  const toHim = () => run.hidden.ways.find(({ kind }) => kind === UNDER_BED)
  if (!toHim()) build(run, UNDER_BED, run.at, FAR_OFF, run.hero)
  const way = toHim()
  if (way) arrive(run, way)
}

/** Has the run begin in the small house, by its door on the title. */
const beginSmall = (run: Run) => {
  const way = run.hidden.ways.find(({ kind }) => kind === "smallHouse")
  if (!way) return
  run.hidden.isChoosing = true
  arrive(run, way)
  run.events = []
}

/** Those that have a room of their own by now, with the kitchen among them. */
const countHidden = (run: Run) =>
  run.castle.rooms.filter((_, room) => kindIn(run, room) === "hidden").length

/** Whether there are as many already as one part has. */
export const hasAllHidden = (run: Run) => countHidden(run) >= MOST

/**
 * Hides one or two rooms in this part, if there is anybody who could tell of them. Their
 * ways in need more space than most secrets, so this comes before all of those.
 */
export const placeHidden = (run: Run, isBySmallDoor = false) => {
  const { lore, ways } = run.hidden
  // The first castle teaches, and one can't learn two things at a time.
  if (!lore || run.gone === 0) return
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x41dde7) >>> 0 }
  const isLaid = (kind: HiddenName) =>
    shuffled(
      keeper,
      hostsIn(run).filter((room) => ways.every((way) => way.room !== room)),
    ).some((host) => layIn(run, keeper, kind, host))
  // A door has to lead somewhere.
  const needsHouse = isBySmallDoor || lore.small === "door"
  if (needsHouse && !isLaid("smallHouse")) {
    // It is better off beside whatever else, or in the entrance, than nowhere.
    const { rooms, start, boss } = run.castle
    const others = rooms.flatMap((_, room) => {
      const kind = kindIn(run, room)
      const isOther = kind === "nook" || kind === "hidden"
      return room === start || room === boss || isOther ? [] : [room]
    })
    ;[...others, start].some((room) => layIn(run, keeper, "smallHouse", room))
  }
  const count = Math.max(ways.length, 1 + draw(keeper, MOST))
  const order = inOrder(keeper, lore)
  // One that fits nearly everywhere would stand in for all others, and be there half of the
  // time. So its turn has to come first, or there has to be nothing else.
  const isStandIn = order.indexOf(FITS_ANYWHERE) >= count
  const inTurn = order.filter((kind) => !isStandIn || kind !== FITS_ANYWHERE)
  for (const kind of inTurn) {
    if (ways.length >= count) break
    if (ways.every((way) => way.kind !== kind)) isLaid(kind)
  }
  if (ways.length === 0) isLaid(FITS_ANYWHERE)
}

/** Puts down all else that a family finds out in the course of many ringers. */
export const placeLegends = (run: Run, isBySmallDoor = false) => {
  const { lore } = run.hidden
  if (!lore || run.gone === 0) return
  const keeper = { random: (run.random ^ 0x1e6e5d) >>> 0 }
  placeGreat(run, keeper, lore)
  // Whoever is behind the first wall of all is there only once.
  if (run.part === run.from) {
    layIn(run, keeper, NEXT_DOOR, run.castle.start)
  }
  placeNobody(run, keeper, lore)
  if (isBySmallDoor) beginSmall(run)
}
