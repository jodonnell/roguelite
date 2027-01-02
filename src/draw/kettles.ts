import { Container, Graphics } from "pixi.js"
import { KETTLES, KNOT } from "@/src/sim/foes/bridegoneFalls"
import type { Foe } from "@/src/sim/foes/foe"
import type { Spot } from "@/src/sim/foes/bridegoneWays"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { handOnString, knotOf } from "./foes/bridegone"
import { line, ring, round, spot, wash } from "./glass/brush"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { limb, soften } from "./glass/shapes"
import { INK } from "./look"

/** They are white-hot with their own light as they fly about him. */
const FLYING = "#fff0b0"
const COPPER = {
  deep: "#8a2f5c",
  high: "#fff2b0",
  round: 13,
}
/** From the middle of its foot. */
const kettle = (color: string): Glass => [
  {
    points: limb([-24, -34, -16, -58, 12, -60, 22, -36], [4, 4.5, 4.5, 4]),
    colors: ["#5a78c8"],
    light: 1.15,
    outer: 4.5,
    painted: { deep: "#24126a", high: "#dcecff", round: 5 },
  },
  {
    points: [20, -26, 34, -40, 42, -41, 42, -34, 30, -10, 18, -8],
    colors: [color],
    light: 1.25,
    outer: 5,
    painted: COPPER,
  },
  {
    points: soften([
      -26, -4, -31, -20, -22, -38, 0, -44, 20, -38, 28, -20, 24, -4, 0, 0,
    ]), // prettier-ignore
    colors: [color],
    light: 1.3,
    outer: 6,
    painted: {
      ...COPPER,
      strokes: [
        line([-22, -36, 0, -32, 19, -36], 3),
        line([10, -28, 16, -18, 14, -9], 4, { paint: "light" }),
        line(ring(-12, -16, 6, 5, 0.4, 3.4), 2.6, { strength: 0.7 }),
        wash([-24, -6, 0, -3, 24, -6], 6, 0.4),
      ],
    },
  },
  {
    points: round(-1, -45, 6, 5),
    colors: ["#ffe08a"],
    light: 1.4,
    outer: 4,
    painted: {},
  },
]
/** A can that had peaches in it once, with a hole for the string. */
const can: Glass = [
  {
    points: [-15, -32, 15, -33, 16, -2, -14, 0],
    colors: ["#a8c4f0", "#ffcf6a"],
    light: 1.2,
    cut: (_, y) => (y > -24 && y < -9 ? 1 : 0),
    outer: 5,
    inner: 3,
    painted: {
      deep: "#3a2a8a",
      high: "#f4fbff",
      round: 9,
      strokes: [spot(round(4, -17, 4), "ink")],
    },
  },
]
const great = kettle("#f0a040")
const small = kettle("#ffc45a")

type Hanging = Readonly<{
  glass: Glass
  /** Where it is in the heap, from the middle of it, and how large. */
  at: readonly [number, number]
  size: number
}>
const HEAP: readonly Hanging[] = [
  { glass: can, at: [-38, 0], size: 0.95 },
  { glass: small, at: [34, 0], size: 0.72 },
  { glass: great, at: [-3, 0], size: 1.12 },
]

/** All that is painted of them. */
export const HEAP_GLASSES: readonly Glass[] = HEAP.map(({ glass }) => glass)

/** The same heap, for somebody else. */
export const createHeap = () =>
  new Container({
    children: HEAP.map(({ glass, at, size }) => {
      const { view } = createPart(glass)
      view.position.set(...at)
      view.scale.set(size)
      return view
    }),
  })

const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind, flight }) => kind === "bridegone" && flight)

const isWhirled = ({ attack, mood }: Foe) =>
  attack === "string" && mood === "strike"

/** For how many steps one sees where they have been, and how wide that is. */
const SMEAR = 7
const WIDE = 30
/** A bow of their own glass behind them, which runs out to a point. */
const drawSmear = (smear: Graphics, trail: readonly Spot[]) => {
  smear.clear()
  if (trail.length < 4) return
  const last = trail.length - 1
  const edge = (wide: number, shift: number) =>
    trail.map(({ x, y }, i) => {
      const before = trail[Math.max(0, i - 1)]
      const after = trail[Math.min(last, i + 1)]
      const [dx, dy] = [after.x - before.x, after.y - before.y]
      const far = Math.hypot(dx, dy) || 1
      const out = (wide + shift) * (1 - i / last) ** 0.7
      return {
        x: x - (dy / far) * out,
        y: y - KETTLES.height / 2 + (dx / far) * out,
      }
    })
  const between = (from: readonly Spot[], to: readonly Spot[]) =>
    smear.poly([...from, ...to.toReversed()])
  const [above, below, middle] = [edge(WIDE, 0), edge(-WIDE, 0), edge(0, 6)]
  between(above, below).fill({ color: "#f0a040", alpha: 0.9 })
  between(above, middle).fill({ color: FLYING, alpha: 0.95 })
  between(above, below).stroke({ color: INK, width: 5, join: "round" })
}

