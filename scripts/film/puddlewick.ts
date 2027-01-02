import { crown } from "@/src/sim/champions/crown"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { alone, inRoom, put, type Press, type Scene } from "./stage"

/* The old candle, in rooms that it lives in. */

const KITCHEN = { room: "sunkenKitchen", floor: 34, column: 14 } as const

type Take = Readonly<{
  away?: number
  count?: number
  press?: Press
  steps?: number
  skips?: number
  hero?: HeroName
  room?: Readonly<{ room: RoomName; floor: number; column: number }>
  isWarded?: boolean
  isCrowned?: boolean
  facing?: -1 | 1
}>

const candles =
  ({
    away = 5,
    count = 1,
    press,
    steps = 250,
    skips = 20,
    hero,
    room = KITCHEN,
    isWarded = false,
    isCrowned = false,
    facing = -1,
  }: Take) =>
  (): Scene =>
    inRoom({
      ...room,
      hero,
      stage(run) {
        alone(run)
        // Nobody naps in these.
        run.heir = { ...run.heir, quirk: "storyteller" }
        if (isWarded) run.hero.safeSteps = 9999
        for (let i = 0; i < count; i += 1) {
          const foe = put(run, "puddlewick", {
            away: away + i * 2.4,
            health: 30,
          })
          foe.stunSteps = 1
          foe.facing = facing
          if (isCrowned) Object.assign(foe, crown(foe))
        }
      },
      press,
      steps,
      skips,
    })

export const puddlewickFilms = {
  /** It sees the hero, who only stands there. */
  "puddlewick-pours": candles({ isWarded: true }),
  /** Its wave is jumped, and then it is hit while its head is stuck. */
  "puddlewick-answered": candles({
    away: 5,
    press: (at, run) => {
      const { hero, shots, rooms } = run
      const [foe] = rooms[run.at].foes
      const isNear = shots.some(({ x }) => Math.abs(x - hero.x) < 170)
      const isOpen = foe?.mood === "rest"
      const far = foe ? foe.x - hero.x : 0
      return {
        jump: isNear,
        right: isOpen && far > 150,
        attack: isOpen && far < 190 && at % 14 < 3,
      }
    },
    steps: 260,
  }),
  /** It looks the other way: how it passes the time. */
  "puddlewick-alone": candles({ away: 3, facing: 1, steps: 340, skips: 1 }),
  /** Its champion wears its glass. */
  "puddlewick-crowned": candles({
    isCrowned: true,
    isWarded: true,
    steps: 560,
  }),
  "puddlewick-six": candles({ away: 4, count: 6, isWarded: true, steps: 200 }),
}
