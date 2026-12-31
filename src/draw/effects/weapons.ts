import { middleOf } from "@/src/sim/body"
import { isWon } from "@/src/sim/room"
import { PRIZE_STEPS } from "../moments/prize"
import { AIR, GOLD, SHOT_COLORS, SOUP, bladeLightOf } from "./look"
import { weaponLooks } from "../weapons"
import type { Shows } from "./show"

/** Weapons that are found, and what the special ones do. */
export const weapons = {
  found(event, { burst, ring, glow }) {
    const { x, y } = event
    ring({ x, y: y - 70 }, 170, GOLD, 24)
    glow({ x, y: y - 70 }, 230, GOLD[0], 24)
    burst(
      { x, y: y - 40 },
      { count: 12, colors: [...GOLD, ...AIR], vy: -6, speed: 9, size: 24 },
    )
  },
  take(event, tools, run) {
    const { ring, glow, dust, glint, burst, shakeBy, after } = tools
    const { x, y } = event
    const colors = [...bladeLightOf(run), ...GOLD]
    ring({ x, y: y - 70 }, 110, colors)
    dust(event, { count: 6, speed: 5 })
    glint({ x, y: y - 120 }, 1.4)
    // Splinters of its light are drawn up with it.
    burst(
      { x, y: y - 60 },
      { count: 14, colors, vy: -9, speed: 4, size: 20, inFront: 5 },
    )
    shakeBy(5)
    if (!isWon(run.rooms[run.at])) return
    // `moments/prize.ts` holds it up until it comes down into the hand.
    after(PRIZE_STEPS, () => {
      const hand = middleOf(run.hero)
      ring(hand, 90, colors, 14)
      glow(hand, 130, colors[0])
      glint(hand, 1.6)
    })
  },
  charged(event, { ring, glow, shakeBy }) {
    const { x, y } = event
    // It glares by itself. This only says that now is the time.
    ring({ x, y: y - 70 }, 120, GOLD, 13)
    glow({ x, y: y - 70 }, 200, GOLD[0])
    shakeBy(5)
  },
  toll(event, { ring, glow, dust, shakeBy }) {
    const { x, y } = event
    ring({ x, y: y - 30 }, 270, GOLD, 22)
    glow({ x, y: y - 30 }, 170, GOLD[2])
    dust(event, { count: 14, speed: 13, size: 32 })
    shakeBy(18)
  },
  catch(event, { glint }) {
    glint(event, 1, GOLD[1])
  },
  scoop(event, { ring, say }) {
    const { x, y } = event
    ring(event, 70, SOUP, 13)
    say("soup!", { x, y: y - 110 }, { color: SOUP[1] })
  },
  serve(event, { burst, shakeBy }) {
    burst(event, {
      count: 6,
      colors: SOUP,
      vx: event.direction * 10,
      vy: -3,
      speed: 5,
      size: 20,
    })
    shakeBy(5)
  },
  cast(event, { ring, glow, glint }) {
    ring(event, 60, SHOT_COLORS.firefly, 13)
    glow(event, 120, "#d9ff7a")
    glint(event, 1.1, "#f4ffd0")
  },
  craft(event, tools, run) {
    weaponLooks[event.weapon].crafts?.[event.what]?.(event, tools, run)
  },
} satisfies Partial<Shows>
