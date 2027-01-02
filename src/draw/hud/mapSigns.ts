import { Container, Graphics } from "pixi.js"
import { say } from "../pages/text"
import { LEAD, type MapColors, PALE } from "./mapColors"
import type { Sign } from "./mapRooms"

/*
 * The signs on the map, each around 0, 0 and about as high as a room. They are plain
 * shapes, as they are seen from a sofa. Below the large map it says what they mean.
 */

const EDGE = 2.6

/** Some shapes as one, with one dark edge around all of them. */
const edged = (g: Graphics, lay: (more: number) => void, color = PALE) => {
  lay(EDGE)
  g.fill(LEAD)
  lay(0)
  g.fill(color)
}

const drawSkull = (g: Graphics) => {
  edged(g, (more) => {
    g.ellipse(0, -3, 12 + more, 10.5 + more)
    g.roundRect(-6.5 - more, 3 - more, 13 + 2 * more, 10 + 2 * more, 2.5 + more)
  })
  for (const way of [-1, 1]) g.ellipse(way * 5, -1.5, 3.3, 3.9)
  g.poly([0, 2.5, 2, 6, -2, 6])
  for (const x of [-2.6, 1.2]) g.rect(x, 9, 1.4, 4)
  g.fill(LEAD)
}

const drawHouse = (g: Graphics) => {
  g.poly([-14, 1.5, 0, -12, 14, 1.5, 9.5, 1.5, 9.5, 12, -9.5, 12, -9.5, 1.5])
  g.fill(PALE)
  g.stroke({ color: LEAD, width: EDGE, join: "round", alignment: 0 })
  g.rect(-3.2, 3, 6.4, 9).fill(LEAD)
}

/** One sword, aslant: two that cross look like a fence from afar. */
const drawSword = (g: Graphics) => {
  /** `along` the blade from its tip, which is at the upper right, and `aside` of it. */
  const at = (along: number, aside: number) => [
    15 - (along - aside) * 0.707,
    -15 + (along + aside) * 0.707,
  ]
  const shape = (...places: [number, number][]) =>
    g.poly(places.flatMap(([along, aside]) => at(along, aside)))
  const bar = (from: number, to: number, half: number, more: number) =>
    shape(
      [from - more, -half - more],
      [to + more, -half - more],
      [to + more, half + more],
      [from - more, half + more],
    )
  for (const [more, color] of [
    [EDGE, LEAD],
    [0, PALE],
  ] as const) {
    shape(
      [-more * 1.6, 0],
      [6, -3 - more],
      [29, -3 - more],
      [29, 3 + more],
      [6, 3 + more],
    ).fill(color)
    bar(28, 31.5, 8, more).fill(color)
    bar(31, 41, 1.9, more).fill(color)
  }
}

const drawKey = (g: Graphics) => {
  edged(
    g,
    (more) => {
      g.circle(-7, 0, 7 + more)
      g.rect(-2 - more, -2.2 - more, 17 + 2 * more, 4.4 + 2 * more)
      g.rect(5 - more, -more, 3.6 + 2 * more, 8 + 2 * more)
      g.rect(11.4 - more, -more, 3.6 + 2 * more, 8 + 2 * more)
    },
    "#ffd45e",
  )
  g.circle(-7, 0, 2.8).fill(LEAD)
}

const SIGNS: Readonly<
  Record<Sign, Readonly<{ draw: (g: Graphics) => void; means: string }>>
> = {
  boss: { draw: drawSkull, means: "Boss" },
  home: { draw: drawHouse, means: "Way home, with all your gold" },
  waves: { draw: drawSword, means: "Doors lock, enemies come in waves" },
  key: { draw: drawKey, means: "Key to the boss" },
}

/** A room that nobody has been in, as small as a sign. */
const createNewRoom = ({ bright, empty }: MapColors) => {
  const g = new Graphics().rect(-15, -11, 30, 22).fill(empty)
  return g.stroke({ color: bright, width: 3.6, alignment: 1 })
}
const NEW_ROOM = "Not been there yet"

export const createSign = (sign: Sign): Graphics => {
  const g = new Graphics()
  SIGNS[sign].draw(g)
  return g
}

const LEGEND = { size: 30, mark: 1.5, after: 36, gap: 64, high: 68, aside: 36 }

type Legend = Readonly<{
  view: Container
  /** Explains a new room, if there is one, and these signs: nothing that isn't there. */
  show: (signs: readonly Sign[], isNew: boolean, colors: MapColors) => void
}>

/** A line that says what the signs mean, with its middle at 0, and no wider than this. */
export const createLegend = (widest: number): Legend => {
  const view = new Container()
  let shown = ""
  return {
    view,
    show(signs, isNew, colors) {
      const now = [colors.bright, isNew, ...signs].join()
      if (shown === now) return
      shown = now
      for (const one of view.removeChildren()) one.destroy({ children: true })
      const { size, mark, after, gap, high, aside } = LEGEND
      const plate = new Graphics()
      view.addChild(plate)
      let x = 0
      const all: [Graphics, string][] = [
        ...(isNew
          ? [[createNewRoom(colors), NEW_ROOM] as [Graphics, string]]
          : []),
        ...signs.map((sign): [Graphics, string] => [
          createSign(sign),
          SIGNS[sign].means,
        ]),
      ]
      view.visible = all.length > 0
      for (const [picture, means] of all) {
        picture.scale.set(mark)
        picture.x = x + 20
        const text = say(means, x + 20 + after, 0, { size })
        text.anchor.set(0, 0.5)
        view.addChild(picture, text)
        x += 20 + after + text.width + gap
      }
      const width = x - gap
      plate.roundRect(-aside, -high / 2, width + 2 * aside, high, high / 2)
      plate.fill({ color: LEAD, alpha: 0.92 })
      view.pivot.x = width / 2
      view.scale.set(Math.min(1, widest / (width + 2 * aside)))
    },
  }
}
