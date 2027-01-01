import { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt } from "@/src/sim/grid"
import type { Packed } from "@/src/sim/quirks/neverUnpacked"
import { isDart } from "@/src/sim/spells/paperDart"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import { along, line, type Stroke } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { createSpring } from "../spring"
import { box } from "../things/shapes"
import type { QuirkLook } from "./look"

/*
 * A tower of cases on the back of a ringer. Each stands on 0, 0, and is as high as it
 * says, for the next one to stand on.
 */

type Case = Readonly<{ glass: Glass; high: number }>

const BRASS = "#e8b84a"
const stitches = (points: readonly number[], count: number): Stroke[] =>
  along(points, count, (x, y) =>
    line([x - 3, y, x + 3, y], 2.4, { paint: "#ffe6b0", strength: 0.9 }),
  )

/** The heaviest of them, with corners of brass. */
const trunk: Case = {
  high: 46,
  glass: [
    {
      points: box(-45, -46, 90, 46),
      colors: ["#8a5a3c", "#9a6844"],
      isSharp: true,
      outer: 5,
      cut: (_, y) => (y < -30 ? 0 : 1),
      painted: {
        deep: "#43204e",
        high: "#ffd29a",
        round: 14,
        strokes: [
          line([-24, -44, -25, -2], 6, { paint: "#5a3040" }),
          line([24, -44, 25, -2], 6, { paint: "#5a3040" }),
        ],
      },
    },
    {
      points: [-45, 0, -45, -14, -31, 0],
      colors: [BRASS],
      isSharp: true,
      outer: 3,
    },
    {
      points: [45, 0, 45, -14, 31, 0],
      colors: [BRASS],
      isSharp: true,
      outer: 3,
    },
    {
      points: box(-8, -35, 16, 14),
      colors: [BRASS],
      isSharp: true,
      outer: 3,
      light: 1.2,
    },
  ],
}
const striped: Case = {
  high: 34,
  glass: [
    {
      points: [-12, -32, -9, -42, 9, -42, 12, -32],
      colors: ["#5a3a78"],
      outer: 4,
    },
    {
      points: box(-37, -34, 74, 34),
      colors: ["#3f9c9c", "#f0dfb8"],
      isSharp: true,
      outer: 4.5,
      light: 1.05,
      cut: (x) => Math.abs(Math.floor((x + 37) / 15)) % 2,
      painted: { deep: "#1c3a70", high: "#f8ffe8", round: 11 },
    },
  ],
}
/** A bag that is far too full, and has something of lace hanging out. */
const carpetBag: Case = {
  high: 38,
  glass: [
    {
      points: [-26, -4, -34, 14, -24, 12, -18, 17, -10, -2],
      colors: ["#fff2d8"],
      outer: 3.5,
      light: 1.15,
    },
    {
      points: [
        -41, -4, -39, -24, -24, -38, 22, -39, 40, -25, 42, -4, 30, 1, -30, 1,
      ],
      colors: ["#a86aa8"],
      outer: 5,
      painted: {
        deep: "#3c1c68",
        high: "#ffd8e8",
        round: 17,
        strokes: [
          ...stitches([-32, -9, 32, -9], 7),
          line([-15, -24, -6, -30, 2, -22, -7, -16, -15, -24], 3, {
            paint: "#ffd98a",
          }),
          line([13, -20, 21, -28, 28, -19, 20, -14, 13, -20], 3, {
            paint: "#8fe8d0",
          }),
        ],
      },
    },
  ],
}
const hatbox: Case = {
  high: 33,
  glass: [
    {
      points: [-31, -25, 31, -25, 30, -2, 0, 2, -30, -2],
      colors: ["#e8c8dc"],
      isSharp: true,
      outer: 4.5,
      painted: { deep: "#6a4a98", high: "#fffbe8", round: 15 },
    },
    {
      points: [-34, -34, 34, -34, 34, -23, 0, -20, -34, -23],
      colors: ["#7a8ae0"],
      isSharp: true,
      outer: 4.5,
      light: 1.1,
      painted: { deep: "#38288a", high: "#e0ecff", round: 8 },
    },
  ],
}
/** The smallest, with an umbrella through it. */
const topmost: Case = {
  high: 28,
  glass: [
    {
      points: [-49, -23, 40, -9, 58, -8, 41, -3, -50, -17],
      colors: ["#4a5ac0"],
      isSharp: true,
      outer: 4,
      painted: { deep: "#241a70", high: "#c8dcff", round: 5 },
    },
    { points: [-9, -26, -7, -35, 7, -35, 9, -26], colors: [BRASS], outer: 3.5 },
    {
      points: box(-27, -28, 54, 28),
      colors: ["#d89a50"],
      isSharp: true,
      outer: 4.5,
      light: 1.1,
      painted: {
        deep: "#7a3a58",
        high: "#fff0b8",
        round: 10,
        strokes: stitches([-20, -22, 20, -22], 5),
      },
    },
    disc(9, -12, 7, 7, "#7ad0c0", { outer: 2.5, light: 1.2 }),
  ],
}
const CASES = [trunk, carpetBag, striped, hatbox, topmost]

