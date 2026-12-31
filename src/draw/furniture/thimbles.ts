import { Container } from "pixi.js"
import { THIMBLE, thimblesOf } from "@/src/sim/furniture/thimbles"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { oval, slices } from "../things/shapes"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const { top: T, foot: F, high: HIGH } = THIMBLE
const SILVER = ["#a8b4cc", "#96a4c0", "#b8c2d6"]
const WHITE = ["#f2f0e8", "#e4e2dc"]

/** Dents in rows that lean over each other, as in any thimble. */
const dents = [0, 1, 2, 3].flatMap((row) =>
  Array.from({ length: 5 - (row % 2) }, (_, i): Shape => {
    const y = -HIGH + 34 + row * 26
    return {
      points: oval((i - (4 - (row % 2)) / 2) * (21 + row * 1.4), y, 6.4, 7),
      colors: ["#5c6a90"],
      light: 0.5,
      outer: 0,
    }
  }),
)
const thimble: Glass = [
  {
    points: [
      -F + 8,
      -34,
      -T + 2,
      -HIGH + 26,
      -T + 6,
      -HIGH + 9,
      T - 6,
      -HIGH + 9,
      T - 2,
      -HIGH + 26,
      F - 8,
      -34,
    ],
    colors: SILVER,
    light: 0.72,
    outer: 7,
    cut: strips(Math.PI / 2, 37),
  },
  ...dents,
  {
    points: box(-F + 3, -56, F * 2 - 6, 22),
    colors: ["#5f7fc0", "#6c8ccc"],
    light: 0.66,
    outer: 5,
    cut: strips(0, 33),
  },
  {
    points: [-F, -2, -F - 1, -22, -F + 6, -36, F - 6, -36, F + 1, -22, F, -2],
    colors: SILVER,
    light: 0.78,
    outer: 6.5,
    cut: strips(0, 46),
  },
  lip(-T, T, -HIGH + 1),
]

const coin: Glass = [
  {
    points: oval(0, -40, 38, 38, 18),
    colors: ["#ffcf4a", "#f0b838", "#ffdc74"],
    light: 0.94,
    outer: 7,
    cut: slices(9),
  },
  {
    points: oval(0, -40, 22, 22, 14),
    colors: ["#ffe28a"],
    light: 1,
    outer: 4,
  },
  ...[-7, 7].map((x): Shape => ({
    points: oval(x, -40, 4.4),
    colors: ["#8a6420"],
    light: 0.5,
    outer: 0,
  })),
]

