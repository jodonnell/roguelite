import { Container, Graphics } from "pixi.js"
import { UMBRELLA } from "@/src/sim/foes/duetUmbrella"
import type { Foe } from "@/src/sim/foes/foe"
import { ropeOf } from "@/src/sim/foes/ropeShape"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf } from "./between"
import { line, type Painted, wash } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { INK } from "./look"
import { easeOut, overshoot } from "./pose"

/*
 * What Huffkin and Dame Treble have thought of, as it is seen around them: the skipping
 * rope and the umbrella. What he carries until then is a part of him, see
 * `foes/huffkin.ts`, and what he says of it is in `moments/lordSays.ts`.
 */

type IdeasView = Readonly<{
  /** Behind the two, before them, and before the hero as well. */
  behind: Container
  near: Container
  before: Container
  draw: (run: Run, alpha: number) => void
}>

/** As it comes down, it is the brightest thing of all. */
const TAUT = "#fff3c8"
const HEMP = "#f2b84a"
const HEMP_LIGHT = "#fff0c0"
const TEAL = "#2fa8a8"
const CREAM = "#fff0c4"
const BRASS = "#ffc640"

/** The panes of the umbrella, from its rim on the left to that on the right. */
const RIBS = [-1, -0.62, -0.21, 0.21, 0.62, 1]
const { half: HALF, rim: RIM, tip: TIP } = UMBRELLA
/** It is a little flatter to its sides than where the rules catch what falls. */
const panel = (from: number, to: number, color: string): Glass[number] => {
  const height = (at: number) => TIP - (TIP - RIM) * at ** 2
  const across = Array.from({ length: 7 }, (_, i) => mix(from, to, i / 6))
  const over = across.flatMap((at) => [at * HALF, -height(at)])
  // Each hangs down between two ribs, as cloth does.
  const under = across.toReversed().flatMap((at, i) => {
    const sag = Math.sin((i / 6) * Math.PI)
    return [at * HALF, -RIM - 14 * (1 - Math.abs(at)) + sag * 15 - 6]
  })
  const cloth: Painted =
    color === TEAL
      ? { deep: "#123a70", high: "#a8f4d8" }
      : { deep: "#a06a9a", high: "#fffbe4" }
  const middle = (from + to) / 2
  return {
    points: [...over, ...under],
    isSharp: true,
    colors: [color],
    light: 1.12,
    outer: 6,
    painted: {
      ...cloth,
      round: 22,
      hatch: 0.1,
      strokes: [
        wash(
          [from * HALF, -RIM - 2, middle * HALF, -RIM + 6, to * HALF, -RIM - 2],
          9,
          0.5,
        ),
        line(
          [middle * HALF * 0.35, -TIP + 16, middle * HALF * 0.9, -RIM - 14],
          2.4,
          { strength: 0.4 },
        ),
      ],
    },
  }
}
const canopy: Glass = RIBS.slice(1).map((to, i) =>
  panel(RIBS[i], to, i % 2 ? CREAM : TEAL),
)
const stick: Glass = [
  {
    points: [-4, -TIP - 22, 4, -TIP - 22, 5, -84, -5, -84],
    isSharp: true,
    colors: [BRASS],
    outer: 4.5,
    painted: { deep: "#a8452e", high: "#fff6c0", round: 4 },
  },
]

type Place = Readonly<{ x: number; y: number }>

/** Where each of them holds an end of it. The hands go round with it. */
const handOf = (foe: Foe, alpha: number, turn: number): Place => {
  const { x, y } = placeOf(foe, alpha)
  const [out, up] = foe.kind === "huffkin" ? [104, 92] : [38, 112]
  return {
    x: x + foe.facing * (out + Math.cos(turn) * 8),
    y: y - up - Math.sin(turn) * 16,
  }
}

const POINTS = 40
/** How the rope lies between two hands, if its middle is so high over the floor. */
const wayOf = (from: Place, to: Place, floor: number, height: number) =>
  Array.from({ length: POINTS + 1 }, (_, i) => {
    const part = i / POINTS
    const flat = 1 - Math.abs(2 * part - 1) ** 7
    const middle = floor - 7 - height
    // High up it hangs in a bow, as it is swung out.
    const bow = height * 0.12 * Math.sin(part * Math.PI)
    return {
      x: mix(from.x, to.x, part),
      y: mix(mix(from.y, to.y, part), middle - bow, flat),
    }
  })

