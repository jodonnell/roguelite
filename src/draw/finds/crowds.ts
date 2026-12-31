import { Container, Graphics } from "pixi.js"
import { isRipe, RIPE_STEPS } from "@/src/sim/finds/prizePumpkin"
import type { Thing } from "@/src/sim/finds/find"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "../between"
import { INK } from "../look"
import { createCrowd } from "../things/crowd"
import { crossStitch, darningNeedle, THREAD } from "./darningNeedle"
import { tuningFork } from "./tuningFork"
import { pin, wake } from "./oneSkittle"
import { greenPumpkin, rind, ripePumpkin } from "./prizePumpkin"

/*
 * What the finds put into a room that carry a blow on to others.
 */

type Place = Readonly<{ x: number; y: number }>
type Moment = Readonly<{ run: Run; alpha: number; now: number }>

const TURN = Math.PI * 2
/** So many panes the ring of a fork has, with lead between them. */
const PANES = 22
const RING_THICK = 32
/**
 * A stitch is so far under the middle of who is sewn, as a part of its height: at its
 * shoulder, where it hides no face and is clear of the floor.
 */
const LOW = -0.24
/** So long a thread is tight after a blow. */
const TIGHT_STEPS = 16
/** So long a pumpkin is startled when it wakes. */
const WAKES = 14
/** So many pieces fly apart when it bursts. */
const RINDS = 8
/** How large it is when it is ripe. */
const PUMPKIN_SIZE = 0.74

