import { Container } from "pixi.js"
import { CELL, cellAt, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import { MOST_APPLAUSE } from "@/src/sim/quirks/onStage"
import { disc } from "../foes/pieces"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart, type Part, preloadGlass } from "../glass/part"
import { STAGE_WIDTH } from "../stage"
import type { Screen } from "@/src/sim/rooms/template"
import { openWays } from "../ways"
import type { QuirkLook } from "./look"

/*
 * An audience along the lower edge of the room, seen from behind, and a curtain
 * over the picture. They sit before the floor, where nobody can stand.
 */

const COATS = ["#4a3a94", "#3b4aa0", "#5a3a8a", "#2f5a92", "#6a3f8f"]
const HAIR = ["#7a5a3a", "#8d8aa8", "#a8683f", "#5a4a7a", "#c9a35a"]
const HAND = "#d99a6a"

const coat = (color: string): Shape => ({
  points: [-46, 60, -44, 22, -26, 4, 0, -2, 26, 4, 44, 22, 46, 60],
  colors: [color],
  light: 0.8,
  cut: (x) => (x < 0 ? 0 : 1),
})
const head = (color: string): Shape =>
  disc(0, -22, 25, 26, color, { light: 0.8, cut: (x) => (x < -4 ? 0 : 1) })

/** What is on their heads, as they are seen from behind. */
const HEADS: readonly ((color: string) => Glass)[] = [
  (color) => [head(color), disc(0, -52, 13, 12, color, { light: 0.9 })],
  (color) => [
    head(color),
    {
      points: [
        -36, -34, 36, -34, 34, -42, 20, -43, 18, -72, -18, -72, -20, -43, -34,
        -42,
      ],
      colors: ["#3a3a78", "#46468c"],
      isSharp: true,
      light: 0.85,
      cut: (_, y) => (y < -50 ? 0 : 1),
    },
  ],
  (color) => [
    disc(-24, -40, 10, 10, color, { light: 0.85 }),
    disc(24, -40, 10, 10, color, { light: 0.85 }),
    head(color),
  ],
  (color) => [
    head(color),
    {
      points: [-29, -30, -22, -50, 0, -58, 22, -50, 29, -30, 0, -36],
      colors: ["#3f7a6a", "#4a8f7a"],
      light: 0.85,
      cut: (x) => Math.floor(x / 14),
    },
    {
      points: [6, -54, 16, -84, 24, -80, 14, -50],
      colors: ["#d9c27a"],
      light: 0.9,
    },
  ],
]
const PEOPLE: readonly Glass[] = Array.from({ length: 15 }, (_, i) => [
  coat(COATS[i % COATS.length]),
  ...HEADS[(i * 3 + 1) % HEADS.length](HAIR[(i * 2) % HAIR.length]),
])
/** From the shoulder up: a sleeve, a cuff and a mitten of a hand. */
const ARMS: readonly Glass[] = COATS.map((color) => [
  {
    points: [-10, 6, -9, -30, 9, -30, 11, 6],
    colors: [color],
    light: 0.85,
    outer: 4,
  },
  {
    points: [
      -9, -36, -11, -50, -5, -60, 5, -61, 10, -54, 16, -51, 13, -42, 9, -36,
    ],
    colors: [HAND],
    light: 0.95,
    outer: 4,
  },
  {
    points: [-12, -28, -12, -38, 12, -38, 12, -28],
    colors: ["#e6dcc8"],
    isSharp: true,
    light: 0.9,
    outer: 3.5,
  },
])
/** One loop of a curtain, with a fringe of gold. */
const LOOP = 240
const swag: Glass = [
  {
    points: [
      0,
      -6,
      LOOP,
      -6,
      LOOP,
      18,
      LOOP * 0.8,
      38,
      LOOP / 2,
      48,
      LOOP * 0.2,
      38,
      0,
      18,
    ],
    colors: ["#5a2f8c", "#6a3aa0", "#4d2a80"],
    light: 0.75,
    cut: (x) => Math.floor(x / 40),
  },
  {
    points: [
      0,
      16,
      LOOP * 0.2,
      36,
      LOOP / 2,
      46,
      LOOP * 0.8,
      36,
      LOOP,
      16,
      LOOP,
      25,
      LOOP * 0.8,
      46,
      LOOP / 2,
      56,
      LOOP * 0.2,
      46,
      0,
      25,
    ],
    colors: ["#d9a53a", "#c9913a"],
    light: 0.9,
    outer: 3,
    cut: (x) => Math.floor(x / 20),
  },
]
const tulip = (color: string): Glass => [
  { points: [-2, 0, 2, 0, 3, 24, -1, 24], colors: ["#5ab05a"], outer: 2.5 },
  {
    points: [-10, 0, -12, -16, -5, -10, 0, -19, 5, -10, 12, -16, 10, 0, 0, 5],
    colors: [color],
    light: 1.3,
    outer: 3,
  },
]
const TULIPS = [tulip("#ffd45a"), tulip("#ff9fd0"), tulip("#c9a8ff")]

