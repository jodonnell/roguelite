import { Container, Rectangle } from "pixi.js"
import { type Glass, sizeOf } from "@/src/draw/glass/paintPart"
import { createPart, onPainted, paintAhead } from "@/src/draw/glass/part"
import type { Stage } from "@/src/draw/stage"
import { type Paper, shoot } from "./paper"

export type Wanted = Readonly<{
  /** Whether it was asked for. */
  isWanted: (name: string) => boolean
  /** Whether this page draws it: several share the work, by its number. */
  isMine: (order: number) => boolean
}>

type Named = Readonly<{ name: string; glass: Glass }>

const isGlass = (value: unknown): value is Glass =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every(
    (shape) =>
      Array.isArray(shape?.points) &&
      shape.points.length >= 6 &&
      Array.isArray(shape.colors),
  )

const DEEPEST = 6

/** Every piece of glass that is told of, once, by where it is found first. */
export const allGlass = (): Named[] => {
  const seen = new Set<unknown>()
  const found: Named[] = []
  const look = (value: unknown, name: string, deep: number) => {
    if (typeof value !== "object" || value === null || deep > DEEPEST) return
    if (seen.has(value)) return
    seen.add(value)
    if (isGlass(value)) {
      found.push({ name, glass: value })
      return
    }
    const parts =
      value instanceof Map
        ? [...value]
        : Array.isArray(value) ||
            Object.getPrototypeOf(value) === Object.prototype
          ? Object.entries(value)
          : []
    for (const [key, part] of parts) look(part, `${name} ${key}`, deep + 1)
  }
  for (const [file, has] of globalThis.glassFiles) {
    for (const [key, value] of Object.entries(has)) {
      look(value, file.endsWith(`/${key}`) ? file : `${file} ${key}`, 0)
    }
  }
  return found
}

export const nextFrame = () =>
  new Promise((resolve) => {
    setTimeout(resolve, 0)
  })

/** Waits until all of these are painted. */
export const paintAll = async ({ app }: Stage, glasses: readonly Glass[]) => {
  let missing = glasses.length
  for (const glass of glasses) {
    onPainted(glass, () => {
      missing -= 1
    })
  }
  while (missing > 0) {
    paintAhead(app.renderer, "page")
    await nextFrame()
  }
}

/** How red a color is: danger has about 1, and rust, wine and coral less. */
const isRed = (color: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) =>
    parseInt(color.slice(at, at + 2), 16),
  )
  return red > 170 && green < red * 0.42 && blue < red * 0.42
}

/** What a strict eye would say of it, without looking. */
const remarksOn = (glass: Glass): string => {
  // As soon as one shape is painted, all of the picture is.
  const isFlat = glass.every(({ painted }) => !painted)
  const colors = glass.flatMap((shape) => shape.colors)
  const red = colors.filter(isRed).length
  return [
    isFlat ? " · flat" : "",
    red > colors.length / 3 ? " · red" : "",
  ].join("")
}

/** What figures are made of has a sheet of its own, where it is put together. */
const OF_FIGURES = /^(heroes|foes|champions)\/\w+ /
const EDGE = 6

export const layGlass = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const all = allGlass()
    .map((one, order) => ({ ...one, order }))
    .filter(
      ({ name, order }) =>
        isMine(order) &&
        !OF_FIGURES.test(`${name} `) &&
        !name.startsWith("glass/") &&
        isWanted(name),
    )
  await paintAll(
    stage,
    all.map(({ glass }) => glass),
  )
  for (const { name, glass, order } of all) {
    const { view } = createPart(glass)
    const { x, y } = view.getLocalBounds()
    const { width, height } = sizeOf(glass)
    const frame = new Rectangle(
      Math.floor(x - EDGE),
      Math.floor(y - EDGE),
      Math.ceil(width + 2 * EDGE),
      Math.ceil(height + 2 * EDGE),
    )
    const what = new Container({ children: [view] })
    paper.add(order, name + remarksOn(glass), shoot(stage, what, frame))
    what.destroy({ children: true })
  }
}
