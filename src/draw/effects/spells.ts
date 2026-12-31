import { spellLooks } from "../spells"
import { mustBeSeen } from "../sparks/place"
import type { Shows } from "./show"

const FFT = ["#cfd6ff", "#8f9ad8"]

/** What found spells do. */
export const spells = {
  spell(
    { x, y, spell, deed, reach },
    { burst, dust, ring, glow, say, shakeBy, numbers },
    run,
  ) {
    const at = { x, y }
    const { colors } = spellLooks[spell]
    const busy = mustBeSeen(run)
    switch (deed) {
      case "found":
        glow({ x, y: y - 70 }, 300, colors[0])
        ring({ x, y: y - 70 }, 150, colors)
        break
      case "taken":
        glow({ x, y: y - 90 }, 260, colors[0])
        ring({ x, y: y - 90 }, 110, colors)
        burst({ x, y: y - 90 }, { count: 14, colors, speed: 8, gravity: 0 })
        break
      case "ready":
        ring(at, 84, colors)
        glow(at, 150, colors[0])
        break
      case "cast":
        ring(at, 100, colors)
        glow(at, 200, colors[0])
        burst(at, { count: 8, colors, speed: 8, size: 20, life: 22 })
        break
      case "failed":
        burst(at, { count: 4, colors: FFT, vy: -3, speed: 3, size: 14 })
        say("fft!", { x, y: y - 100 }, { color: FFT[0], busy })
        break
      case "came":
        ring(at, 70, colors)
        if (spell === "somebodysBathtub") {
          dust({ x, y: y + 40 }, { count: 12, speed: 10 })
          say("splosh!", { x, y: y - 110 }, { color: "#b8f0ff", busy })
          shakeBy(12)
        }
        break
      case "worked":
        if (spell === "takeItBack") numbers.heal(reach, { x, y: y - 100 })
        ring(at, 120, colors)
        glow(at, 170, colors[0])
        shakeBy(6)
        break
      case "struck":
        ring(at, Math.max(140, Math.min(reach, 430)), colors)
        glow(at, 220, colors[0])
        burst(at, {
          count: 18,
          colors,
          speed: 13,
          size: 24,
          headStart: 2,
          inFront: 6,
        })
        shakeBy(spell === "downToTheWick" ? 22 : 12)
        if (spell === "secondBestTeeth")
          say("CHOMP!", { x, y: y - 130 }, { color: colors[0], busy })
        break
      case "ended":
        burst(at, { count: 12, colors, speed: 7, size: 20 })
        if (spell === "secondBestTeeth")
          say("pardon.", { x, y: y - 90 }, { color: colors[0], busy })
        break
    }
  },
} satisfies Partial<Shows>
