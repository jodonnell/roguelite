import { middleOf } from "@/src/sim/body"
import { sets, WHOLE } from "@/src/sim/gear"
import { SCRAP_COLORS, SET_COLORS, TIER_COLORS } from "../gear/colors"
import { POUCH } from "../hud/sets"
import { mustBeSeen } from "../sparks/place"
import type { Shows } from "./show"

/** Gear that is found and worn, and what whole sets do. */
export const gear = {
  pieceLeft({ x, y, tier }, { burst, ring, glow, beams, after }) {
    const colors = TIER_COLORS[tier]
    const from = { x, y: y - 60 }
    ring(from, 110 + tier * 35, colors, 24)
    glow(from, 200 + tier * 50, colors[0], 26)
    burst(from, {
      count: 8 + tier * 4,
      colors,
      vy: -6,
      speed: 7 + tier,
      size: 24,
    })
    if (tier < 2) return
    beams(from, 180 + tier * 60, colors, 34)
    after(10, () => ring(from, 170 + tier * 50, colors, 30))
  },
  pieceWorn({ tier }, { burst, ring, glow, glint, shakeBy }, run) {
    const colors = TIER_COLORS[tier]
    const from = middleOf(run.hero)
    ring(from, 130, colors, 18)
    glow(from, 210, colors[0], 22)
    burst(from, { count: 10, colors, vy: -3, speed: 7, size: 20 })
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
      case "warm":
        glint(event, 0.9, colors[1])
        break
      default:
        ring(event, reach, colors, 12)
        glint(event, 0.8, colors[1])
    }
  },
  scrap({ x, y, count }, { send, glint, corner, after }) {
    const { x: left, y: top } = corner()
    glint({ x, y }, 1, SCRAP_COLORS[0])
    for (let i = 0; i < count; i += 1) {
      const color = SCRAP_COLORS[i % SCRAP_COLORS.length]
      after(i * 5, () =>
        send({ x, y }, { x: left + POUCH.x, y: top + POUCH.y }, color),
      )
    }
  },
} satisfies Partial<Shows>