/** It is pulled down over a face, with its toe hanging to the right. */
const sock: Glass = [
  {
    points: [
      -16, -24, 14, -25, 16, 4, 24, 15, 40, 22, 42, 35, 30, 42, 11, 38, -9, 27,
      -16, 10,
    ],
    colors: ["#f2e4c4", "#58c0b8"],
    outer: 4.5,
    light: 1.15,
    cut: (_, y) => Math.abs(Math.floor((y + 40) / 11)) % 2,
    painted: { deep: "#5a3a8a", high: "#fffbe8", round: 9 },
  },
  // Its toe and its heel are darned with something else.
  {
    points: [27, 18, 40, 22, 42, 35, 30, 42, 22, 40],
    colors: ["#e8925a"],
    outer: 4,
    painted: { deep: "#8a3a68", high: "#ffe0b0", round: 6 },
  },
  {
    points: [-19, -32, 17, -33, 17, -21, -19, -20],
    colors: ["#e8925a"],
    isSharp: true,
    outer: 4,
    painted: { deep: "#8a3a68", high: "#ffe0b0", round: 5 },
  },
]
const shirt: Glass = [
  {
    points: [
      -11, -19, 0, -14, 11, -19, 34, -6, 27, 8, 16, 3, 17, 24, -17, 24, -16, 3,
      -27, 8, -34, -6,
    ],
    colors: ["#f4ead0"],
    isSharp: true,
    outer: 4,
    light: 1.1,
    painted: { deep: "#7a6ab0", high: "#ffffff", round: 9 },
  },
]
const drawers: Glass = [
  {
    points: [-19, -18, 19, -18, 24, 19, 6, 21, 0, -1, -6, 21, -24, 19],
    colors: ["#9ab4f0", "#c4d4ff"],
    isSharp: true,
    outer: 4,
    cut: (x) => Math.abs(Math.floor((x + 24) / 8)) % 2,
    painted: { deep: "#38308a", high: "#ffffff", round: 8 },
  },
]
const LAUNDRY = [sock, shirt, drawers]
const FLIES_STEPS = 80
const SIZE = 0.98
const LEAST_PART = 0.45
const COLORS: Readonly<Record<Packed, readonly string[]>> = {
  laundry: ["#fff2d8", "#58b8b0", "#9ab4f0"],
  picnic: ["#ffcf7a", "#fff2d8", "#8fe8a0"],
  purse: ["#d89a50", "#fff2d8", "#a86aa8"],
}
const SAYS: Readonly<Record<Packed, string>> = {
  laundry: "my socks!",
  picnic: "my lunch!",
  purse: "my savings!",
}

type Flying = {
  view: Container
  vx: number
  vy: number
  spin: number
  age: number
}

