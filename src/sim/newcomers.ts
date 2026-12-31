import type { Almanac } from "./almanac"
import { boxOf } from "./body"
import { crowned, isFree } from "./champions/court"
import { type FoeName, foes } from "./foes"
import type { Foe } from "./foes/foe"
import { type Keeper, pick } from "./random"
import type { Plan } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, fitsAt, kindOf } from "./stepFoes"

/*
 * Has a castle hold only the foes that the family is ready for, and all those that
 * are new to it now. The pictures of rooms show any foe there is.
 */

const all = (Object.keys(foes) as FoeName[]).filter(
  (name) => !kindOf(name).isBoss && !kindOf(name).byCandle,
)

/** Another foe where this one is, if there is room for that. */
const inPlaceOf = (room: Room, foe: Foe, name: FoeName): Foe | null => {
  const { flies } = kindOf(name)
  // What flies can be over a floor too, but not the other way round.
  if (kindOf(foe.kind).flies && !flies) return null
  const { id, homeX, homeY } = foe
  if (!fitsAt(name, room.grid, homeX, homeY)) return null
  const other = createFoe(name, id, homeX, homeY)
  return isFree(room, boxOf(other)) ? other : null
}

const put = (room: Room, foe: Foe) => {
  room.foes = room.foes.map((one) => (one.id === foe.id ? foe : one))
}

/** Puts foes that are open in the places of those that aren't. */
export const replaceClosed = (keeper: Keeper, room: Room, { has }: Almanac) => {
  const open = all.filter((name) => has("foe", name))
  for (const foe of room.foes) {
    if (has("foe", foe.kind)) continue
    const isSame = (name: FoeName) =>
      !!kindOf(name).flies === !!kindOf(foe.kind).flies
    const others = open
      .filter(isSame)
      .flatMap((name) => inPlaceOf(room, foe, name) ?? [])
    if (others.length > 0) put(room, pick(keeper, others))
    else room.foes = room.foes.filter((other) => other !== foe)
  }
  room.lostFoes = room.foes.length
}

/** Sees to it that all foes that are new are somewhere in the castle. */
export const introduce = (
  keeper: Keeper,
  rooms: readonly Room[],
  { isNew }: Almanac,
) => {
  for (const name of all) {
    if (!isNew("foe", name)) continue
    if (rooms.some((room) => room.foes.some(({ kind }) => kind === name))) {
      continue
    }
    const places = rooms.flatMap((room) =>
      room.foes
        .filter(
          ({ kind, reign }) =>
            !reign && !kindOf(kind).isBoss && !isNew("foe", kind),
        )
        .flatMap((foe) => {
          const other = inPlaceOf(room, foe, name)
          return other ? [{ room, foe: other }] : []
        }),
    )
    if (places.length === 0) continue
    const { room, foe } = pick(keeper, places)
    put(room, foe)
  }
}

/** Leaves only so many foes in a room, from all over it. */
export const thinOut = (room: Room, most: number) => {
  const every = Math.max(1, room.foes.length / most)
  room.foes = room.foes.filter(
    (_, i) => Math.floor(i / every) !== Math.floor((i - 1) / every),
  )
  room.lostFoes = room.foes.length
}

/** Crowns one foe of a castle, if none is crowned yet. */
export const crownOne = (
  keeper: Keeper,
  rooms: readonly Room[],
  plans: readonly Plan[],
) => {
  if (rooms.some(({ foes: here }) => here.some(({ reign }) => reign))) return
  const lords = rooms.flatMap((room, i) => {
    const doors = plans[i].doors.map(({ box }) => box)
    return room.siege
      ? []
      : room.foes.flatMap((foe) => {
          const lord = crowned(foe, room, doors)
          return lord ? [{ room, lord }] : []
        })
  })
  if (lords.length === 0) return
  const { room, lord } = pick(keeper, lords)
  put(room, lord)
}
