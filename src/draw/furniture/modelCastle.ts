import { Container } from "pixi.js"
import { chambersOf, isClosed } from "@/src/sim/furniture/modelCastle"
import { rooms as templates } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { GILT, PLINTH } from "../secrets/paint"
import { OPAL, opalTint } from "../secrets/opal"
import type { FurnitureLook } from "./figure"
import { toyGlass } from "./toys"

/** A chamber is painted this large, and then made to fit. */
const SIZE = { width: 130, height: 74 }
const WALL = 7

const chamber = (colors: readonly string[], light: number): Glass => [
  {
    points: box(0, 0, SIZE.width, SIZE.height),
    colors: ["#a87c58", "#b88a64", "#9a7050"],
    isSharp: true,
    light: 0.84,
    outer: 5,
    inner: 2,
    cut: (x, y) =>
      y < WALL + 2 || y > SIZE.height - WALL - 2
        ? Math.floor(x / 44)
        : 8 + Number(x > 60),
    painted: { ...PLINTH, high: "#ffe0b0", round: 4 },
  },
  {
    points: box(WALL, WALL, SIZE.width - 2 * WALL, SIZE.height - 2 * WALL),
    colors,
    isSharp: true,
    light,
    outer: 3.4,
    inner: 1.7,
    cut: (x, y) =>
      Math.floor((y + (x > 65 ? 9 : 0)) / 20) * 6 +
      Math.floor((x + y * 0.2) / 31),
    painted: {
      ...PLINTH,
      hatch: 0,
      strokes: [wash([10, SIZE.height - 12, 120, SIZE.height - 12], 9, 0.4)],
    },
  },
]
/** Where one has been there is light. */
const LIT = [
  chamber(["#f8c878", "#ffd890", "#f0b868"], 1.08),
  chamber(["#e89aa8", "#f4aeb8", "#dc8c9c"], 1.02),
  chamber(["#8cc0e0", "#a0d0ec", "#7cb0d4"], 1.02),
]
/** Where one may be let in. */
const inviting = chamber(OPAL, 1.2)
const dark = chamber(["#3c3a70", "#464480", "#343262"], 0.5)
const last = chamber(["#7c50a8", "#8c60b8", "#6c4498"], 0.74)
/** A rail along what one can walk on, up there. */
const rail: Glass = [
  {
    points: box(0, 0, SIZE.width, 9),
    colors: ["#f0c060", "#fad078"],
    isSharp: true,
    light: 1.02,
    outer: 3.4,
    inner: 1.7,
    cut: (x) => Math.floor(x / 33),
    painted: GILT,
  },
]
/** One stands on each part of the castle that ends in the air, and a flag flies. */
const turret: Glass = [
  {
    points: [-24, 0, -24, -18, -32, -20, 0, -62, 32, -20, 24, -18, 24, 0],
    colors: ["#b05c84", "#c06c94", "#a87c58", "#b88a64"],
    isSharp: true,
    light: 0.96,
    outer: 4,
    inner: 1.8,
    cut: (x, y) => (y > -19 ? 2 : 0) + Number(x > 0),
    painted: PLINTH,
  },
  {
    points: [0, -86, 24, -78, 2, -68, 2, -58, -1, -58],
    colors: ["#ffd564"],
    light: 1.1,
    outer: 3,
    painted: GILT,
  },
]
const foe: Glass = [
  {
    points: ellipse(0, -7, 7, 7, 14),
    colors: ["#2a2050"],
    light: 0.5,
    outer: 2.4,
  },
]
const you: Glass = [
  {
    points: ellipse(0, -9, 8, 9, 16),
    colors: ["#fff6d0"],
    light: 1.4,
    outer: 2.6,
    cut: fan(0, -9, 4),
  },
  {
    points: ellipse(0, -22, 6, 6, 12),
    colors: ["#ffe490"],
    light: 1.4,
    outer: 2.2,
  },
]
const TOY_SIZE = 0.28
const MOST_FOES = 5
const SHAKES_STEPS = 34

const colorsOf = (run: Run, room: number) => {
  if (room === run.castle.boss) return last
  const { isVisited } = run.rooms[room]
  const { kind }: RoomTemplate = templates[run.castle.rooms[room].template]
  if (!isVisited) return dark
  return LIT[kind === "hidden" ? 1 : kind === "treasure" ? 2 : 0]
}