export const neverUnpacked: QuirkLook = ({ burst, shout, ring }) => {
  preloadGlass([...CASES.map(({ glass }) => glass), ...LAUNDRY])
  const tower = new Container()
  const behind = new Container({ children: [tower] })
  const before = new Container()
  const cases = CASES.map(({ glass }) => createPart(glass).view)
  tower.addChild(...cases)
  const sway = createSpring(0, { stiffness: 0.07, damping: 0.88 })
  const press = createSpring(0, { stiffness: 0.2, damping: 0.75 })
  let flying: Flying[] = []
  const blind = new Map<Foe, Container>()

  const fling = (
    glass: Glass,
    x: number,
    y: number,
    vx: number,
    vy: number,
  ) => {
    const { view } = createPart(glass)
    view.position.set(x, y)
    before.addChild(view)
    flying.push({ view, vx, vy, spin: vx * 0.012, age: 0 })
  }
  const clearSocks = (isGone: (foe: Foe) => boolean) => {
    for (const [foe, view] of blind) {
      if (!isGone(foe)) continue
      const { x, y } = view
      view.destroy()
      blind.delete(foe)
      if (foe.health > 0) fling(sock, x, y, foe.id % 2 ? 4 : -4, -6)
    }
  }

  return {
    behind,
    before,
    step(run: Run) {
      const { odd, hero, events, freeze, rooms, at } = run
      const { foes } = rooms[at]
      for (const event of events) {
        if (event.type === "land") press.kick(0.09)
        if (event.type === "packed") press.kick(0.14)
        if (event.type !== "caseBurst") continue
        const { holds, x } = event
        // The top of the tower, where the case was.
        const y = event.y - 60
        sway.kick(hero.vx * 0.02)
        burst(
          { x, y },
          { count: 12, colors: COLORS[holds], speed: 9, vy: -5, size: 24 },
        )
        ring({ x, y }, 90, COLORS[holds])
        shout(SAYS[holds], { x, y: y - 130 }, { size: 38 })
        fling(
          CASES[(odd.cases ?? []).length].glass,
          x,
          y,
          -hero.facing * 6,
          -11,
        )
        if (holds !== "laundry") continue
        for (let i = 0; i < 7; i += 1)
          fling(LAUNDRY[i % 3], x, y, (i - 3) * 4.4, -9 - ((i * 5) % 4) * 2)
        for (const id of event.foes) {
          const foe = foes.find((one) => one.id === id)
          if (!foe || blind.has(foe)) continue
          const { view } = createPart(sock)
          before.addChild(view)
          blind.set(foe, view)
        }
      }
      clearSocks((foe) => !foes.includes(foe) || foe.dazedSteps === 0)
      if (freeze > 0) return
      sway.step(hero.vx * -0.011)
      press.step(0)
      for (const one of flying) {
        one.age += 1
        // Cloth is soon slow in the air.
        one.vx *= 0.96
        one.vy = Math.min(4.5, one.vy + 0.45)
        one.view.x += one.vx
        one.view.y += one.vy
        one.view.rotation += one.spin
        one.view.alpha = Math.min(1, (FLIES_STEPS - one.age) / 18)
        if (one.age >= FLIES_STEPS) one.view.destroy()
      }
      flying = flying.filter(({ age }) => age < FLIES_STEPS)
    },
    draw(run, alpha, { back }, time) {
      const { hero, odd, rooms, at } = run
      const count = odd.cases?.length ?? 0
      tower.visible = !isDart(run)
      tower.position.set(back.x - hero.facing * 26, back.y + 22)
      tower.scale.set(hero.facing * SIZE, SIZE)
      tower.rotation = back.turn * 0.5
      // Under a low ceiling they are pressed together.
      const { grid } = rooms[at]
      const column = Math.floor(tower.x / CELL)
      let row = Math.floor((hero.y - hero.height) / CELL)
      while (row >= 0 && cellAt(grid, column, row) === "empty") row -= 1
      const whole = CASES.slice(0, count).reduce(
        (sum, one) => sum + one.high,
        0,
      )
      const room = (tower.y - (row + 1) * CELL) / SIZE
      const part = Math.max(LEAST_PART, Math.min(1, room / Math.max(1, whole)))
      const flat = part * (1 - Math.max(-0.1, Math.min(0.3, press.now())))
      const bend = Math.max(-0.12, Math.min(0.12, sway.now())) * hero.facing
      let x = 0
      let y = 0
      cases.forEach((view, i) => {
        view.visible = i < count
        if (i >= count) return
        const askew = (i % 2 ? 0.05 : -0.04) + Math.sin(time * 0.04 + i) * 0.012
        view.position.set(x, y)
        view.rotation = bend * i * 0.7 + askew
        view.scale.y = flat
        const { high } = CASES[i]
        x += bend * i * high * 0.5 + (i % 2 ? 4 : -4)
        y -= high * flat
      })
      for (const [foe, view] of blind) {
        const at = placeOf(foe, alpha)
        view.position.set(at.x, at.y - foe.height * 0.75)
        view.rotation = Math.sin(time * 0.35 + foe.id) * 0.16
        const large = Math.min(1.5, Math.max(1, foe.width / 70))
        view.scale.set(large * foe.facing, large)
      }
    },
  }
}
