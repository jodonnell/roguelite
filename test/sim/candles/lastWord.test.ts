import { describe, expect, it } from "vitest"
import { createCandles } from "@/src/sim/candles/candles"
import { hurtFoe } from "@/src/sim/hurt"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss, playUntil } from "../play"

const halls = (Object.keys(rooms) as RoomName[]).filter(
  (name) => (rooms[name] as RoomTemplate).kind === "boss",
)
const MOODS = ["idle", "windup", "strike", "rest"] as const

describe.each(halls)("the last word in %s", (hall) => {
  it.each([1, 0.7])(
    "goes on to a fight, where foes are so fast: %s",
    (pace) => {
      for (const mood of MOODS) {
        const run = atBoss(hall)
        run.candles = createCandles(["lastWord"], run.castle)
        run.help = { harm: 1, pace }
        run.hero.safeSteps = 1e6
        const lordsOf = () =>
          run.rooms[run.at].foes.filter(({ kind }) => kindOf(kind).isBoss)
        playUntil(run, () => lordsOf()[0].mood === "windup")
        // It falls at the end of its fight, once it has cracked as often as it can.
        for (const lord of lordsOf()) {
          const health = kindOf(lord.kind).health / 10
          Object.assign(lord, { health, safeSteps: 1e6 })
        }
        for (let i = 0; i < 3; i += 1) {
          playUntil(run, () => lordsOf()[0].mood === "strike")
          playUntil(run, () => lordsOf()[0].mood === "rest")
        }
        playUntil(run, () => lordsOf()[0].mood === mood)
        for (const lord of lordsOf()) {
          Object.assign(lord, { safeSteps: 0, isWarded: false })
          hurtFoe(run, lord, 1e6, 1, { isMighty: true })
        }
        expect(run.ending).toBe(null)
        const [lord] = lordsOf()
        const begins = () => lord.dazedSteps === 0 && lord.mood === "windup"
        playUntil(run, begins, {}, 1500)
      }
    },
  )
})
