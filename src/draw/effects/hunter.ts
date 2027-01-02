import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"
import type { Run } from "@/src/sim/state"
import { whyItGoes } from "@/src/sim/hunter/hunter"
import { goesLine } from "../hunter/telling"
import type { Shows } from "./show"

const GOLD = ["#ffd45a", "#fff3b0", "#f0a030"]
const PLUM = ["#8a4aa8", "#c08ae8", "#ffd45a"]

/** So high over its middle it says why it goes. */
const SAYS_OVER = 130

/** What it says as it gives up, if one sees it there. */
const farewell = (run: Run) => {
  const { hunter } = run
  if (!hunter || hunter.room !== run.at) return null
  const { x, y, height } = hunter.foe
  return { text: goesLine(run), at: { x, y: y - height / 2 - SAYS_OVER } }
}

/** The hunter comes and goes, and one day it is beaten. */
export const hunter: Pick<Shows, "hunter"> = {
  hunter({ what, x, y, gold = 0 }, tools, run) {
    const { burst, ring, beams, glow, shakeBy, dust, window, celebrate } = tools
    const { after, send, say } = tools
    const at = { x, y }
    const sayWhy = () => {
      // That it wants nothing of the poor is said large, in `hunter/arrival.ts`.
      const why = whyItGoes(run) === "poor" ? null : farewell(run)
      if (why) say(why.text, why.at, { color: "#ffd98a" })
    }
    switch (what) {
      case "comes":
        dust(at, { count: 12, speed: 7, size: 24 })
        burst(at, { count: 12, colors: PLUM, speed: 8, size: 15 })
        ring(at, 190, PLUM, 26)
        shakeBy(5)
        return
      case "shies":
        burst(at, { count: 6, colors: PLUM, speed: 6, size: 12 })
        return
      case "tires":
        // No ring and nothing that shakes: it is not what one has to fear.
        burst(at, { count: 5, colors: PLUM, speed: 3, size: 11 })
        sayWhy()
        return
      case "loses":
        sayWhy()
        return
      case "leaves":
        burst(at, { count: 9, colors: PLUM, speed: 5, size: 13 })
        return
      case "feeds":
        // What it has taken closes up in it.
        ring(at, 150, GOLD, 22)
        glow(at, 170, "#ffd45a", 34)
        burst(at, { count: 9, colors: GOLD, speed: 4, size: 12 })
        return
      case "takes": {
        // All that the heir had on it goes over to it, one coin after the other.
        const foe = run.hunter?.foe
        if (!foe) return
        // Both may still move, and a blow may have thrown the heir out by a door.
        const { at: room } = run
        const its = () => ({ x: foe.x, y: foe.y - foe.height * 0.4 })
        const coins = gold > 0 ? Math.min(30, 8 + Math.round(gold / 25)) : 1
        for (let i = 0; i < coins; i += 1) {
          after(8 + i * 3, () => {
            if (run.at !== room) return
            const { hero } = run
            const from = {
              x: hero.x + Math.cos(i * 2.4) * 46,
              y: hero.y - hero.height / 2 + Math.sin(i * 2.4) * 38,
            }
            send(from, its(), GOLD[i % 3])
            // Each that gets there lights it up, in all that dark.
            if (i % 3 === 0) glow(its(), 210, "#ffb84a", 26)
          })
        }
        after(20 + coins * 3, () => {
          if (run.at !== room) return
          ring(its(), 210, GOLD, 30)
          glow(its(), 300, "#ffd45a", 50)
          const above = { x: foe.x, y: foe.y - foe.height - 130 }
          say(gold > 0 ? `+${gold}` : "Nothing?", above, { color: "#ffd45a" })
        })
        return
      }
      case "bursts":
        burst(at, { count: 26, colors: GOLD, speed: 13, size: 20, vy: -5 })
        ring(at, 250, GOLD, 28)
        glow(at, 280, "#ffd45a", 40)
        shakeBy(8)
        return
      case "picks":
        burst(at, { count: 4, colors: GOLD, speed: 4, size: 10 })
        return
      case "beaten": {
        const colors = [...GOLD, ...PLUM]
        burst(at, { count: 60, colors, speed: 17, size: 24 })
        ring(at, 420, GOLD, 44)
        beams(at, 520, GOLD, 60)
        glow(at, 460, "#ffd45a", 60)
        shakeBy(15)
        if (gold > 0) {
          // The family has it back: it all comes out again, in three waves.
          for (const wave of [0, 1, 2]) {
            after(wave * 9, () => {
              burst(at, {
                count: 30,
                colors: GOLD,
                vy: -9,
                speed: 21 - wave * 3,
                size: 30,
                life: 60,
              })
              ring(at, 300 + wave * 190, GOLD, 40)
            })
          }
          beams(at, 860, GOLD, 84)
          const above = { x, y: y - 190 }
          say(`+${gold}!`, above, { color: "#ffe27a", size: 1.3 })
        }
        const middle = window() ?? { x, y }
        const isNear =
          Math.abs(middle.x - x) < STAGE_WIDTH &&
          Math.abs(middle.y - y) < STAGE_HEIGHT
        celebrate({ at: isNear ? at : middle, colors, steps: 90 })
      }
    }
  },
}