export const modelCastle: FurnitureLook = {
  glasses: [
    ...LIT,
    inviting,
    dark,
    last,
    rail,
    foe,
    you,
    ...Object.values(toyGlass).flat(),
  ],
  create(piece, run) {
    const parts = chambersOf(piece, run).map((one) => {
      const invites = createPart(inviting).view
      invites.visible = false
      const view = new Container({
        children: [createPart(colorsOf(run, one.room)).view, invites],
      })
      const { left, right, top, bottom } = one.box
      view.scale.set((right - left) / SIZE.width, (bottom - top) / SIZE.height)
      view.position.set(left, top)
      return { ...one, view, invites, isOpen: !isClosed(run, one.room) }
    })
    const rails = parts.flatMap(({ isTop, box: { left, right, top } }) => {
      if (!isTop) return []
      const one = createPart(rail).view
      one.position.set(left, top)
      one.scale.x = (right - left) / SIZE.width
      return [one]
    })
    const turrets = parts.flatMap(({ isTop, box: { right, top } }) => {
      const isEnd = !parts.some(
        ({ isTop: also, box }) =>
          also && Math.abs(box.top - top) < 2 && Math.abs(box.left - right) < 2,
      )
      if (!isTop || !isEnd) return []
      const one = createPart(turret).view
      one.position.set(right - 34, top + 2)
      return [one]
    })
    // Each foe is a dot that goes to and fro, and has no idea.
    const dots = parts.flatMap(({ room, box: { left, right, bottom } }, i) => {
      if (parts.findIndex((other) => other.room === room) !== i) return []
      const count = Math.min(MOST_FOES, run.rooms[room].foes.length)
      return Array.from({ length: count }, (_, which) => {
        const { view } = createPart(foe)
        view.y = bottom - 9
        const middle = left + ((which + 0.7) / (count + 0.4)) * (right - left)
        return { view, middle, room }
      })
    })
    const own = parts.find(({ room }) => room === run.at)
    const me = createPart(you).view
    const shine = createHalo(you, 26)
    shine.blendMode = "add"
    const here = new Container({ children: [shine, me] })
    if (own) {
      const { left, right, bottom } = own.box
      here.position.set((left + right) / 2, bottom - 8)
    }
    here.visible = !!own
    const place = parts.find(({ room }) => room === run.hidden.great?.room)
    const things = Object.entries(toyGlass).map(([name, glasses]) => {
      const view = new Container({
        children: glasses.map((glass) => createPart(glass).view),
      })
      view.scale.set(TOY_SIZE)
      const { left, right, bottom } = (place ?? parts[0]).box
      view.position.set(left + (right - left) * 0.76, bottom - 8)
      return { name, view }
    })
    const view = new Container({
      children: [
        ...parts.map((one) => one.view),
        ...turrets,
        ...rails,
        ...dots.map((dot) => dot.view),
        ...things.map((one) => one.view),
        here,
      ],
    })
    let shakes = SHAKES_STEPS
    return {
      view,
      trembling: [],
      step: () => void (shakes += 1),
      told: () => void (shakes = 0),
      draw(now, alpha) {
        const time = now.step + alpha
        const part = Math.max(0, 1 - (shakes + alpha) / SHAKES_STEPS)
        for (const { room, view: one, box: at, invites, isOpen } of parts) {
          // Light goes through all that one can choose, from left to right.
          invites.visible = now.hidden.isChoosing && isOpen
          invites.alpha = 0.35 + 0.35 * Math.sin(time / 22 - at.left / 190)
          const by = room === piece.length ? part : 0
          one.position.set(at.left + Math.sin(time * 1.7) * 5 * by, at.top)
        }
        for (const { view: dot, middle, room } of dots) {
          const by = room === piece.length ? part : 0
          dot.position.x = middle + Math.sin(time / 50 + middle) * 7
          dot.pivot.y = Math.abs(Math.sin(time / 4 + middle)) * 22 * by
        }
        for (const { name, view: one } of things) {
          one.visible = now.hidden.lore?.small === name
        }
        // It is you, and it waves when you do.
        const { hero } = now
        here.scale.x = hero.facing
        me.pivot.y = hero.isGrounded ? 0 : 5
        shine.tint = opalTint(time)
        shine.alpha = 0.6 + 0.2 * Math.sin(time / 20)
      },
      lights: () => {
        const lit = parts.filter(({ room }) => run.rooms[room].isVisited)
        return lit.slice(0, 5).map(({ box: { left, right, top, bottom } }) => ({
          x: (left + right) / 2,
          y: (top + bottom) / 2,
          reach: 260,
          strength: 0.4,
          color: [1, 0.82, 0.55] as const,
        }))
      },
    }
  },
}
