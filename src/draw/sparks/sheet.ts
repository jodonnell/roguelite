import { CanvasSource, Rectangle, Texture } from "pixi.js"

/*
 * All that flies and flashes is cut from one sheet of white glass, which is
 * painted before the first fight. Each piece is tinted as it is thrown, so that
 * hundreds of them cost no more than one picture.
 */

/** Pixels for each unit. */
const RESOLUTION = 2
const WIDTH = 1024
const HEIGHT = 1024
const GAP = 3
const LEAD = "#0d0817"

export type Piece = Readonly<{
  texture: Texture
  /** Where its 0, 0 is, as a part of its size. */
  anchorX: number
  anchorY: number
  width: number
  height: number
}>

type Box = Readonly<{
  left: number
  top: number
  right: number
  bottom: number
}>
type Paint = (context: CanvasRenderingContext2D) => void

/** Letters are this high, from the foot of a line to the top of a number. */
export const LETTER_HEIGHT = 46
const LETTER_SIZE = 72
const LETTERS = "0123456789+-!abcdefghijklmnopqrstuvwxyz"
/** A mighty blow breaks its number into an upper and a lower part. */
const DIGITS = "0123456789"
const LETTER_LEAD = 13
/** How much bolder than the font its glass is. */
const BOLD = 2.6

export type LetterPart = "whole" | "upper" | "lower"

export type Sheet = Readonly<{
  letter: (letter: string, part?: LetterPart) => Piece | undefined
  /** How far the next letter is from this one. */
  step: (letter: string) => number
  heart: Readonly<Record<"left" | "right", Piece>>
  petal: Piece
  coin: Piece
}>

const outline = (
  context: CanvasRenderingContext2D,
  points: readonly number[],
) => {
  context.beginPath()
  for (let i = 0; i < points.length; i += 2) {
    context.lineTo(points[i], points[i + 1])
  }
  context.closePath()
}

/** Light from behind: whitest in the upper middle. */
const light = (
  context: CanvasRenderingContext2D,
  { top, bottom }: Pick<Box, "top" | "bottom">,
  dark = "#c9bfd0",
) => {
  const gradient = context.createLinearGradient(6, top, -6, bottom)
  gradient.addColorStop(0, "#e9e6ee")
  gradient.addColorStop(0.3, "#ffffff")
  gradient.addColorStop(0.62, "#f1edf2")
  gradient.addColorStop(1, dark)
  return gradient
}

/** The crack goes across all letters at the same height, so that it is one. */
const crackAt = (x: number, wide: number) => {
  const points: number[] = []
  for (let i = -1; i <= 5; i += 1) {
    points.push(
      x + (wide * i) / 4,
      -LETTER_HEIGHT * 0.46 + (i % 2 === 0 ? 3.5 : -3.5),
    )
  }
  return points
}

const paintLetter =
  (font: string, letter: string, wide: number, part: LetterPart): Paint =>
  (context) => {
    if (part !== "whole") {
      const crack = crackAt(0, wide)
      const far = part === "upper" ? -90 : 40
      outline(context, [...crack, wide * 1.5, far, -wide * 0.5, far])
      context.clip()
    }
    context.font = `${LETTER_SIZE}px "${font}"`
    context.lineJoin = "round"
    context.strokeStyle = LEAD
    context.lineWidth = LETTER_LEAD + BOLD
    context.strokeText(letter, 0, 0)
    const glass = light(context, { top: -LETTER_HEIGHT, bottom: 2 })
    context.strokeStyle = context.fillStyle = glass
    context.lineWidth = BOLD
    context.strokeText(letter, 0, 0)
    context.fillText(letter, 0, 0)
    // Only on what is there: a seam of lead, or the edge of the crack.
    context.globalCompositeOperation = "source-atop"
    context.strokeStyle = LEAD
    if (part === "whole") {
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(-6, -LETTER_HEIGHT * 0.3)
      context.lineTo(wide + 6, -LETTER_HEIGHT * 0.42)
      context.stroke()
      return
    }
    context.lineWidth = 2.6
    context.beginPath()
    const crack = crackAt(0, wide)
    for (let i = 0; i < crack.length; i += 2) {
      context.lineTo(crack[i], crack[i + 1])
    }
    context.stroke()
  }

const HALF_HEART = [
  0, -22, 10, -36, 28, -38, 41, -26, 41, -6, 28, 14, 0, 38, 7, 20, -5, 6, 6, -8,
]

