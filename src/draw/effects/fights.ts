import { CELL } from "@/src/sim/grid"
import { GOLD, STONE, WHITE, wayTo } from "./look"
import type { Shows } from "./show"

/** What great things in a room do to foes: as strong as a good blow, and wider. */
export const fights = {
  bong(event, { ring, glow, beams, burst, shakeBy, after }) {
    glow(event, 430, GOLD[0], 22)
    ring(event, 210, [...GOLD, WHITE], 18)
    beams(event, 520, GOLD, 34)
    // It goes out over all of the room.
    for (const [steps, reach] of [
      [5, 460],
      [11, 760],
    ]) {
      after(steps, () => ring(event, reach, GOLD, 30))
    }
    burst(event, {
      count: 16,
      colors: [...GOLD, WHITE],
      speed: 17,
      size: 30,
      life: 40,
      headStart: 2,
      inFront: 5,
    })
    shakeBy(24)
  },
  slammed(event, { ring, glow, crack, burst, dust, shakeBy }) {
    const { x, y, reach } = event
    const floor = { x, y: y - 6 }
    glow(floor, 300, GOLD[1], 14)
    ring(floor, reach, [...STONE, WHITE], 20)
    for (const side of [-1, 1]) {
      const edge = { x: x + side * 1.5 * CELL, y: y - 10 }
      crack(edge, {
        way: wayTo(side),
        reach: 170,
        colors: [WHITE, ...GOLD],
        count: 9,
        life: 15,
      })
      burst(edge, {
        count: 9,
        colors: [...GOLD, ...STONE],
        vx: side * 13,
        vy: -9,
        speed: 8,
        size: 30,
        life: 38,
        headStart: 2,
        inFront: 4,
      })
      dust(edge, { count: 14, vx: side * 9, speed: 9, size: 34 })
    }
    shakeBy(32)
  },
  butted(event, { ring, glow, crack, burst, dust, shakeBy }) {
    const { way } = event
    glow(event, 210, GOLD[1], 12)
    ring(event, 170, STONE, 18)
    crack(event, {
      way: wayTo(-way),
      reach: 130,
      colors: [WHITE, ...GOLD],
      count: 9,
      life: 14,
    })
    burst(event, {
      count: 12,
      colors: STONE,
      vx: -way * 9,
      vy: -7,
      speed: 9,
      size: 30,
      headStart: 2,
      inFront: 4,
    })
    dust({ x: event.x, y: event.y + 50 }, { count: 10, vx: -way * 5, speed: 7 })
    shakeBy(20)
  },
  crushed({ x, y, harm, direction }, { glint, crack, shakeBy }) {
    // The blow itself is shown as any other. This is the weight behind it.
    if (harm < 10) {
      glint({ x, y }, 1.4, GOLD[1])
      return
    }
    crack(
      { x, y },
      {
        way: wayTo(direction),
        reach: 190,
        colors: [WHITE, ...GOLD],
        count: 12,
        life: 16,
        isBehind: true,
      },
    )
    glint({ x, y }, 2.6, WHITE)
    shakeBy(22)
  },
  readied(event, { ring, glint }) {
    ring(event, 90, GOLD, 16)
    glint({ x: event.x, y: event.y - CELL }, 1.8, GOLD[1])
  },
} satisfies Partial<Shows>
