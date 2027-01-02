import { createElsewhere } from "./elsewhere"
import { Container, Graphics, type Text } from "pixi.js"
import type { Direction } from "@/src/sim/body"
import { KNOT } from "@/src/sim/foes/bridegoneFalls"
import { roofAt } from "@/src/sim/foes/bridegoneWays"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { bridegone } from "./foes/bridegone"
import { createFoeFigure, type FoeFigure } from "./foes/figure"
import { alongLines, between, line, round, spot } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { limb, soften } from "./glass/shapes"
import { createHeap, HEAP_GLASSES } from "./kettles"
import { INK } from "./look"
import { words } from "./words"

/*
 * The end of the Bridegone. He sits there, and somebody runs past over the roofs, in white,
 * with kettles of her own. She had climbed out of the other window. So he runs again, and
 * for the first time he runs after somebody.
 */

const IVORY = "#fff2dc"
const ivory = { deep: "#7a5cc0", high: "#fffdf0", round: 14 }

/** All of her that isn't legs, from the middle of her feet, and she runs to the right. */
const gown: Glass = [
  // Her veil, which has never caught up with her.
  {
    points: soften([
      4, -176, -30, -172, -74, -146, -118, -138, -96, -124, -112, -106, -70,
      -116, -34, -138, -6, -150,
    ]), // prettier-ignore
    colors: ["#cdd8ff", "#e6ecff"],
    light: 1.1,
    cut: alongLines([0, -168, -50, -140, -120, -122]),
    outer: 5,
    inner: 2.6,
    painted: { deep: "#5a5ac0", high: "#ffffff", round: 8 },
  },
  {
    points: soften([
      -8, -134, 14, -136, 18, -108, 42, -74, 56, -40, 24, -34, -12, -42, -52,
      -34, -78, -48, -42, -80, -14, -106,
    ]), // prettier-ignore
    colors: [IVORY],
    light: 1.25,
    outer: 6,
    painted: {
      ...ivory,
      strokes: [
        ...between([-8, -104, -54, -44], [14, -106, 40, -42], 5, (points) =>
          line(points, 3, { strength: 0.5 }),
        ),
        line([-14, -106, 2, -101, 17, -107], 4, { paint: "#2f9a8a" }),
      ],
    },
  },
  // One arm is ahead of her, and holds what was left of the flowers.
  {
    points: limb([6, -126, 30, -120, 52, -132], [8, 7, 7]),
    colors: [IVORY],
    light: 1.25,
    outer: 5,
    painted: ivory,
  },
  ...[
    [58, -146],
    [70, -136],
    [60, -130],
  ].map(([x, y]) => ({
    points: round(x, y, 9),
    colors: ["#ffb02e"],
    light: 1.45,
    outer: 4,
    painted: { deep: "#c0601e", high: "#fff6b0", round: 5 },
  })),
  {
    points: soften([
      -8, -166, 8, -174, 22, -164, 32, -154, 22, -148, 16, -138, 0, -136, -9,
      -148,
    ]), // prettier-ignore
    colors: ["#e6d2e4"],
    light: 1.25,
    outer: 5.5,
    painted: {
      deep: "#7a5cc0",
      high: "#fffbe8",
      round: 9,
      strokes: [
        spot(round(13, -158, 3.6), "ink"),
        line([10, -146, 17, -144, 22, -148], 3),
      ],
    },
  },
  // Curls
  ...[
    [-10, -168, 10],
    [2, -179, 11],
    [-15, -155, 9],
  ].map(([x, y, r]) => ({
    points: round(x, y, r),
    colors: ["#e8943a"],
    light: 1.15,
    outer: 4.5,
    painted: { deep: "#7a2c6a", high: "#ffe6a0", round: 6 },
  })),
]
const leg: Glass = [
  {
    points: limb([0, -4, 0, 20, 0, 44], [8, 7, 6]),
    colors: ["#ffb02e", IVORY],
    light: 1.2,
    cut: (_, y) => Math.floor((y + 4) / 10) % 2,
    outer: 5,
    inner: 2.6,
    painted: ivory,
  },
  {
    points: soften([-9, 38, 7, 38, 26, 48, 24, 57, -9, 57]),
    colors: ["#6a4aa8"],
    light: 1.25,
    outer: 5,
    painted: { deep: "#2a1060", high: "#dcc4ff", round: 6 },
  },
]

/**
 * When she comes by, how fast, and how far behind her the kettles are. All of it is over
 * before the castle is shown: see `LIGHT_STEPS`.
 */
const COMES = 2
const SPEED = 21
const FROM = 9 * CELL
const TRAILS = 210
/** He hears her, looks after her, asks, and is off. */
const LOOKS = 30
const LEAVES = 72
const RUNS = 15
const OVER = 300
const SAYS = [
  { from: 20, until: 76, text: "She ran too?" },
  { from: 76, until: 150, text: "Wait!" },
] as const

/** How high somebody is who runs over the roofs here, and in a bow over each gap. */
const wayOver = (grid: Grid, x: number): number => {
  const here = roofAt(grid, x)
  if (here !== null) return here
  const edge = (way: Direction) => {
    for (let far = 0; far < 8 * CELL; far += 10) {
      const y = roofAt(grid, x + way * far)
      if (y !== null) return { far, y }
    }
    return { far: 0, y: 13 * CELL }
  }
  const [before, after] = [edge(-1), edge(1)]
  const part = before.far / Math.max(1, before.far + after.far)
  const bow = Math.sin(part * Math.PI) * 150
  return before.y + (after.y - before.y) * part - bow
}

