import type { Box } from "@/src/sim/body"
import { CELL, type Grid } from "@/src/sim/grid"
import { shutDoor } from "../sparks/doors"
import { GOLD, PAPER, STONE, WHITE } from "./look"
import { showHigh } from "./high"
import type { Shows, Tools } from "./show"

const LILAC = ["#c9a2ff", "#efe0ff", "#a47cf0"]
const MOTES = ["#fff2c0", "#ffe08a", "#d8e8ff"]
const RAIN = ["#8ad8ff", "#d8f4ff", "#5ab8f0"]

/** What flies off furniture: pale, as its glint is. */
const KNOCKED = ["#fff6dc", "#d8ecf6", "#e8d8b0"]

/** What comes with a yawn. */
const DROWSY = "#b8c8ff"

/** A door shuts when the hero can be seen again. */
const SHUT_AFTER = 22

const shut = (
  { left, right, top, bottom }: Box,
  grid: Grid,
  { burst, dust, glint }: Tools,
) => {
  const isTall = bottom - top > right - left
  const isLeft = left < (grid[0].length * CELL) / 2
  const inwards = isLeft ? 1 : -1
  // All of it comes from the edge that the hero sees.
  const edge = isLeft ? right : left
  const long = isTall ? bottom - top : right - left
  for (let at = CELL / 4; at < long; at += CELL / 2) {
    const from = isTall
      ? { x: edge, y: top + at }
      : { x: left + at, y: top < (grid.length * CELL) / 2 ? bottom : top }
    burst(from, {
      count: 3,
      colors: STONE,
      vx: isTall ? inwards * 8 : 0,
      vy: -3,
      speed: 5,
      size: 36,
      life: 40,
    })
  }
  const foot = isTall
    ? { x: edge, y: bottom }
    : { x: (left + right) / 2, y: top }
  dust(foot, { count: 16, vx: isTall ? inwards * 3 : 0, speed: 9, size: 34 })
  glint({ x: foot.x, y: (top + bottom) / 2 }, 2, GOLD[1])
}

/** Rooms that are entered, and what happens to what stands in them. */
export const rooms = {
  room(event, tools, run) {
    const { burst, dust, after, clear } = tools
    const { hero } = run
    clear()
    const side = Math.sign(hero.vx)
    if (hero.isGrounded) dust(event, { count: 6, vx: side * 3, speed: 5 })
    // Motes come in with the hero, and hang in the air of the doorway.
    burst(event, {
      count: 9,
      inFront: 3,
      colors: MOTES,
      vx: side * 1.6,
      vy: -0.6,
      speed: 1.8,
      size: 10,
      spread: 46,
      gravity: -0.012,
      life: 84,
    })
    const door = shutDoor(run)
    if (door) after(SHUT_AFTER, () => shut(door, run.rooms[run.at].grid, tools))
  },
  rustle(event, { burst }) {
    burst(event, {
      count: 2 * event.length,
      colors: PAPER,
      vy: 1,
      speed: 3,
      size: 14,
      gravity: 0.12,
    })
  },
  tear(event, { burst, shakeBy }) {
    const { x, y } = event
    for (let cell = 0.5; cell < event.length; cell += 1) {
      const from = { x: x + (cell - event.length / 2) * CELL, y }
      burst(from, {
        count: 4,
        colors: PAPER,
        vy: 2,
        speed: 6,
        size: 34,
        gravity: 0.2,
        life: 44,
      })
    }
    shakeBy(4)
  },
  knock(event, { glow, glint, burst }) {
    // It says that it was this, before it does what it does.
    if (!event.isHit) return
    glow(event, 70, KNOCKED[0], 6)
    glint(event, 0.9, KNOCKED[0])
    burst(event, {
      count: 4,
      colors: KNOCKED,
      vy: -3,
      speed: 5,
      size: 15,
      life: 20,
    })
  },
  furniture(event, tools, run) {
    const { ring, dust, shakeBy } = tools
    showHigh(event, tools, run)
    // Dust, wherever something moves. What else there is to see is its own.
    dust(event, { count: 8, speed: 5 })
    if (["crash", "breaks", "booms", "shakes"].includes(event.what)) {
      ring(event, 190, GOLD)
      dust(event, { count: 14, speed: 12 })
      shakeBy(18)
    }
  },
  friend({ what, ...at }, { glow }) {
    if (what === "yawns") glow(at, 200, DROWSY, 20)
  },
  umbrella(event, { burst, ring }) {
    const { x, y } = event
    ring({ x, y: y - 130 }, 130, RAIN)
    burst(
      { x, y: y - 140 },
      { count: 14, colors: RAIN, vy: -3, speed: 9, size: 20 },
    )
  },
  gatesShut(_event, { shakeBy }) {
    shakeBy(16)
  },
  gatesOpened(event, { burst, ring, glow, beams }) {
    const { x, y } = event
    const hoard = { x, y: y - 40 }
    ring(hoard, 230, GOLD, 24)
    glow(hoard, 320, GOLD[0], 24)
    beams(hoard, 330, GOLD, 40)
    burst(hoard, {
      count: 18,
      colors: [...GOLD, WHITE],
      vy: -9,
      speed: 12,
      size: 28,
    })
  },
  wayOpened(event, { burst, ring, glow, beams, shakeBy }) {
    ring(event, 420, GOLD, 34)
    glow(event, 620, GOLD[0], 60)
    beams(event, 560, GOLD, 80)
    burst(event, {
      count: 34,
      colors: [...GOLD, WHITE],
      vy: -7,
      speed: 17,
      size: 34,
    })
    shakeBy(12)
  },
  // The door itself is in `src/draw/lordDoors/`. This is what falls off it.
  lordDoor(event, { dust, glow, shakeBy }) {
    glow(event, 210, GOLD[0], 40)
    dust(event, { count: 8, speed: 5, size: 30 })
    shakeBy(5)
  },
  arrived(event, { burst, ring, glow }) {
    ring(event, 110, LILAC)
    glow(event, 170, LILAC[0])
    burst(event, { count: 8, colors: LILAC, speed: 9, size: 24 })
  },
} satisfies Partial<Shows>
