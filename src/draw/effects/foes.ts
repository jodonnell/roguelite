import { mustBeSeen } from "../sparks/place"
import { DOWN, GOLD, MOST_SHAKE, SHOT_COLORS, SOUP, STONE, WHITE } from "./look"
import type { Shows } from "./show"

const QUARREL = ["#ffcf4a", "#b45cc0", "#b9d8ec"]
const MINT = ["#aef8ea", "#5ad8d0", "#ffe08a"]

/** What foes do, and what becomes of what they throw. */
export const foes = {
  ring(event, { ring, glow, say, shakeBy }) {
    const { x, y } = event
    for (const [i, reach] of [120, 260, 420].entries()) {
      ring(event, reach, GOLD, 18 + i * 7)
    }
    glow(event, 240, "#ffd45a")
    say("ding!", { x, y: y - 80 }, { color: "#ffe08a" })
    shakeBy(4)
  },
  wardBroke(event, { burst, ring, glow, shakeBy }) {
    ring(event, 110, MINT)
    glow(event, 170, "#5ad8d0")
    burst(event, {
      count: 14,
      colors: MINT,
      speed: 12,
      size: 32,
      headStart: 2,
    })
    shakeBy(7)
  },
  moth(event, { burst, say, shakeBy }) {
    const { x, y } = event
    burst(event, {
      count: 14,
      colors: ["#f5ecd2", "#c9b98d"],
      speed: 6,
      size: 20,
      gravity: -0.03,
    })
    say("flutter!", { x, y: y - 100 }, { color: "#f5ecd2" })
    shakeBy(6)
  },
  quarrel(event, { burst, ring, shakeBy }) {
    ring(event, 210, ["#ffe08a", "#e0a0ff", WHITE])
    burst(event, { count: 14, colors: QUARREL, vy: -6, speed: 9, size: 26 })
    shakeBy(9)
  },
  pump(event, { ring, glow, shakeBy }) {
    ring(event, 150, SHOT_COLORS.groan)
    glow(event, 200, "#5ad8d0")
    shakeBy(6)
  },
  honk(event, { ring, glow, say, shakeBy }, run) {
    const { x, y } = event
    ring(event, 66, GOLD)
    glow(event, 130, "#ffd45a")
    // Over her cap: her face has to be seen.
    say("honk!", { x, y: y - 190 }, { color: "#ffe08a", busy: mustBeSeen(run) })
    shakeBy(6)
  },
  seam(event, { burst, ring, glow, say, shakeBy }, run) {
    const { x, y } = event
    ring(event, 300, DOWN, 26)
    glow(event, 420, "#fff0d0", 22)
    // It comes down slowly, all over the room.
    burst(event, {
      count: 30,
      colors: DOWN,
      vy: -3,
      speed: 15,
      size: 38,
      gravity: 0.05,
      spread: 60,
      life: 90,
      inFront: 8,
    })
    say(
      "rrrip!",
      { x, y: y - 190 },
      { color: WHITE, size: 0.8, busy: mustBeSeen(run) },
    )
    shakeBy(24)
  },
  hiccup(event, { say }) {
    const { x, y } = event
    say("hic!", { x, y: y - 160 }, { color: WHITE })
  },
  thud(event, { burst, ring, dust, shakeBy }) {
    ring(event, 190, GOLD, 20)
    dust(event, { count: 16, speed: 15, size: 40, vy: -1.4 })
    burst(event, {
      count: 14,
      colors: [...STONE, ...GOLD],
      vy: -9,
      speed: 13,
      size: 32,
    })
    shakeBy(26)
  },
  crack(event, { burst, ring, glow, shakeBy }) {
    // A piece of its house comes off.
    ring(event, 330, GOLD, 26)
    glow(event, 300, "#ffd45a", 22)
    burst(event, {
      count: 24,
      colors: ["#d9923a", "#ffcf4a", "#e8a848", "#2fb0a0"],
      vy: -7,
      speed: 17,
      size: 46,
      spread: 60,
      life: 46,
      inFront: 8,
    })
    shakeBy(MOST_SHAKE)
  },
  burst(event, { burst, ring, glow }) {
    const colors = SHOT_COLORS[event.shot]
    glow(event, 80, colors[0], 10)
    burst(event, { count: 7, colors, speed: 7, size: 20, life: 22 })
    if (event.shot === "soup") {
      ring(event, 130, SOUP)
      burst(event, { count: 8, colors, vy: -6, speed: 11, size: 24 })
    }
  },
} satisfies Partial<Shows>