type Spot = Readonly<{ x: number; y: number }>

/** From a waist to the kettles. */
const drawString = (g: Graphics, from: Spot, { x, y }: Spot) => {
  const middle = { x: (from.x + x) / 2, y: Math.max(from.y, y - 30) }
  for (const [color, width] of [
    [INK, 11],
    ["#ffb02e", 5],
  ] as const) {
    g.moveTo(from.x, from.y)
    g.quadraticCurveTo(middle.x, middle.y, x, y - 30)
    g.stroke({ color, width, cap: "round" })
  }
}

type Scene = Readonly<{
  way: Direction
  x: number
  grid: Grid
  him: FoeFigure
  foe: Foe
  bride: Container
  legs: readonly Container[]
  heaps: readonly Container[]
  strings: Graphics
  says: readonly Text[]
}>

export const createRunawaysView = () => {
  const view = new Container()
  let scene: Scene | null = null
  let age = 0

  const isElsewhere = createElsewhere()

  const clear = () => {
    scene?.him.destroy()
    for (const child of view.removeChildren()) child.destroy({ children: true })
    scene = null
  }

  const begin = (run: Run, x: number) => {
    clear()
    age = 0
    const { grid } = run.rooms[run.at]
    // To where there is more of the way left.
    const way: Direction = x < (grid[0].length * CELL) / 2 ? 1 : -1
    const foe = createFoe("bridegone", 0, x, wayOver(grid, x))
    Object.assign(foe, { attack: "booted", mood: "rest", facing: -way })
    const him = createFoeFigure(bridegone, 1)
    const legs = [0, 1].map((i) => {
      const { view: one } = createPart(leg)
      one.position.set(i ? 8 : -6, -56)
      return one
    })
    const bride = new Container({
      children: [...legs, createPart(gown).view],
    })
    const heaps = [createHeap(), createHeap()]
    const says = SAYS.map(({ text }) =>
      words(text, 0, 0, { size: 46, color: "#fff2d0", hasEdge: true }),
    )
    const strings = new Graphics()
    view.addChild(strings, ...heaps, bride, him.view, ...says)
    scene = { way, x, grid, him, foe, bride, legs, heaps, strings, says }
  }

  return {
    view,
    step(run: Run) {
      if (isElsewhere(run)) clear()
      for (const event of run.events) {
        // All of it is painted before it is needed.
        const isNearEnd = event.type === "antic" && event.what === "cornered"
        if (isNearEnd) preloadGlass([gown, leg, ...HEAP_GLASSES], "next")
        if (event.type === "foeFell" && event.kind === "bridegone")
          begin(run, event.x)
      }
      if (!scene || run.freeze > 0) return
      age += 1
      if (age > OVER) {
        clear()
        return
      }
      const { foe, him, way, grid, x } = scene
      const isOff = age > LEAVES
      const at = isOff ? x + way * (age - LEAVES) * RUNS : x
      const y = wayOver(grid, at)
      Object.assign(foe, {
        wasX: foe.x,
        wasY: foe.y,
        x: at,
        y,
        vx: at - foe.x,
        vy: y - foe.y,
        moodSteps: foe.moodSteps + 1,
        mood: age < LOOKS ? "rest" : "idle",
        attack: age < LOOKS ? "booted" : isOff ? "bolt" : "crack",
        facing: age < LOOKS ? -way : way,
      })
      him.step(foe, false)
    },
    draw(_: Run, alpha: number) {
      if (!scene) return
      const { way, x, grid, him, foe, bride, legs, heaps, strings, says } =
        scene
      strings.clear()
      const wide = grid[0].length * CELL
      const now = age + alpha
      him.draw(foe, alpha)
      const isThere = (at: number) => at > 1.5 * CELL && at < wide - 1.5 * CELL
      const herX = x - way * FROM + way * Math.max(0, now - COMES) * SPEED
      const stride = now * 0.44
      bride.visible = isThere(herX) && now > COMES
      bride.scale.set(way * 0.86, 0.86)
      bride.position.set(
        herX,
        wayOver(grid, herX) - Math.abs(Math.sin(stride)) * 12,
      )
      legs.forEach((one, i) => {
        one.rotation = Math.sin(stride + i * Math.PI) * 1.05
      })
      const hisX = foe.wasX + (foe.x - foe.wasX) * alpha
      for (const [i, lead] of [herX, hisX].entries()) {
        const isTied = i === 0 || now > LEAVES + 14
        const at = lead - way * (isTied ? TRAILS : 150)
        heaps[i].visible = isThere(at) && (i === 1 || bride.visible)
        const hops = isTied ? Math.abs(Math.sin(now * 0.4 + i)) * 22 : 0
        heaps[i].position.set(at, wayOver(grid, at) - hops)
        heaps[i].rotation = isTied ? Math.sin(now * 0.33) * 0.16 : 0
        if (heaps[i].visible) {
          const from = { x: lead - way * 12, y: wayOver(grid, lead) - KNOT }
          drawString(strings, from, heaps[i])
        }
      }
      him.view.visible = isThere(hisX)
      says.forEach((text, i) => {
        const { from, until } = SAYS[i]
        const seen = Math.min(1, (now - from) / 8, (until - now) / 12)
        text.alpha = Math.max(0, seen)
        text.position.set(hisX, foe.y - foe.height - 56)
      })
    },
  }
}
