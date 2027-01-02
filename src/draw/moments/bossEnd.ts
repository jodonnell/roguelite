import type { PointData } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import { GOLD, WHITE, wayTo } from "../effects/look"
import type { Tools } from "../effects/show"
import { lordLookOf } from "../lords"

/*
 * The last blow of a run: the boss still stands for a breath, with light breaking out
 * of it at more and more places, and only then falls apart.
 */

/** So long it stands there after the blow, if it does nothing of its own then. */
const BOSS_STANDS = 20
/** How a lord ends that doesn't fall apart. */
const endOf = (kind: FoeName) => lordLookOf(kind)?.ends
export const standsFor = (kind: FoeName) =>
  lordLookOf(kind)?.lasts?.steps ?? BOSS_STANDS
export const actsItsEnd = (kind: FoeName) => !!lordLookOf(kind)?.lasts
export const goesTo = (kind: FoeName) => lordLookOf(kind)?.lasts?.goesTo
export const isUnbroken = (kind: FoeName) => endOf(kind) === "stays whole"
/** The finale goes on bursting for so long after that. */
const FINALE_STEPS = 54
/** Light gets out at these steps of the last ones that it stands, faster and faster. */
const LEAKS = [1, 8, 13, 17]
/** He doesn't fall apart, and sits down: see `lastSupper.ts`. */
export const sitsDown = (kind: FoeName) => endOf(kind) === "sits down"
/** Nobody makes a noise about this one. */
export const isAsleep = (kind: FoeName) => endOf(kind) === "goes to bed"
/** They don't end: one only runs on, one has his supper, and one goes to bed. */
export const runsOn = (kind: FoeName) =>
  endOf(kind) === "runs on" || sitsDown(kind) || isAsleep(kind)

type How = Readonly<{
  kind: FoeName
  colors: readonly string[]
  direction: number
}>

/** All of it flies, and what is left bursts again and again. */
export const burstBoss = (
  at: PointData,
  { colors, direction }: Omit<How, "kind">,
  { ring, glow, beams, burst, celebrate }: Tools,
) => {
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
}

export const showBossEnd = (from: PointData, how: How, tools: Tools) => {
  const { crack, ring, glow, beams, after, burst } = tools
  const { kind, colors, direction } = how
  const stands = standsFor(kind)
  lordLookOf(kind)?.lasts?.shows?.(from, direction, tools)
  const at = goesTo(kind) ?? from
  const way = wayTo(direction)
  crack(from, {
    way,
    reach: 260,
    colors: [WHITE, ...colors],
    count: 13,
    life: 18,
  })
  glow(from, 300, colors[0], 20)
  for (const [i, wait] of LEAKS.entries()) {
    after(stands - BOSS_STANDS + wait, () => {
      const gap = { x: at.x + (i % 2 ? 46 : -46), y: at.y + (i - 1.5) * 26 }
      beams(gap, 240 + i * 130, GOLD, 24)
      ring(gap, 70 + i * 34, [...GOLD, WHITE], 12)
      burst(gap, { count: 5, colors, vy: -4, speed: 9, size: 24, inFront: 3 })
    })
  }
  after(stands, () => {
    if (goesTo(kind)) {
      // What is there from now on has to be seen.
      ring(at, 420, [...colors, WHITE], 30)
      glow(at, 260, colors[0], 14)
      burst(at, { count: 12, colors, vy: -5, speed: 17, size: 30, inFront: 0 })
      return
    }
    burstBoss(at, how, tools)
    after(9, () => ring(at, 700, [...GOLD, WHITE], 40))
  })
}
