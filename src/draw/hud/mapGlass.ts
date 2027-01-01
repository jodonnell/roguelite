import { Container } from "pixi.js"
import { line, type Painted, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { box } from "../glass/shapes"

/*
 * The rooms of the large map as leaded glass. Four pale panes are painted, and each pane
 * of a room is one of them in the color of that room: so a castle costs no more than four
 * pictures. They are painted larger than they are laid, as the map is seen from near.
 */

const LARGER = 3
const LEAD = 1.1

type Look = Readonly<{
  /** The colors of its panes, which go through the room by turns. */
  tints: readonly string[]
}>
/** What a room is like by now: each has glass of its own, and only danger is red. */
const MAP_LOOKS = {
  lords: { tints: ["#e0405a", "#c42c4c", "#ee5c68", "#b62a50"] },
  unseen: { tints: ["#4a4494", "#3c3880", "#5650a6", "#443c8c"] },
  won: { tints: ["#ffcf45", "#ffb838", "#ffe27a", "#ffc24a"] },
  open: { tints: ["#7488d0", "#6474bc", "#8ca0e0", "#6a80cc"] },
} as const satisfies Record<string, Look>
export type MapLook = keyof typeof MAP_LOOKS

const paneOf = (width: number, height: number, turned: boolean): Glass => {
  const [wide, high] = [width * LARGER, height * LARGER]
  const painted: Painted = {
    deep: "#8a6cb4",
    high: "#ffffff",
    round: 15,
    relief: 1.1,
    depth: 0.95,
    hatch: 0.12,
    grain: 0.5,
    strokes: turned
      ? [
          wash(
            [wide * 0.1, high * 0.75, wide * 0.6, high * 0.1],
            22,
            0.9,
            "#ffffff",
          ),
          line([wide * 0.5, 9, wide - 10, 10, wide - 10, high * 0.5], 4, {
            paint: "light",
          }),
        ]
      : [
          wash(
            [wide * 0.35, high * 0.95, wide * 0.95, high * 0.3],
            24,
            0.8,
            "#ffffff",
          ),
          line([wide * 0.6, 10, wide - 10, 9, wide - 9, high * 0.35], 4, {
            paint: "light",
          }),
          spot([wide - 21, 12, wide - 13, 11, wide - 12, 19], "#ffffff"),
        ],
  }
  return [
    {
      points: box(0, 0, wide, high),
      colors: turned
        ? ["#ffffff", "#dcd0ea"]
        : ["#e2d8f0", "#ffffff", "#d2c6e4"],
      cut: strips(turned ? 0.9 : -0.75, high * 0.9),
      inner: 2.2,
      isSharp: true,
      light: 1.2,
      outer: LEAD * LARGER,
      painted,
    },
  ]
}

type Size = Readonly<{ width: number; height: number }>

/** Lays panes of these two sizes: a screen of a room, and what joins it to the next. */
export const createMapGlass = (screen: Size, join: Size) => {
  const panes = [screen, join].map(({ width, height }) =>
    [false, true].map((turned) => paneOf(width, height, turned)),
  )
  preloadGlass(panes.flat())
  const view = new Container()
  return {
    view,
    clear() {
      for (const one of view.removeChildren()) one.destroy({ children: true })
    },
    /** `seed` is the same for the same pane, so that it looks the same each time. */
    lay(
      what: "screen" | "join",
      { x, y }: Readonly<{ x: number; y: number }>,
      look: MapLook,
      seed: number,
    ) {
      const { tints } = MAP_LOOKS[look]
      const [plain, turned] = panes[what === "screen" ? 0 : 1]
      const pane = createPart(seed % 2 ? turned : plain).view
      pane.position.set(x, y)
      pane.scale.set(1 / LARGER)
      pane.tint = tints[Math.floor(seed / 2) % tints.length]
      view.addChild(pane)
    },
  }
}
