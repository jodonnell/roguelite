import { enterRoom } from "@/src/sim/doors"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { FIGHTERS, PARTS, runIn } from "./fights"

/*
 * Somebody in haste, who runs into fights from anywhere and looks at nothing. What it
 * does is the same whatever happens, so the rules of before and of now can be compared.
 */

/** Runs to and fro through a room, jumps and swings by chance, and looks at nothing. */
export const inHaste = (seed: number) => () => {
  let random = seed * 7919 + 1
  const chance = () => {
    random = (random * 16807) % 2147483647
    return random / 2147483647
  }
  let way = chance() < 0.5 ? 1 : -1
  let left = 0
  let jumps = 0
  return {
    input: () => {
      left -= 1
      jumps -= 1
      if (left < 0) {
        way = chance() < 0.75 ? -way : 0
        left = way ? 50 + chance() * 200 : 20
      }
      if (jumps < -10 && chance() < 0.03) jumps = 24
      return {
        right: way > 0,
        left: way < 0,
        jump: jumps > 0,
        attack: chance() < 0.02,
      }
    },
  }
}

type Haste = Readonly<{ begin: () => Run; most: number; seed: number }>
/** So often each room is run through. */
const TIMES = 6

/** All rooms with foes, but for the halls of lords. */
const inAllRooms = Array.from({ length: PARTS * FIGHTERS.length }, (_, i) => {
  const [part, turn] = [Math.floor(i / FIGHTERS.length), i % FIGHTERS.length]
  const { castle, rooms: inside } = runIn(part, turn)
  return inside.flatMap(({ foes }, room) => {
    const { template, exits } = castle.rooms[room]
    const isHall = [castle.boss, castle.lodger].includes(room)
    if (!foes.length || isHall || rooms[template].kind === "boss") return []
    return Array.from({ length: TIMES }, (_, time) => {
      const begin = () => {
        const run = runIn(part, turn)
        enterRoom(run, room, exits[time % exits.length].door)
        return run
      }
      const name = `${part + 1}-haste-${template}-${turn}-${room}-${time}`
      return [name, { begin, most: 1500, seed: i * 1000 + room * 10 + time }]
    }) as [string, Haste][]
  })
}).flat()
export const hasty = new Map(inAllRooms)
