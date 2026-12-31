import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import { prizeOf } from "@/src/sim/traps/prize"
import { waysThrough } from "@/test/bot/ways"
import { play, playUntil } from "../play"
import { comeIn } from "../rooms/getThrough"
import { putHero } from "./stage"

const HEROES = Object.keys(heroes) as HeroName[]

/** What a player does for the prize: where to stand and strike, and then how to fly. */
type Plan = Readonly<{
  room: RoomName
  trap: number
  x: number
  /** Where it waits for what carries it. */
  from: number
  floor: number
  facing: 1 | -1
  fly: Partial<Input>
}>
const PLANS: readonly Plan[] = [
  {
    room: "snoringRoof",
    trap: 0,
    x: 11,
    from: 14,
    floor: 8,
    facing: -1,
    fly: { right: true, jump: true },
  },
  {
    room: "doubleBed",
    trap: 1,
    x: 21,
    from: 20.5,
    floor: 18,
    facing: 1,
    fly: {},
  },
]

const stand = ({ room, x, floor, facing }: Plan, hero: HeroName) => {
  const run = comeIn(room, hero, 0)
  putHero(run, x * CELL, floor * CELL)
  Object.assign(run.hero, { isGrounded: true, facing })
  return run
}

describe.each(PLANS)("the prize of $room", (plan) => {
  it.each(HEROES)("is caught by the %s, with a blow and a flight", (hero) => {
    const run = stand(plan, hero)
    const trap = () => run.rooms[run.at].traps[plan.trap]
    play(run, { attack: true }, 1)
    playUntil(run, () => trap().mood === "windup", {}, 60)
    const home = plan.from * CELL
    for (let i = 0; i < 30; i += 1) {
      const way = home - run.hero.x
      play(run, { right: way > 8, left: way < -8 }, 1)
    }
    playUntil(run, () => trap().mood === "strike", {}, 60)
    play(run, {}, 3)
    playUntil(run, () => trap().isSpent, plan.fly, 160)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it.each(["bellguard", "miller"] as const)(
    "is out of reach of the %s without what carries them",
    (hero) => {
      const prize = prizeOf(stand(plan, hero).rooms.at(-1)!.traps[plan.trap])!
      const near = waysThrough(plan.room, hero).spots.filter(
        ({ x, y }) =>
          Math.abs(x - prize.x) < 10 * CELL && y < prize.y + 13 * CELL,
      )
      expect(near.length).toBeGreaterThan(0)
      const run = stand(plan, hero)
      const trap = run.rooms[run.at].traps[plan.trap]
      // Only this one is there, and it never does anything.
      run.rooms[run.at].traps = [trap]
      for (const { x, y } of near) {
        for (const way of [{ right: true }, { left: true }, {}]) {
          putHero(run, x, y)
          run.hero.isGrounded = true
          for (let step = 0; step < 45 && !run.ending; step += 1) {
            Object.assign(trap, { mood: "idle", moodSteps: 0 })
            play(run, { ...way, jump: true }, 1)
          }
          play(run, {}, 1)
        }
      }
      expect(trap.isSpent).toBe(false)
    },
  )
})
