import { mustBeSeen } from "../sparks/place"
import { AIR, GOLD, PAPER, SHOT_COLORS, middleOf } from "./look"
import type { Shows } from "./show"

const SHELL = ["#fff6e0", "#ffe9c0", "#c8e0ff"]

/** What upgrades do. */
export const upgrades = {
  stray(event, { ring, glint }) {
    // The lid jumps.
    ring(event, 44, SHOT_COLORS.firefly, 11)
    glint(event, 0.8, "#f4ffd0")
  },
  hatch(event, { burst, ring, glow, beams, say, numbers }, run) {
    const { x, y } = event
    const { hero } = run
    const from = middleOf(hero)
    for (const reach of [130, 260, 420]) ring(from, reach, SHELL, 26)
    glow(from, 460, "#ffe2a0", 30)
    beams(from, 380, PAPER, 34)
    burst(from, {
      count: 26,
      inFront: 6,
      colors: SHELL,
      vy: -6,
      speed: 15,
      size: 40,
      life: 50,
      headStart: 2,
    })
    numbers.heal(event.value, { x, y: y - 170 })
    say("crack!", { x, y: y - 230 }, { color: "#fff0c4", size: 0.8 })
  },
  helm(event, { ring, glow, say, shakeBy }, run) {
    const { x, y } = event
    for (const [i, reach] of [120, 190, 260].entries()) {
      ring(event, reach, GOLD, 16 + i * 5)
    }
    glow(event, 320, "#ffd45a")
    say("dong!", { x, y: y - 120 }, { color: "#ffe08a", busy: mustBeSeen(run) })
    shakeBy(10)
  },
  calm(event, { ring, glow, glint }, run) {
    const { x, y } = event
    const { hero } = run
    // A glint, at the height of her eyes
    const from = { x: x + hero.facing * 20, y: y - 96 }
    ring(from, 70, AIR)
    glow(from, 150, "#a9d8ff")
    glint(from, 1.6, AIR[1])
  },
  pocket(event, { burst, glow, say }, run) {
    const { x, y } = event
    glow(event, 120, "#ffd45a")
    burst(event, { count: 8, colors: GOLD, vy: -7, speed: 7, size: 22 })
    say(
      "yoink!",
      { x, y: y - 110 },
      { color: "#ffe08a", busy: mustBeSeen(run) },
    )
  },
} satisfies Partial<Shows>
