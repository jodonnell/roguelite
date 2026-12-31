import { clamp } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import {
  around,
  isInside,
  middleOf,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** A blow comes back after so many steps, and is there for this long. */
export const DELAY = 34
const STRIKE_STEPS = 9
/** What comes back is as wide as the weapon reaches, up to this. */
const MOST_HALF = 92
const HIGH = 70
export const GLASS = 74
/** What is remembered of each blow: where it comes back, how wide, and since when. */
const PARTS = 4

export const heartOf = ({ box }: Pick<Trap, "box">) => ({
  x: middleOf(box),
  y: (box.top + box.bottom) / 2,
})

type Echo = Readonly<{ x: number; y: number; half: number; steps: number }>
/** The blows that are on their way back, or there. */
export const echoesOf = ({ order }: Pick<Trap, "order">): Echo[] =>
  Array.from({ length: order.length / PARTS }, (_, i) => {
    const [x, y, half, steps] = order.slice(i * PARTS)
    return { x, y, half, steps }
  })

/** The other side of the room, upside down. */
const turned = (
  trap: Pick<Trap, "box">,
  { x, y }: Readonly<{ x: number; y: number }>,
) => {
  const heart = heartOf(trap)
  return { x: 2 * heart.x - x, y: 2 * heart.y - y }
}

const remember = (trap: Trap, x: number, y: number, half: number) =>
  trap.order.push(x, y, half, 0)

const boxOfEcho = ({ box }: Trap, { x, y, half }: Echo): Box => {
  const { left, right, top, bottom } = around(x, y, half, HIGH)
  return {
    left: clamp(left, box.left, box.right),
    right: clamp(right, box.left, box.right),
    top: clamp(top, box.top, box.bottom),
    bottom: clamp(bottom, box.top, box.bottom),
  }
}

/** What the hero has done in this step that a mirror can see. */
const seesBlow = (trap: Trap, run: Run) => {
  const { hero, stats, events } = run
  if (!isInside(run, trap.box)) return
  const isSwing = events.some(({ type }) => type === "swing")
  if (!isSwing) return
  const half = Math.min(MOST_HALF, stats.reach / 2)
  const blow = {
    x: hero.x + hero.facing * half,
    y: hero.y - hero.height / 2,
  }
  const { x, y } = turned(trap, blow)
  remember(trap, x, y, half)
}

/**
 * A round mirror that turns everything about: left is right in it, and up is down. A
 * blow in its room comes back a moment later in the place that is opposite. So it
 * fights along on the far side, and hurts who strikes right before it and stays.
 */
export const mirror: TrapKind = {
  name: "Contrary Mirror",
  damage: 12,
  foeDamage: 22,
  windup: DELAY,
  again: 5,
  act(trap, run) {
    if (trap.mood === "idle" && trap.moodSteps === 1) trap.order = []
    trap.order = echoesOf(trap)
      .map((echo) => ({ ...echo, steps: echo.steps + 1 }))
      .filter(({ steps }) => steps < DELAY + STRIKE_STEPS)
      .flatMap(({ x, y, half, steps }) => [x, y, half, steps])
    seesBlow(trap, run)
    const echoes = echoesOf(trap)
    const now = echoes.find(({ steps }) => steps >= DELAY)
    const mood = now ? "strike" : echoes.length > 0 ? "windup" : "idle"
    if (mood !== trap.mood) {
      turnTo(trap, run, mood, 0, now ?? echoes.at(-1) ?? heartOf(trap))
    }
  },
  harms: (trap) =>
    echoesOf(trap)
      .filter(({ steps }) => steps >= DELAY)
      .map((echo) => boxOfEcho(trap, echo)),
  handles(trap) {
    const { x, y } = heartOf(trap)
    return [around(x, y, GLASS)]
  },
  /** One at the mirror itself comes right back out of it. */
  onBlow(trap) {
    const { x, y } = heartOf(trap)
    const isNew = echoesOf(trap).every(({ steps }) => steps > 1)
    if (isNew) remember(trap, x, y, MOST_HALF)
    return true
  },
}