const trace = (g: Graphics, way: readonly Place[]) => {
  g.moveTo(way[0].x, way[0].y)
  for (const { x, y } of way.slice(1)) g.lineTo(x, y)
}

type RopeLook = Readonly<{ thick: number; near: number }>
const drawRope = (
  g: Graphics,
  way: readonly Place[],
  { thick, near }: RopeLook,
) => {
  const ends = { cap: "round", join: "round" } as const
  if (near > 0) {
    trace(g, way)
    g.stroke({ color: HEMP, width: thick * 2.6, alpha: near * 0.3, ...ends })
  }
  trace(g, way)
  g.stroke({ color: INK, width: thick + 9, ...ends })
  trace(g, way)
  g.stroke({ color: near > 0.5 ? TAUT : HEMP, width: thick, ...ends })
  // Its strands, laid round each other.
  for (let i = 1; i < way.length - 1; i += 1) {
    const [a, b] = [way[i], way[i + 1]]
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const [ux, uy] = [(b.x - a.x) / long, (b.y - a.y) / long]
    const reach = thick * 0.42
    g.moveTo(a.x - ux * reach - uy * reach, a.y - uy * reach + ux * reach)
    g.lineTo(a.x + ux * reach + uy * reach, a.y + uy * reach - ux * reach)
  }
  g.stroke({
    color: near > 0.5 ? HEMP : HEMP_LIGHT,
    width: 3.5,
    alpha: 0.95,
    cap: "round",
  })
}

/** The shadow of the rope on the whole floor, that darkens as it comes down to it. */
const drawShadow = (g: Graphics, y: number, part: number) =>
  g
    .rect(CELL, y - 5 * part, (SCREEN_COLUMNS - 2) * CELL, 5 + 7 * part)
    .fill({ color: INK, alpha: 0.55 * part })

/** It is wound around both of them at once, or around who is left: so many times. */
const drawKnot = (g: Graphics, bound: readonly Foe[], alpha: number) => {
  const sides = bound.flatMap((foe) => {
    const { x } = placeOf(foe, alpha)
    return [x - foe.width / 2 - 9, x + foe.width / 2 + 9]
  })
  const [left, right] = [Math.min(...sides), Math.max(...sides)]
  const [x, half] = [(left + right) / 2, (right - left) / 2]
  const { y } = placeOf(bound[0], alpha)
  const strain = Math.sin((bound[0].moodSteps + alpha) * 0.5) * 3
  ;[40, 70, 100].forEach((up, i) => {
    const tilt = (i % 2 ? 1 : -1) * 7
    const way = Array.from({ length: 11 }, (_, k) => {
      const part = k / 5 - 1
      return {
        x: x + part * (half + strain * (i - 1)),
        y: y - up + 16 * (1 - part * part) + tilt * part,
      }
    })
    drawRope(g, way, { thick: 11, near: 0 })
  })
}

const OPENS = { from: 12, steps: 20 }
/** How far open his umbrella is, from 0 to more than 1 as it snaps. */
const openness = ({ mood, attack, moodSteps }: Foe, alpha: number) => {
  if (attack !== "umbrella") return 0
  const steps = moodSteps + alpha
  if (mood === "windup") {
    return overshoot(clamp01((steps - OPENS.from) / OPENS.steps))
  }
  return mood === "strike" ? 1 : mood === "rest" ? 0.42 : 0
}

/** So far before his middle is the hand that he holds it with. */
const HELD_AHEAD = 92
const STICK_LEANS = Math.asin(HELD_AHEAD / (TIP - 84))
/** So high he holds it. */
const HAND = 92

