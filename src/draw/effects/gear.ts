import { middleOf } from "@/src/sim/body"
import { sets, WHOLE } from "@/src/sim/gear"
import { BLUES, SET_COLORS, TIER_COLORS } from "../gear/colors"
import { mustBeSeen } from "../sparks/place"
import type { Shows } from "./show"

/** What burns is the hero's own doing, and so it isn't red. */
const FIRE = ["#ffd45a", "#ffa92e", "#fff2b8"]

/** Blueprints that are found, and what whole sets do. */
export const gear = {
  printLeft({ x, y, tier }, { burst, ring, glow, beams, after }) {
    const from = { x, y: y - 60 }
    ring(from, 130 + tier * 30, BLUES, 24)
    glow(from, 220 + tier * 40, BLUES[0], 28)
    beams(from, 200 + tier * 50, BLUES, 36)
    burst(from, {
      count: 10 + tier * 3,
      colors: [...BLUES, ...TIER_COLORS[tier]],
      vy: -6,
      speed: 7 + tier,
      size: 24,
    })
    after(10, () => ring(from, 190 + tier * 45, TIER_COLORS[tier], 30))
  },
  printTaken(
    { tier },
    { burst, ring, glow, beams, after, glint, shakeBy },
    run,
  ) {
    const from = middleOf(run.hero)
    ring(from, 150, BLUES, 20)
    glow(from, 330 + tier * 30, BLUES[0], 34)
    beams({ x: from.x, y: from.y - 130 }, 240 + tier * 40, BLUES, 40)
    // Once it is open, its metal shines.
    after(16, () => ring(from, 230 + tier * 35, TIER_COLORS[tier], 30))
    burst(from, {
      count: 18 + tier * 3,
      colors: [...BLUES, ...TIER_COLORS[tier]],
      vy: -5,
      speed: 8,
      size: 22,
    })
    glint({ x: from.x, y: from.y - 60 }, 1.5)
    shakeBy(4)
  },
  setWoke({ x, y, set, count }, { ring, glow, beams, burst, say }) {
    const colors = SET_COLORS[set]
    const from = { x, y: y - 60 }
    const reaches = count === WHOLE ? [150, 260, 380] : [130, 210]
    reaches.forEach((reach, i) => ring(from, reach, colors, 20 + i * 6))
    glow(from, 340, colors[0], 34)
    beams(from, count === WHOLE ? 360 : 220, colors, 38)
    burst(from, { count: count * 5, colors, vy: -4, speed: 11, size: 26 })
    say(
      count === WHOLE ? `all of the ${sets[set].name}!` : sets[set].name,
      { x, y: y - 190 },
      { color: colors[1], size: 0.8 },
    )
  },
  power(event, { ring, glow, burst, glint, say, shakeBy }, run) {
    const { x, y, set, what, reach } = event
    const colors = SET_COLORS[set]
    const over = { x, y: y - 120 }
    const busy = mustBeSeen(run)
    switch (what) {
      case "flung":
      case "rings":
        for (const part of [0.45, 0.75, 1]) {
          ring(event, reach * part, colors, 14 + part * 10)
        }
        glow(event, reach * 1.3, colors[0])
        burst(event, { count: 14, colors, speed: 13, size: 28 })
        say(what === "flung" ? "slam!" : "BONG", over, {
          color: colors[1],
          busy,
        })
        shakeBy(what === "flung" ? 14 : 18)
        break
      case "struck":
        ring(event, 100, colors)
        burst(event, { count: 10, colors, speed: 8, size: 24 })
        say("knock", over, { color: colors[1], busy })
        shakeBy(6)
        break
      case "lost":
        burst(event, { count: 12, colors, vy: -5, speed: 8, size: 22 })
        break
      case "full":
      case "ready":
        ring(event, 120, colors, 18)
        glow(event, 180, colors[0])
        glint(over, 1.6, colors[1])
        break
      case "lamp":
        glow({ x, y: y - 90 }, 220, colors[0], 26)
        ring({ x, y: y - 90 }, 90, colors)
        break
      case "clack":
        burst(event, { count: 7, colors, vy: -3, speed: 10, size: 24 })
        glint(event, 1.3, colors[1])
        break
      case "strike":
        ring(event, 150, colors, 20)
        burst(event, { count: 18, colors, vy: -6, speed: 14, size: 30 })
        say("strike!", over, { color: colors[1], busy })
        shakeBy(12)
        break
      case "ball":
        ring(event, reach * 1.3, colors, 14)
        burst(event, { count: 9, colors, speed: 11, size: 26 })
        shakeBy(9)
        break
      case "stun":
        for (const side of [-1, 0, 1]) {
          const up = side === 0 ? 22 : 8
          glint({ x: x + side * 34, y: y - up }, 1.1, colors[1])
        }
        ring(event, reach * 0.7, colors, 14)
        break
      case "gust":
        glow({ x, y: y - 10 }, reach * 1.5, colors[0], 16)
        ring({ x, y: y - 8 }, reach * 0.55, colors, 12)
        ring({ x, y: y - 8 }, reach, colors, 16)
        burst({ x, y: y - 6 }, { count: 16, colors, speed: 14, size: 32 })
        break
      case "burn":
        burst(event, { count: 5, colors: FIRE, vy: -6, speed: 4, size: 24 })
        glow(event, reach * 1.3, FIRE[1], 20)
        break
      case "hush":
        glow(event, 240, colors[0], 40)
        ring(event, 110, colors, 30)
        break
      case "afterDash":
        ring(event, reach, colors, 16)
        burst(event, { count: 12, colors, speed: 13, size: 28 })
        glint(event, 1.8, colors[1])
        shakeBy(8)
        break
      case "warm":
        glint(event, 0.9, colors[1])
        break
      default:
        ring(event, reach, colors, 12)
        glint(event, 0.8, colors[1])
    }
  },
} satisfies Partial<Shows>