export const createCrowdFinds = () => {
  const under = new Graphics()
  /** Before the foes, or nobody sees who is sewn to whom. */
  const threads = new Graphics()
  const behind = createCrowd([wake])
  const small = createCrowd([crossStitch, pin, greenPumpkin, ripePumpkin, rind])

  const flies = (flier: Thing, at: Place, { run, alpha }: Moment) => {
    const old = flier.age + alpha
    const fade = clamp01((flier.lasts - old) / 6)
    const foe = foeWith(run, flier.foe)
    const high = foe ? foe.height / 84 : 0.8
    const back = foe ? foe.width * 0.36 : 14
    behind.put(wake, {
      x: at.x - flier.facing * back,
      y: at.y,
      wide: flier.facing * clamp01(old / 5) * (0.75 + 0.25 * fade),
      high: high * fade,
      alpha: 0.85 * fade,
    })
    if (flier.foe !== null) return
    small.put(pin, {
      ...at,
      angle: flier.facing * old * 0.42,
      alpha: fade,
    })
  }

  /** Panes of glass that fly apart, side by side. */
  const rings = (
    { reach, age, lasts, x }: Thing,
    at: Place,
    { alpha }: Moment,
  ) => {
    const part = clamp01((age + alpha) / lasts)
    const far = Math.max(12, reach - (1 - alpha) * (reach / Math.max(1, age)))
    const thick = RING_THICK * (1 - part * 0.7)
    const shown = 1 - part ** 3
    const [honey, cream, violet] = tuningFork.colors
    for (let i = 0; i < PANES; i += 1) {
      const from = (i / PANES) * TURN + x
      const to = from + (TURN / PANES) * 0.86
      const outline = [
        [from, far],
        [(from + to) / 2, far],
        [to, far],
        [to, far - thick],
        [(from + to) / 2, far - thick],
        [from, far - thick],
      ].flatMap(([way, away]) => [
        at.x + Math.cos(way) * Math.max(0, away),
        at.y + Math.sin(way) * Math.max(0, away),
      ])
      const color = i % 5 === 2 ? violet : i % 2 ? cream : honey
      under
        .poly(outline)
        .fill({ color, alpha: shown * 0.92 })
        .stroke({ color: INK, width: 4 * (1 - part * 0.5), alpha: shown })
    }
  }

  /** From one to the next, in the order in which they were sewn. */
  const drawThread = ({ run, alpha, now }: Moment) => {
    const stitches = run.finds.things.filter(
      ({ find }) => find === "darningNeedle",
    )
    stitches.forEach((stitch, i) => {
      const at = placeOf(stitch, alpha)
      const fade = clamp01((stitch.lasts - stitch.age - alpha) / 30)
      const feels = (one: Thing) =>
        one.since === null
          ? 0
          : 1 - clamp01((one.age + alpha - one.since) / TIGHT_STEPS)
      const foe = foeWith(run, stitch.foe)
      const size = 1 + 0.5 * feels(stitch)
      const grown = clamp01((stitch.age + alpha) / 8) * size
      const low = foe ? foe.height * LOW : 0
      small.put(crossStitch, {
        x: at.x,
        y: at.y + low,
        wide: grown,
        high: grown,
        alpha: fade,
      })
      if (i === 0) return
      const last = stitches[i - 1]
      const lastFoe = foeWith(run, last.foe)
      const from = placeOf(last, alpha)
      from.y += lastFoe ? lastFoe.height * LOW : 0
      const tight = Math.max(feels(stitch), feels(last))
      const far = Math.hypot(at.x - from.x, at.y - from.y)
      // It hangs through, until somebody pulls.
      const sag = Math.min(46, 8 + far * 0.09) * (1 - tight)
      const sway = Math.sin(now * 0.05 + i) * 6 * (1 - tight)
      for (const [width, color] of [
        [14 + 4 * tight, INK],
        [7 + 3 * tight, tight > 0.3 ? darningNeedle.colors[1] : THREAD],
      ] as const) {
        threads
          .moveTo(from.x, from.y)
          .quadraticCurveTo(
            (from.x + at.x) / 2 + sway,
            (from.y + at.y + low) / 2 + sag,
            at.x,
            at.y + low,
          )
          .stroke({ color, width, alpha: fade, cap: "round" })
      }
    })
  }

  /** All of it flies apart, as far as it hits. */
  const bursts = (
    { age, lasts, reach, x }: Thing,
    at: Place,
    alpha: number,
  ) => {
    const part = clamp01((age + alpha) / lasts)
    const far = reach * (1 - (1 - part) ** 2)
    for (let i = 0; i < RINDS; i += 1) {
      // Up and to the sides, as there is a floor.
      const wild = 0.3 * Math.sin(i * 5 + x)
      const way = -Math.PI * ((i + 0.1 + wild) / (RINDS - 0.8))
      const size = (i % 3 ? 1 : 1.4) * (1 - 0.6 * part ** 2)
      small.put(rind, {
        x: at.x + Math.cos(way) * far,
        y: at.y + Math.sin(way) * far + 70 * part ** 2,
        angle: way + part * (i % 2 ? 2 : -2),
        wide: size,
        high: size,
        alpha: 1 - part ** 4,
      })
    }
  }

  const grows = (pumpkin: Thing, at: Place, { alpha, now }: Moment) => {
    if (pumpkin.foe === null) {
      bursts(pumpkin, at, alpha)
      return
    }
    const old = pumpkin.age + alpha
    const angle = Math.sin(now * 0.07 + pumpkin.x * 0.01) * 0.06
    if (!isRipe(pumpkin)) {
      const size =
        PUMPKIN_SIZE * (0.2 + 0.62 * clamp01(old / RIPE_STEPS) ** 0.8)
      small.put(greenPumpkin, {
        x: at.x,
        y: at.y + 8,
        angle,
        wide: size * clamp01(old / 6),
        high: size * clamp01(old / 6),
      })
      return
    }
    const woke = clamp01((old - RIPE_STEPS) / WAKES)
    const hop = Math.sin(woke * Math.PI)
    const beat = 1 + 0.04 * Math.sin(now * 0.22)
    const size = PUMPKIN_SIZE * (0.82 + 0.18 * woke + 0.3 * hop) * beat
    const middle = at.y - 34 * size
    for (const [far, light] of [
      [104, 0.12],
      [74, 0.2],
    ] as const) {
      under
        .circle(at.x, middle, far * beat)
        .fill({ color: "#ffd870", alpha: light * woke })
    }
    small.put(ripePumpkin, {
      x: at.x,
      y: at.y + 8 - hop * 16,
      angle,
      wide: size,
      high: size * (1 + 0.1 * hop),
    })
  }

  return {
    back: new Container({ children: [under, behind.view] }),
    front: new Container({ children: [threads, small.view] }),
    draw(moment: Moment) {
      under.clear()
      threads.clear()
      drawThread(moment)
      for (const thing of moment.run.finds.things) {
        const at = placeOf(thing, moment.alpha)
        if (thing.find === "oneSkittle") flies(thing, at, moment)
        else if (thing.find === "tuningFork") rings(thing, at, moment)
        else if (thing.find === "prizePumpkin") grows(thing, at, moment)
      }
      behind.finish()
      small.finish()
    },
  }
}