export const createDuetIdeasView = (): IdeasView => {
  preloadGlass([canopy, stick])
  const behind = new Container()
  const near = new Container()
  const before = new Container()
  const ropeBehind = new Graphics()
  const ropeBefore = new Graphics()
  const knot = new Graphics()
  const dry = new Graphics()
  const cloth = createPart(canopy).view
  const held = createPart(stick).view
  // It hangs from the middle of the cloth, and ends where his hand is.
  held.pivot.y = -TIP
  held.position.y = -TIP
  const umbrella = new Container({ children: [held, cloth] })
  behind.addChild(dry, ropeBehind, umbrella)
  near.addChild(knot)
  before.addChild(ropeBefore)
  umbrella.pivot.y = -HAND

  const drawTheRope = (him: Foe, her: Foe, alpha: number) => {
    const isTurned =
      him.attack === "rope" && ["windup", "strike"].includes(him.mood)
    const isPulled = him.attack === "tangle"
    const isLaid = him.attack === "to rope"
    if (!isTurned && !isPulled && !isLaid) return
    const now = ropeOf(him, alpha)
    const isTurning = isTurned && him.mood === "strike"
    const steps = him.moodSteps + alpha
    const turn = isTurning ? (steps / (him.aimY || 1)) * 2 * Math.PI : 0
    const [from, to] = [him, her].map((foe) => handOf(foe, alpha, turn))
    const comes = isTurning ? now.comes : 0
    const isDown = isTurning && now.isDown
    const near = isDown ? 1 : clamp01((comes - 0.3) / 0.4)
    // On its way down it is before all that stand there, and so it is larger.
    const isBefore = isTurning && (now.isBefore || isDown)
    const swung = Math.sqrt(Math.max(0, comes * (1 - comes))) * 2
    const thick = 12 + (isBefore ? 9 * swung : now.height > 0 ? -3 : 0)
    // Before the first turn they try it out, and it jumps up a little.
    const isTried = isTurned && him.mood === "windup"
    const tries = isTried ? Math.abs(Math.sin(steps * 0.2)) * 26 : 0
    if (near > 0) drawShadow(ropeBehind, him.y, near)
    const way = wayOf(from, to, him.y, now.height + tries)
    drawRope(isBefore ? ropeBefore : ropeBehind, way, { thick, near })
  }

  const drawTheUmbrella = (him: Foe, alpha: number) => {
    const open = openness(him, alpha)
    umbrella.visible = open > 0
    if (!umbrella.visible) return
    const { x, y } = placeOf(him, alpha)
    const steps = him.moodSteps + alpha
    const isOver = him.mood === "rest"
    const fold = isOver ? easeOut(clamp01(steps / 14)) : 0
    // It is a little too much for him, and the wind has it.
    const sway = him.mood === "strike" ? Math.sin(steps * 0.11) * 0.012 : 0
    umbrella.position.set(x - him.facing * 26 * fold, y - HAND)
    umbrella.rotation = sway - him.facing * 0.5 * fold
    held.rotation = -him.facing * STICK_LEANS * (1 - fold)
    cloth.scale.x = Math.max(0.06, mix(isOver ? 1 : open, 0.3, fold))
    cloth.scale.y = 1 + 0.3 * (1 - Math.min(1, cloth.scale.x))
    if (isOver) return
    // Where it is dry, light falls to the floor: that is where to be.
    const wide = HALF * Math.min(1, open)
    dry
      .poly([x - wide, y - RIM, x + wide, y - RIM, x + wide, y, x - wide, y])
      .fill({ color: "#ffe6a0", alpha: 0.13 })
      .ellipse(x, y - 2, wide, 9)
      .fill({ color: "#ffe6a0", alpha: 0.5 })
  }

  return {
    behind,
    near,
    before,
    draw(run, alpha) {
      for (const g of [ropeBehind, ropeBefore, knot, dry]) g.clear()
      umbrella.visible = false
      const { foes } = run.rooms[run.at]
      const him = foes.find(({ kind }) => kind === "huffkin")
      const her = foes.find(({ kind }) => kind === "treble")
      if (him && !run.ending) {
        if (her) drawTheRope(him, her, alpha)
        drawTheUmbrella(him, alpha)
      }
      const bound = [him, her].filter(
        (foe) => foe?.attack === "knot" && foe.mood === "rest",
      ) as Foe[]
      if (bound.length > 0) drawKnot(knot, bound, alpha)
    },
  }
}