/**
 * The kettles that were tied to him for luck, and the string. They are where the rules
 * have them: loose behind him as he bolts, and then tight, in the air, or under his arm.
 */
export const createKettlesView = () => {
  const view = new Container()
  const string = new Graphics()
  const smear = new Graphics()
  const heap = new Container()
  const parts = HEAP.map(({ glass, at, size }) => {
    const halo = createHalo(glass)
    const one = new Container({ children: [halo, createPart(glass).view] })
    one.position.set(...at)
    one.scale.set(size)
    heap.addChild(one)
    return { one, halo, at }
  })
  view.addChild(smear, string, heap)
  view.visible = false
  let time = 0
  /** How tight the string is, and how it still trembles from that. */
  let twang = 0
  let wasTight = false
  let turned = 0
  /** Where they have just been, as he whirls them: the last place comes first. */
  let trail: Spot[] = []
  return {
    view,
    step(run: Run) {
      if (run.events.some(({ type }) => type === "room") && himIn(run))
        preloadGlass(HEAP_GLASSES)
      if (run.freeze > 0) return
      time += 1
      twang *= 0.88
      const him = himIn(run)
      if (!him?.flight) return
      const { kettles, wasKettles, rope } = him.flight
      const knot = { x: him.x, y: him.y - KNOT }
      const far = Math.hypot(kettles.x - knot.x, kettles.y - knot.y)
      const isTight = far > rope - 8
      if (isTight && !wasTight) twang = 1
      wasTight = isTight
      turned += (kettles.x - wasKettles.x) * 0.02
      const [last, before] = trail
      const isBack =
        before &&
        (kettles.x - last.x) * (last.x - before.x) +
          (kettles.y - last.y) * (last.y - before.y) <
          0
      if (isBack || !isWhirled(him)) trail = []
      if (isWhirled(him)) trail = [{ ...kettles }, ...trail.slice(0, SMEAR)]
    },
    draw(run: Run, alpha: number) {
      const him = himIn(run)
      view.visible = !!him?.flight
      if (!him?.flight) return
      const { kettles, wasKettles, isHugged } = him.flight
      const x = mix(wasKettles.x, kettles.x, alpha)
      const y = mix(wasKettles.y, kettles.y, alpha)
      const speed = Math.hypot(
        kettles.x - wasKettles.x,
        kettles.y - wasKettles.y,
      )
      const isWhirling = isWhirled(him)
      // Under his arm they are a little before him, so that one sees them there.
      heap.position.set(x + (isHugged ? him.facing * 22 : 0), y)
      heap.scale.set(isHugged ? 0.8 : 1)
      // The middle of them goes round, and not their feet.
      parts.forEach(({ one, halo, at }, i) => {
        const rattles = Math.min(1, speed / 9)
        const beat = Math.sin(time * 0.9 + i * 2.1)
        one.y = at[1] - Math.abs(beat) * 15 * rattles
        one.rotation = isWhirling
          ? Math.sin(turned + i) * 0.7
          : beat * 0.22 * rattles
        halo.tint = isWhirling ? FLYING : "#ffcf6a"
        halo.alpha = isWhirling ? 1 : isHugged ? 0 : 0.35
      })
      drawSmear(smear, [{ x, y }, ...trail.slice(1)])
      string.clear()
      if (isHugged) return
      const at = {
        x: mix(him.wasX, him.x, alpha),
        y: mix(him.wasY, him.y, alpha),
      }
      const waist = { x: at.x - him.facing * 12, y: at.y - knotOf(him) }
      // He takes it into his hand to whirl them.
      const hand = handOnString(him)
      const from = hand
        ? {
            x: mix(waist.x, hand.x + at.x - him.x, hand.part),
            y: mix(waist.y, hand.y + at.y - him.y, hand.part),
          }
        : waist
      const to = { x, y: y - KETTLES.height / 2 }
      const far = Math.hypot(to.x - from.x, to.y - from.y)
      const slack = hand ? 0 : Math.max(0, him.flight.rope - far)
      const bow = Math.min(90, slack * 0.55)
      const shakes = Math.sin(time * 2.2) * twang * 16
      const middle = {
        x: (from.x + to.x) / 2,
        y:
          Math.min(Math.max(from.y, y - 4), (from.y + to.y) / 2 + bow) + shakes,
      }
      for (const [color, width] of [
        [INK, 11],
        [isWhirling ? "#fff0b0" : twang > 0.3 ? "#fffbe0" : "#ffb02e", 5],
      ] as const) {
        string.moveTo(from.x, from.y)
        string.quadraticCurveTo(middle.x, middle.y, to.x, to.y)
        string.stroke({ color, width, cap: "round" })
      }
    },
  }
}
