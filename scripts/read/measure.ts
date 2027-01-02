import { type Application, type Container, Text } from "pixi.js"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"

/* How large and how clear each text is in the picture itself, and what it lies on. */

export type Read = Readonly<{
  text: string
  /** The height of its letters' body, on a stage of 1920 by 1080. */
  size: number
  /** From 1, which nobody sees, to 21, which is black on white. */
  contrast: number
  /** From its nearest side to the edge of the picture. */
  margin: number
  box: Readonly<{ x: number; y: number; width: number; height: number }>
  /** The texts that lie over it. */
  over: readonly string[]
}>

/** Fainter than this it is on its way in or out. */
const SEEN = 0.25
/** Boxes of letters have air around them, so a little of that may be shared. */
const SHARED = 9

const alphaOf = (one: Container | null): number =>
  one ? (one.visible ? one.alpha : 0) * alphaOf(one.parent) : 1

const textsIn = (view: Container): Text[] =>
  view.visible
    ? view.children.flatMap((child) =>
        child instanceof Text ? [child] : textsIn(child as Container),
      )
    : []

const canvas = document.createElement("canvas")
Object.assign(canvas, { width: STAGE_WIDTH, height: STAGE_HEIGHT })
const context = canvas.getContext("2d", { willReadFrequently: true })
if (!context) throw new Error("There is nothing to draw on")

const pixelsOf = (app: Application) => {
  app.render()
  context.drawImage(app.canvas, 0, 0, STAGE_WIDTH, STAGE_HEIGHT)
  return context.getImageData(0, 0, STAGE_WIDTH, STAGE_HEIGHT).data
}

const even = (value: number) =>
  value > 10.3 ? ((value / 255 + 0.055) / 1.055) ** 2.4 : value / 255 / 12.92
const lightAt = (data: Uint8ClampedArray, i: number) =>
  0.2126 * even(data[i]) +
  0.7152 * even(data[i + 1]) +
  0.0722 * even(data[i + 2])
const mean = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length)

/** The letters are what goes with the text, and the rest of its box is around them. */
const contrastOf = (
  box: Read["box"],
  written: Uint8ClampedArray,
  bare: Uint8ClampedArray,
) => {
  const found: { change: number; light: number }[] = []
  const right = Math.min(STAGE_WIDTH, box.x + box.width)
  const bottom = Math.min(STAGE_HEIGHT, box.y + box.height)
  for (let y = Math.max(0, Math.round(box.y)); y < bottom; y += 1) {
    for (let x = Math.max(0, Math.round(box.x)); x < right; x += 1) {
      const i = (y * STAGE_WIDTH + x) * 4
      const change = [0, 1, 2].reduce(
        (sum, k) => sum + Math.abs(written[i + k] - bare[i + k]),
        0,
      )
      found.push({ change, light: lightAt(written, i) })
    }
  }
  const most = found.reduce((top, { change }) => Math.max(top, change), 0)
  const letters = mean(
    found
      .filter(({ change }) => change > most * 0.85)
      .map(({ light }) => light),
  )
  const farthest = found.reduce(
    (far, { light }) => Math.max(far, Math.abs(light - letters)),
    0,
  )
  const around = mean(
    found
      .filter(({ light }) => Math.abs(light - letters) > farthest * 0.6)
      .map(({ light }) => light),
  )
  const [dark, light] = [letters, around].sort((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

/** All that is to be read now. */
export const readAll = (app: Application, root: Container): Read[] => {
  const texts = textsIn(root).filter(
    (text) => text.text.trim() && alphaOf(text) > SEEN,
  )
  const written = pixelsOf(app)
  for (const text of texts) text.renderable = false
  const bare = pixelsOf(app)
  for (const text of texts) text.renderable = true
  const all = texts.map((text) => {
    const { x, y, width, height } = text.getBounds()
    const scale = Math.hypot(text.worldTransform.b, text.worldTransform.d)
    return {
      text: text.text.replaceAll("\n", " "),
      size: text.style.fontSize * scale,
      box: { x, y, width, height },
    }
  })
  return all
    .filter(
      ({ box }) =>
        box.x < STAGE_WIDTH &&
        box.y < STAGE_HEIGHT &&
        box.x + box.width > 0 &&
        box.y + box.height > 0,
    )
    .map(({ text, size, box }) => ({
      text,
      size,
      box,
      contrast: contrastOf(box, written, bare),
      margin: Math.min(
        box.x,
        box.y,
        STAGE_WIDTH - box.x - box.width,
        STAGE_HEIGHT - box.y - box.height,
      ),
      over: all
        .filter((other) => {
          if (other.box === box) return false
          const wide =
            Math.min(box.x + box.width, other.box.x + other.box.width) -
            Math.max(box.x, other.box.x)
          const high =
            Math.min(box.y + box.height, other.box.y + other.box.height) -
            Math.max(box.y, other.box.y)
          return wide > SHARED && high > SHARED + size * 0.3
        })
        .map((other) => other.text),
    }))
}
