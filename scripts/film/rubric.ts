import type { RoomName } from "@/src/sim/rooms"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* The eraser, in rooms that it lives in. */

type Take = Readonly<{
  away?: number
  count?: number
  press?: Press
  steps?: number
  skips?: number
  facing?: -1 | 1
  isWarded?: boolean
  /** Nothing ever comes of it: it only stands there. */
  isIdle?: boolean
  room?: Readonly<{ room: RoomName; floor: number; column: number }>
}>

/** A long floor of stone, which it can't rub out. */
const FLEET = { room: "paperBridge", floor: 34, column: 20 } as const

const erasers =
  ({
    away = 7,
    count = 1,
    press,
    steps = 250,
    skips = 20,
    facing = -1,
    isWarded = true,
    isIdle = false,
    room = FLEET,
  }: Take) =>
  (): Scene =>
    inRoom({
      ...room,
      part: 4,
      stage(run) {
        alone(run)
        // Nobody naps in these.
        run.heir = { ...run.heir, quirk: "storyteller" }
        if (isWarded) run.hero.safeSteps = 9999
        for (let i = 0; i < count; i += 1) {
          const foe = put(run, "rubric", { away: away + i * 3, health: 38 })
          foe.stunSteps = 1
          foe.facing = facing
        }
      },
      press,
      steps,
      skips,
      after(at, run) {
        const [foe] = run.rooms[run.at].foes
        if (isIdle) Object.assign(foe, { mood: "idle", moodSteps: at, vx: 0 })
      },
    })

export const rubricFilms = {
  /** It sees the hero, who only stands there. */
  "rubric-rubs": erasers({}),
  /** It is jumped, and then hit while its sleeve is over its face. */
  "rubric-answered": erasers({
    isWarded: false,
    press: (_, run) => {
      const { hero, rooms } = run
      const [foe] = rooms[run.at].foes
      if (!foe) return {}
      const far = foe.x - hero.x
      const isOpen = foe.mood === "rest"
      return {
        jump: foe.mood === "strike" && Math.abs(far) < 330,
        right: isOpen && far > 150,
        left: isOpen && far < -150,
        attack: isOpen && Math.abs(far) < 190 && foe.moodSteps % 14 < 3,
      }
    },
    steps: 300,
  }),
  /** How it passes the time. */
  "rubric-alone": erasers({ away: 5, steps: 260, skips: 1, isIdle: true }),
  "rubric-five": erasers({ count: 5, steps: 200 }),
}