/** How far a head and two elbows reach. */
const ASIDE = [-50, 0, 50]
/** How far apart they sit, and all of them together: more than is ever seen. */
const APART = 160
const ROW = APART * PEOPLE.length

/** The lower edge of the lowest screen there is at this place. */
const footAt = (screens: readonly Screen[], x: number) => {
  const column = Math.floor(x / SCREEN_WIDTH)
  const rows = screens.flatMap((one) => (one.column === column ? one.row : []))
  return (Math.max(0, ...rows) + 1) * SCREEN_HEIGHT
}

const THROW_STEPS = 46
const LIE_STEPS = 90
/** Two at once would be one over the other. */
const BRAVO_APART = 50

type Person = Readonly<{
  view: Container
  body: Container
  hands: readonly Part[]
  /** Where the seat is in the first of the rows that go on through a room. */
  seat: number
  /** Everybody claps and sways a little differently. */
  own: number
}>
type Thrown = {
  view: Container
  from: number
  /** The edge that it comes over. */
  foot: number
  toX: number
  toY: number
  age: number
}

const seat = (glass: Glass, i: number): Person => {
  const body = createPart(glass).view
  const arm = ARMS[i % ARMS.length]
  const hands = [createPart(arm), createPart(arm)]
  const view = new Container({
    children: [...hands.map((one) => one.view), body],
  })
  const seat = (i + 0.5) * APART + (((i * 37) % 11) - 5) * 5
  view.scale.set(0.92)
  return { view, body, hands, seat, own: (i * 2.39) % 6.28 }
}

