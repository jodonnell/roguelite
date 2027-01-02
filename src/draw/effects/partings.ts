import type { FoeName } from "@/src/sim/foes"
import { chance } from "../between"
import { GOLD, INK_COLORS } from "./look"
import type { Tools } from "./show"

type At = Readonly<{ x: number; y: number }>

export const OIL = ["#ff8ae0", "#ffd0f4", "#a03ad0"]
const SMOKE = ["#d8b8e0", "#a88ab8", "#f0dcf4"]
const HAIR = ["#ffffff", "#cfeaff"]
const DOWN = ["#f58fae", "#ffe6d8", "#ffb0b8"]

/** What some leave behind as they fall, beside their splinters. */
export const partings: Readonly<
  Partial<Record<FoeName, (at: At, tools: Tools) => void>>
> = {
  dandelord(at, { burst }) {
    const hair = { colors: HAIR, inFront: 4, gravity: -0.03, life: 42 }
    burst(at, { count: 16, vy: -2, speed: 3, size: 18, spread: 34, ...hair })
  },
  // It lets out its last breath, and that is mostly soot.
  inglecrook(at, { burst, dust, after }) {
    dust({ x: at.x, y: at.y + 50 }, { count: 9, speed: 7, size: 28 })
    const smoke = { colors: SMOKE, inFront: 0, gravity: -0.12, life: 24 }
    for (let i = 0; i < 3; i += 1) {
      const from = { x: at.x, y: at.y - 80 }
      const puff = { bit: "crumb", vy: -5, speed: 2, size: 44 } as const
      after(3 + i * 7, () => burst(from, { count: 3, ...puff, ...smoke }))
    }
  },
  // It has the last word, and it is a quiet one.
  hushpuppet(at, { say, after }) {
    after(4, () =>
      say("…shh", { x: at.x, y: at.y - 90 }, { color: "#d8d0ff", size: 0.7 }),
    )
  },
  // For once it is quite straight.
  lumbago(at, { say, burst, after }) {
    burst(at, { count: 9, colors: GOLD, vy: -8, speed: 6, size: 18, life: 40 })
    after(4, () =>
      say(
        "ah, better",
        { x: at.x, y: at.y - 110 },
        { color: "#ffe08a", size: 0.7 },
      ),
    )
  },
  // It was mostly feathers. They take their time.
  hatboa(at, { burst }) {
    const down = {
      colors: DOWN,
      inFront: 6,
      gravity: 0.06,
      life: 42,
      bit: "feather",
    } as const
    burst(at, { count: 22, vy: -5, speed: 5, size: 20, spread: 40, ...down })
  },
  // It is out, and that is all there is to it.
  puddlewick(at, { burst, after }) {
    for (let i = 0; i < 5; i += 1) {
      const from = { x: at.x + chance(-6, 6), y: at.y - 30 }
      const smoke = { colors: SMOKE, inFront: 1, gravity: -0.05, life: 30 }
      after(2 + i * 4, () =>
        burst(from, { count: 3, vy: -2.8, speed: 0.9, size: 30, ...smoke }),
      )
    }
  },
  slipsmith(at, { burst, crack }) {
    burst(at, {
      count: 14,
      colors: OIL,
      vy: -9,
      speed: 7,
      size: 22,
      bit: "drop",
      life: 36,
    })
    crack(at, { way: -Math.PI / 2, reach: 120, colors: GOLD, count: 5 })
  },
  // All of its ink, at last.
  sloshpot(at, { burst, dust }) {
    const ink = { colors: INK_COLORS, inFront: 4, spread: 16, life: 36 }
    const drops = { bit: "drop", ...ink } as const
    burst(at, { count: 20, vy: -13, speed: 6, size: 28, ...drops })
    dust({ x: at.x, y: at.y + 34 }, { count: 6, speed: 7, size: 26 })
  },
}
