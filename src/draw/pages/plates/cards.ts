import { fan, strips } from "@/src/draw/glass/cuts"
import { box, ellipse, lancet, type Points } from "@/src/draw/glass/shapes"
import type { Plate } from "./plate"
import { cutFrame, growBy, PANEL_GLASS, within } from "./wall"

/** Three windows, by the middle of their sills, with a card in each. */
export const CARD_WINDOWS = [404, 960, 1516].map((x) => ({ x, y: 900 }))
export const CARD_WIDTH = 460
export const CARD_HIGH = 806
/** So far over the sill the words begin, and so far the picture's middle is. */
export const CARD_PANEL = 372
export const CARD_PICTURE = 540
/** The pane below them, for what there is instead of a card. */
export const INSTEAD = { x: 960, y: 974, width: 420, height: 58 }

const SKIES = [
  [["#1f5f94", "#246f9c"], ["#2c8fae", "#349eb4"], ["#7fd0d8"]],
  [["#4a3a9a", "#5644a4"], ["#7a58c4", "#8a66cc"], ["#c0a4f0"]],
  [["#2a5a86", "#2f6a80"], ["#3f9a94", "#4caa98"], ["#a0e0c4"]],
]

const frameOf = (x: number, y: number) =>
  lancet(x, y + 24, CARD_WIDTH + 48, CARD_HIGH + 62)
const pane = box(
  INSTEAD.x - INSTEAD.width / 2,
  INSTEAD.y - INSTEAD.height / 2,
  INSTEAD.width,
  INSTEAD.height,
)
/** All that is glass. The run is seen between them. */
export const CARD_OUTLINES: readonly Points[] = [
  ...CARD_WINDOWS.map(({ x, y }) => frameOf(x, y)),
  growBy(pane, 13),
]

/** Cards of glass, that lie over the run. */
export const cardsPlate: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    CARD_WINDOWS.forEach(({ x, y }, i) => {
      const outline = lancet(x, y, CARD_WIDTH, CARD_HIGH)
      cutFrame(on, `frame ${i}`, frameOf(x, y))
      const inside = within(on, outline)
      const middle = y - CARD_PICTURE
      const air = { unlit: 0.3, lead: 5, inner: 2.8, shines: true }
      const [far, near, halo] = SKIES[i]
      const sky = inside(`sky ${i}`)
      sky(outline, {
        ...air,
        colors: far,
        light: 0.52,
        cut: fan(x, middle, 16, [1, 270]),
      })
      sky(ellipse(x, middle, 196, 196, 48), {
        ...air,
        colors: near,
        light: 0.6,
        cut: fan(x, middle, 16),
      })
      sky(ellipse(x, middle, 132, 132, 40), {
        ...air,
        colors: halo,
        light: 0.62,
        cut: fan(x, middle, 8),
      })
      const top = y - CARD_PANEL
      inside(`panel ${i}`)(
        box(x - CARD_WIDTH / 2, top, CARD_WIDTH, CARD_PANEL),
        PANEL_GLASS,
      )
      inside(`frame ${i}`)(box(x - CARD_WIDTH / 2, top - 8, CARD_WIDTH, 16), {
        colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
        light: 1.02,
        unlit: 0.5,
        cut: strips(0, 66),
        lead: 5,
        inner: 3,
      })
    })
    cutFrame(on, "instead", growBy(pane, 13), 70)
    on("instead")(pane, { ...PANEL_GLASS, light: 0.6 })
  },
}
