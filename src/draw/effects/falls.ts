import { champions } from "@/src/sim/champions"
import { isWon } from "@/src/sim/room"
import { kindOf } from "@/src/sim/stepFoes"
import { foeGlasses } from "../foes/index"
import { championGlasses } from "../champions"
import { mustBeSeen } from "../sparks/place"
import { openDoors } from "../sparks/doors"
import { partings } from "./partings"
import { GOLD, MOST_SHAKE, WHITE, chance, wayTo } from "./look"
import type { Finale, Shows, Tools } from "./show"

/** The finale goes on bursting for so long after the last blow. */
const FINALE_STEPS = 54
/** A room that is won shows its doors after the last blow was seen. */
const DOORS_AFTER = 40

/** Foes that fall, and what follows if it was the last one. */
export const falls = {
  foeFell({ x, y, kind, direction }, tools, run) {
    const { burst, crack, ring, glow, beams, glint, shakeBy } = tools
    const { after, celebrate } = tools
    const colors = foeGlasses[kind].splinters
    const at = { x, y }
    if (kindOf(kind).isBoss) {
      ring(at, 420, [...colors, WHITE], 30)
      glow(at, 620, colors[0], 34)
      beams(at, 760, GOLD, 60)
      burst(at, {
        count: 54,
        // The other one of a pair may still be fighting.
        inFront: 8,
        colors,
        vx: direction * 7,
        vy: -8,
        speed: 24,
        size: 52,
        spread: 110,
        life: 60,
        headStart: 2,
      })
      celebrate({ at, colors, steps: FINALE_STEPS })
      shakeBy(MOST_SHAKE)
      return
    }
    const isLast = isWon(run.rooms[run.at])
    const { width, height } = kindOf(kind)
    const large = Math.min(1.5, 0.6 + (width + height) / 300)
    crack(at, {
      way: wayTo(direction),
      reach: 150 * large,
      colors: [WHITE, ...colors],
      count: 11,
      life: 15,
      // Those who still fight are seen before it.
      isBehind: !isLast,
    })
    glow(at, 210 * large, colors[0], 18)
    burst(at, {
      count: 14,
      inFront: isLast ? 14 : 4,
      colors,
      vx: direction * 9,
      vy: -8,
      speed: 11,
      size: 34 * large,
      spread: height / 4,
      life: 38,
      headStart: 2,
    })
    partings[kind]?.(at, tools)
    shakeBy(15)
    if (!isLast) {
      ring(at, 130 * large, colors)
      return
    }
    // The last blow of a room: all of it is about to light up from here.
    ring(at, 170, [...colors, WHITE], 20)
    ring(at, 330, GOLD, 30)
    beams(at, 430, GOLD, 38)
    burst(at, { count: 10, colors: GOLD, vy: -9, speed: 12, headStart: 2 })
    after(DOORS_AFTER, () => {
      for (const { left, right, top, bottom } of openDoors(run)) {
        const door = { x: (left + right) / 2, y: (top + bottom) / 2 }
        glow(door, 190, GOLD[0], 40)
        for (let i = 0; i < 4; i += 1) {
          after(i * 5, () =>
            glint({ x: chance(left, right), y: chance(top, bottom) }, 1.2),
          )
        }
      }
    })
  },
  crownFell(event, { burst, ring, glow, beams, say, shakeBy }, run) {
    const { x, y } = event
    const { name, isTwo } = champions[event.kind] ?? {}
    const colors = championGlasses[event.kind]?.splinters ?? GOLD
    ring(event, 460, GOLD, 34)
    glow(event, 460, GOLD[0], 28)
    beams(event, 430, GOLD, 44)
    burst(event, {
      count: 28,
      colors: [...colors, ...GOLD],
      vy: -9,
      speed: 17,
      size: 38,
      life: 54,
      headStart: 2,
      inFront: 6,
    })
    if (name) {
      say(
        `${name} ${isTwo ? "are" : "is"} no more`,
        { x, y: y - 210 },
        { color: "#ffe08a", busy: mustBeSeen(run) },
      )
    }
    shakeBy(28)
  },
} satisfies Partial<Shows>

/** What is left of the boss bursts again and again, here and there. */
export const goOn = (
  { at, colors, steps }: Finale,
  { ring, glow, burst, shakeBy }: Tools,
) => {
  if (steps % 9 !== 0) return
  const from = { x: at.x + chance(-150, 150), y: at.y + chance(-110, 60) }
  ring(from, chance(90, 210), GOLD)
  glow(from, 260, GOLD[(steps / 9) % GOLD.length])
  burst(from, { count: 12, inFront: 2, colors, vy: -7, speed: 15, size: 42 })
  shakeBy(16)
}