/** A right hand that holds something by its top. Its palm is at 0. */
const glove: Glass = [
  // The cuff, with a button that shines
  {
    points: [-30, -52, -36, -96, 34, -100, 30, -52],
    colors: ["#7a68b8", "#8876c6"],
    light: 0.62,
    outer: 6,
    cut: strips(Math.PI / 2, 22),
  },
  {
    points: oval(12, -76, 7),
    colors: ["#ffcf4a"],
    light: 0.9,
    outer: 3.5,
  },
  {
    points: [-34, -58, 32, -58, 42, -30, 36, 6, -34, 8, -46, -22],
    colors: WHITE,
    light: 0.82,
    outer: 6.5,
    cut: fan(0, -90, 13),
  },
  ...[-31, -10, 11, 31].map((x, i): Shape => ({
    points: limb(
      [x * 0.86, -8, x * 1.1, 12, x * 1.16, [28, 36, 35, 27][i]],
      [11, 11, 8.5],
    ),
    colors: WHITE,
    light: 0.86,
    outer: 5.5,
  })),
  {
    points: limb([-34, -34, -56, -14, -52, 12], [12, 11, 8]),
    colors: WHITE,
    light: 0.84,
    outer: 5.5,
  },
  // The seams on its back
  ...[-14, 0, 14].map((x): Shape => ({
    points: limb([x, -44, x * 1.1, -20], [2.2]),
    colors: ["#8a88a0"],
    light: 0.5,
    outer: 0,
  })),
]
const bulb = (isLit: boolean): Glass => [
  {
    points: box(-9, -30, 18, 14),
    colors: ["#8a86a8"],
    light: 0.5,
    outer: 4,
  },
  {
    points: oval(0, 0, 21, 21, 14),
    colors: isLit ? ["#ffdf80", "#ffcf4a"] : ["#3c4468", "#444c72"],
    light: isLit ? 1 : 0.4,
    outer: 6,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]
const [dark, lit] = [bulb(false), bulb(true)]

type Place = { x: number; y: number; turn: number }

/** What each of the two hands is at, by what goes on. */
const placesOf = (piece: Piece, time: number): Place[] => {
  const { homeX, homeY, state, steps, vy } = piece
  const all = thimblesOf(piece)
  const over = (which: number): Place => ({
    x: all[which].x,
    y: homeY - HIGH - all[which].lift - 16,
    turn: 0,
  })
  const waits = [-1, 1].map((side) => {
    const isOver = state === "over"
    // They clap, or they drum on the cloth.
    const clap = Math.abs(Math.sin(time / 7)) * 70
    const drum = Math.max(0, Math.sin(time / 9 + side)) * 7
    return isOver
      ? { x: homeX + side * (34 + clap), y: homeY - 330, turn: side * 1.1 }
      : { x: homeX + (side * 5.5 * CELL) / 2, y: homeY - 34 - drum, turn: 0 }
  })
  if (state === "swaps") {
    const going = all.flatMap(({ lift }, i) => (lift === 0 ? [] : [i]))
    if (going.length === 2) return going.map(over)
    return all.map((_, i) => over(i)).filter((_, i) => i < 2)
  }
  if (state === "asks") {
    // Palms up: which one?
    const shrug = Math.sin(time / 16) * 9
    return [-1, 1].map((side) => ({
      x: homeX + side * 8.6 * CELL,
      y: homeY - 200 + shrug,
      turn: side * (1.9 + shrug * 0.01),
    }))
  }
  if (state === "shows") return [over(vy), waits[1]]
  if (state === "tells") {
    const lifted = all.findIndex(({ lift }) => lift > 0)
    const other = all.findIndex(({ lift }, i) => lift > 0 && i !== lifted)
    if (lifted < 0 || steps < 2) return waits
    return [over(lifted), other < 0 ? waits[1] : over(other)]
  }
  return waits
}

export const thimbles: FurnitureLook = dimmed({
  glasses: [thimble, coin, glove, dark, lit],
  create(piece) {
    const cups = [0, 1, 2].map(() => createPart(thimble).view)
    const gold = createPart(coin).view
    const hands = [1, -1].map((side) => {
      const part = createPart(glove).view
      const hand = new Container({ children: [part] })
      part.scale.x = side
      return hand
    })
    const bulbs = [-1, 0, 1].map((i) => {
      const off = createPart(dark).view
      const on = createPart(lit).view
      const one = new Container({ children: [off, on] })
      one.position.set(piece.homeX + i * 66, piece.homeY - 4.95 * CELL)
      return { one, on }
    })
    const table = new Container({
      children: [gold, ...cups],
      sortableChildren: true,
    })
    const view = new Container({
      children: [...bulbs.map(({ one }) => one), table, ...hands],
    })
    let now = thimblesOf(piece)
    let was = now
    const at = placesOf(piece, 0)
    let held = at.map((place) => ({ ...place }))
    return {
      view,
      step(run) {
        was = now
        now = thimblesOf(piece)
        held = at.map((place) => ({ ...place }))
        placesOf(piece, run.step).forEach((to, i) => {
          const quick = piece.state === "swaps" ? 0.55 : 0.2
          at[i].x += (to.x - at[i].x) * quick
          at[i].y += (to.y - at[i].y) * quick
          at[i].turn += (to.turn - at[i].turn) * 0.2
        })
      },
      draw(run, alpha) {
        cups.forEach((cup, i) => {
          const aside = now[i].isBehind ? -1 : 1
          const lift = mix(was[i].lift, now[i].lift, alpha)
          cup.position.set(mix(was[i].x, now[i].x, alpha), piece.homeY - lift)
          cup.zIndex = now[i].isBehind ? 1 : lift < 0 ? 5 : 3
          const isMixed = piece.state === "swaps"
          cup.scale.set(isMixed ? 1 + aside * Math.abs(lift) * 0.004 : 1)
        })
        const { state, vy, steps } = piece
        const isPaid = state === "tells" && now[vy].lift > 0 && steps >= 12
        const isTheirs = Math.floor(piece.spin / 27) !== vy
        gold.visible =
          (state === "shows" || (state === "tells" && (isTheirs || !isPaid))) &&
          now[vy].lift > 0
        gold.position.set(now[vy].x, piece.homeY)
        gold.zIndex = 0
        hands.forEach((hand, i) => {
          hand.position.set(
            mix(held[i].x, at[i].x, alpha),
            mix(held[i].y, at[i].y, alpha),
          )
          hand.rotation = mix(held[i].turn, at[i].turn, alpha)
        })
        bulbs.forEach(({ on }, i) => {
          const isLast = state === "over" && (run.step >> 3) % 3 !== i
          on.visible = piece.vx > i && (state !== "over" || isLast)
        })
      },
    }
  },
})