export const onStage: QuirkLook = ({ shout }) => {
  preloadGlass(TULIPS)
  const people = PEOPLE.map(seat)
  const curtain = new Container({
    children: Array.from({ length: STAGE_WIDTH / LOOP }, (_, i) => {
      const { view } = createPart(swag)
      view.x = i * LOOP
      return view
    }),
  })
  const flying = new Container()
  const before = new Container({
    children: [curtain, flying, ...people.map(({ view }) => view)],
  })
  let thrown: Thrown[] = []
  /** How loud it is now, which comes and goes softly. */
  let loud = 0
  let sinceBoo = 1000
  let sinceBravo = 1000
  /** The left edge of what was seen last. */
  let left = 0
  let wide = STAGE_WIDTH

  return {
    before,
    step({ odd, events, freeze, rooms, at }) {
      for (const event of events) {
        const foot = footAt(rooms[at].screens, event.x)
        if (event.type === "clap") {
          loud = Math.min(1.3, loud + 0.6)
          const count = 1 + Math.floor(event.loud * 4)
          for (let i = 0; i < count; i += 1) {
            const { view } = createPart(
              TULIPS[(i + thrown.length) % TULIPS.length],
            )
            flying.addChild(view)
            const from =
              people[(i * 5 + thrown.length * 3) % people.length].view.x
            const toX = event.x + (i - (count - 1) / 2) * 44
            thrown.push({
              view,
              from,
              foot,
              toX,
              toY: event.y + 20,
              age: -i * 6,
            })
          }
          if (event.loud > 0.7 && sinceBravo > BRAVO_APART) {
            sinceBravo = 0
            shout("bravo!", { x: event.x, y: foot - 130 }, { color: "#ffe08a" })
          }
        }
        if (event.type === "boo") {
          sinceBoo = 0
          const x = Math.max(left + 160, Math.min(left + wide - 160, event.x))
          shout("boo!", { x: x - 120, y: foot - 120 }, { color: "#b9b0e0" })
          shout(
            "boo!",
            { x: x + 130, y: foot - 105 },
            { color: "#b9b0e0", size: 28 },
          )
        }
      }
      if (freeze > 0) return
      sinceBoo += 1
      sinceBravo += 1
      const applause = (odd.applause ?? 0) / MOST_APPLAUSE
      loud += (applause * 0.8 - loud) * 0.03
      for (const one of thrown) {
        one.age += 1
        if (one.age > THROW_STEPS + LIE_STEPS) one.view.destroy()
      }
      thrown = thrown.filter(({ age }) => age <= THROW_STEPS + LIE_STEPS)
    },
    draw(run, alpha, _, time, seen) {
      const { rooms, at } = run
      const { grid, screens } = rooms[at]
      left = seen.x
      wide = STAGE_WIDTH / seen.scale
      curtain.position.copyFrom(seen)
      curtain.scale.set(1 / seen.scale)
      // It is drawn aside where a way up is behind it.
      const ways = openWays(run).filter(({ side }) => side === "top")
      curtain.children.forEach((loop, i) => {
        const from = seen.x + (i * LOOP) / seen.scale
        const to = from + LOOP / seen.scale
        loop.visible = !ways.some(
          ({ box }) =>
            box.right > from &&
            box.left < to &&
            box.bottom > seen.y &&
            box.top < seen.y + LOOP / 4,
        )
      })
      const isCross = sinceBoo < 80
      people.forEach(({ view, body, hands, own, seat }, i) => {
        // Whoever is out of sight on one side takes the next seat on the other.
        const rows = Math.ceil((seen.x - APART / 2 - seat) / ROW)
        view.x = seat + rows * ROW
        const foot = footAt(screens, view.x)
        const clap = Math.abs(Math.sin(time * 0.3 + own))
        const isClapping = !isCross && loud > 0.08 + (i % 5) * 0.1
        const shake = isCross ? Math.sin(time * 0.45 + own) * 0.12 : 0
        body.rotation = Math.sin(time * 0.03 + own) * 0.04 + shake
        // Nobody sits before a way down through the floor.
        view.visible = ASIDE.every((by) => {
          const column = Math.floor((view.x + by) / CELL)
          return cellAt(grid, column, foot / CELL - 1) !== "empty"
        })
        view.y = foot - 20 - (isClapping ? clap * 7 * Math.min(1, loud) : 0)
        hands.forEach(({ view: one }, side) => {
          const way = side === 0 ? -1 : 1
          one.visible = isClapping || isCross
          one.scale.x = way
          one.position.set(way * 36, isCross ? 8 + shake * 60 : 6)
          // Fists are shaken, or hands meet over the head.
          one.rotation = isCross
            ? way * 0.3 + Math.sin(time * 0.4 + own + side) * 0.2
            : -way * (0.62 - clap * 0.42)
        })
      })
      for (const { view, from, foot, toX, toY, age } of thrown) {
        const part = Math.max(0, Math.min(1, (age + alpha) / THROW_STEPS))
        view.visible = age >= 0
        view.position.set(
          from + (toX - from) * part,
          foot - 60 + (toY - foot + 60) * part - Math.sin(part * Math.PI) * 240,
        )
        view.rotation = part < 1 ? part * 11 : 1.3
        view.alpha = Math.min(1, (THROW_STEPS + LIE_STEPS - age) / 25)
      }
    },
  }
}