/** One half of a broken heart, whose crack is at 0. */
const paintHeart =
  (side: 1 | -1): Paint =>
  (context) => {
    // The other half fits into the crack.
    const crack = [7, 20, -5, 6, 6, -8]
    const points =
      side > 0
        ? HALF_HEART
        : [...HALF_HEART.slice(0, 14).map((v, i) => (i % 2 ? v : -v)), ...crack]
    outline(context, points)
    context.lineJoin = "round"
    context.fillStyle = light(context, { top: -38, bottom: 38 }, "#8d869c")
    context.fill()
    context.save()
    context.clip()
    context.strokeStyle = LEAD
    context.lineWidth = 2.6
    context.beginPath()
    context.moveTo(0, -4)
    context.lineTo(side * 44, -16)
    context.moveTo(0, 12)
    context.lineTo(side * 40, 6)
    context.stroke()
    context.restore()
    outline(context, points)
    context.strokeStyle = LEAD
    context.lineWidth = 6
    context.stroke()
  }

/** A long pane that points right from 0, as those of a star do. */
const PETAL = [4, -5, 30, -13, 62, 0, 30, 13, 4, 5]
const paintPetal: Paint = (context) => {
  outline(context, PETAL)
  context.fillStyle = light(context, { top: -13, bottom: 13 })
  context.fill()
  context.lineJoin = "round"
  context.strokeStyle = LEAD
  context.lineWidth = 5
  context.stroke()
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(30, -13)
  context.lineTo(34, 13)
  context.stroke()
}

const paintCoin: Paint = (context) => {
  context.beginPath()
  context.arc(0, 0, 13, 0, Math.PI * 2)
  context.fillStyle = light(context, { top: -13, bottom: 13 })
  context.fill()
  context.strokeStyle = LEAD
  context.lineWidth = 4.5
  context.stroke()
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(-3, -12)
  context.lineTo(2, 12)
  context.stroke()
}

const paintSheet = (font: string): Sheet => {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH * RESOLUTION
  canvas.height = HEIGHT * RESOLUTION
  const context = canvas.getContext("2d")
  const source = new CanvasSource({
    resource: canvas,
    resolution: RESOLUTION,
    autoGenerateMipmaps: true,
  })
  let x = GAP
  let y = GAP
  let rowHeight = 0

  const cut = ({ left, top, right, bottom }: Box, paint: Paint): Piece => {
    const width = Math.ceil(right - left)
    const height = Math.ceil(bottom - top)
    if (x + width + GAP > WIDTH) {
      x = GAP
      y += rowHeight + GAP
      rowHeight = 0
    }
    if (y + height > HEIGHT) throw new Error("The sheet of sparks is full")
    if (context) {
      context.save()
      context.scale(RESOLUTION, RESOLUTION)
      context.beginPath()
      context.rect(x, y, width, height)
      context.clip()
      // What is laid over a piece may only fall on that piece.
      const own = document.createElement("canvas")
      own.width = width * RESOLUTION
      own.height = height * RESOLUTION
      const ownContext = own.getContext("2d")
      if (ownContext) {
        ownContext.scale(RESOLUTION, RESOLUTION)
        ownContext.translate(-left, -top)
        paint(ownContext)
        context.drawImage(own, x, y, width, height)
      }
      context.restore()
    }
    const texture = new Texture({
      source,
      frame: new Rectangle(x, y, width, height),
    })
    x += width + GAP
    rowHeight = Math.max(rowHeight, height)
    return {
      texture,
      anchorX: -left / width,
      anchorY: -top / height,
      width,
      height,
    }
  }

  const steps = new Map<string, number>()
  const letters = new Map<string, Piece>()
  const cutLetter = (letter: string, part: LetterPart) => {
    const wide = steps.get(letter) ?? 0
    const box = { left: -11, top: -64, right: wide + 11, bottom: 24 }
    letters.set(
      `${letter} ${part}`,
      cut(box, paintLetter(font, letter, wide, part)),
    )
  }
  if (context) context.font = `${LETTER_SIZE}px "${font}"`
  for (const letter of LETTERS) {
    const wide = context?.measureText(letter).width ?? LETTER_SIZE / 2
    steps.set(letter, wide)
    cutLetter(letter, "whole")
  }
  for (const letter of DIGITS) {
    cutLetter(letter, "upper")
    cutLetter(letter, "lower")
  }

  return {
    letter: (letter, part = "whole") => letters.get(`${letter} ${part}`),
    step: (letter) => (steps.get(letter) ?? LETTER_SIZE * 0.3) + BOLD,
    heart: {
      left: cut({ left: -46, top: -44, right: 12, bottom: 44 }, paintHeart(-1)),
      right: cut({ left: -12, top: -44, right: 46, bottom: 44 }, paintHeart(1)),
    },
    petal: cut({ left: 0, top: -18, right: 68, bottom: 18 }, paintPetal),
    coin: cut({ left: -17, top: -17, right: 17, bottom: 17 }, paintCoin),
  }
}

let sheet: Sheet | null = null

/** It is painted once, when it is first asked for: before any run. */
export const sparkSheet = (font: string): Sheet => (sheet ??= paintSheet(font))
