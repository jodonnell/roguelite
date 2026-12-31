import { Container, Graphics, Rectangle } from "pixi.js"
import type { Stage } from "@/src/draw/stage"

declare global {
  /** Told by each file in src/draw/: what it has at its top. See sheets.mjs. */
  var glassFiles: [file: string, has: Record<string, unknown>][]
}

/** What the far wall is like in a lost room, and in one that is won. */
const WALLS = { dark: "#15183a", light: "#4f8fa0" }

type Tile = Readonly<{ picture: HTMLImageElement; name: string }>

const WIDTH = 2400
const MOST_HEIGHT = 3000
const GAP = 10
const LINE = 20
const LEAST_WIDTH = 60

const pictureOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas")
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  const context = canvas.getContext("2d")
  if (!context) throw new Error("There is no canvas to draw on")
  return { canvas, context }
}

/** A copy of a part of a picture, smaller. */
export const cutOut = (
  from: HTMLCanvasElement,
  { x, y, width, height }: Rectangle,
  scale: number,
): HTMLCanvasElement => {
  const { canvas, context } = pictureOf(width * scale, height * scale)
  context.imageSmoothingQuality = "high"
  context.drawImage(
    from,
    x,
    y,
    width,
    height,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  return canvas
}

/** What is shown, before a dark and a light wall that lie side by side. */
export const shoot = (
  { app }: Stage,
  what: Container,
  frame: Rectangle,
  walls: readonly string[] = Object.values(WALLS),
): HTMLCanvasElement => {
  const { canvas, context } = pictureOf(
    frame.width * walls.length,
    frame.height,
  )
  walls.forEach((wall, i) => {
    const { x, y, width, height } = frame
    const back = new Graphics().rect(x, y, width, height).fill(wall)
    const target = new Container({ children: [back, what] })
    const shot = app.renderer.extract.canvas({ target, frame, resolution: 1 })
    context.drawImage(shot as HTMLCanvasElement, i * width, 0)
    target.removeChild(what)
    target.destroy({ children: true })
  })
  return canvas
}

/** Tiles as they travel from the pages that draw them to the one that lays them out. */
export type Sent = Readonly<{
  /** Which sheet it belongs on, and where among the others. */
  sheet: string
  order: number
  name: string
  data: string
}>

/** Takes tiles for a sheet, to be sent on. */
export const createPaper = (sheet: string) => {
  const sent: Sent[] = []
  return {
    sent: sent as readonly Sent[],
    add(order: number, name: string, picture: HTMLCanvasElement) {
      const data = picture.toDataURL("image/jpeg", 0.95)
      sent.push({ sheet, order, name, data })
    },
  }
}
export type Paper = ReturnType<typeof createPaper>

const wideAs = ({ picture }: Tile) => Math.max(LEAST_WIDTH, picture.width) + GAP
const highAs = (row: readonly Tile[]) =>
  Math.max(0, ...row.map(({ picture }) => picture.height)) + LINE + GAP

/** Puts things one after the other, and begins anew where they would get too long. */
const breakUp = <Item>(
  items: readonly Item[],
  sizeOf: (item: Item) => number,
  most: number,
): Item[][] => {
  const all: Item[][] = []
  let size = Infinity
  for (const item of items) {
    if (size + sizeOf(item) > most) {
      all.push([])
      size = 0
    }
    all.at(-1)?.push(item)
    size += sizeOf(item)
  }
  return all
}

const drawSheet = (rows: readonly Tile[][]): string => {
  const { canvas, context } = pictureOf(
    WIDTH,
    rows.reduce((sum, row) => sum + highAs(row), GAP),
  )
  context.fillStyle = "#0b0b12"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.font = "15px sans-serif"
  context.fillStyle = "#f0e8d0"
  let y = GAP
  for (const row of rows) {
    let x = GAP
    for (const tile of row) {
      context.drawImage(tile.picture, x, y + LINE)
      context.fillText(tile.name, x, y + 15, wideAs(tile) - GAP)
      x += wideAs(tile)
    }
    y += highAs(row)
  }
  return canvas.toDataURL("image/jpeg", 0.9)
}

/** Lays tiles out in rows, on as many sheets as it takes. */
export const laySheets = async (sent: readonly Sent[]): Promise<string[]> => {
  const sorted = [...sent].sort((a, b) => a.order - b.order)
  const tiles = await Promise.all(
    sorted.map(async ({ name, data }) => {
      const picture = new Image()
      picture.src = data
      await picture.decode()
      return { name, picture }
    }),
  )
  const rows = breakUp(tiles, wideAs, WIDTH - GAP)
  return breakUp(rows, highAs, MOST_HEIGHT).map(drawSheet)
}
