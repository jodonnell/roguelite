import { type Container, Text } from "pixi.js"
import { INK } from "./look"
import { FONT } from "./stage"

type WordsOptions = Readonly<{
  size?: number
  color?: string
  /** The width at which lines break. */
  wrap?: number
  /** Dark edges, for words over the room. */
  hasEdge?: boolean
  /** Written on something that has its own size. */
  isFixed?: boolean
}>

/** How many times as large small words are, for eyes that want them so. */
let larger = 1
/** What has to be done to words that are there when that changes. */
const resizers = new Map<Text, (() => void)[]>()

/** Words below this are lifted towards it, to be read on a TV from the sofa. */
const FAR_SIZE = 32
const LIFT = 0.4

/** The size of words that would be this large. Those that are large stay so. */
export const sizeOfWords = (size: number): number => {
  const small = Math.max(0, Math.min(1, (58 - size) / 24))
  const lifted = size + Math.max(0, FAR_SIZE - size) * LIFT
  return Math.max(lifted, size * (1 + (larger - 1) * small))
}

export const growWords = (by: number) => {
  if (by === larger) return
  larger = by
  for (const all of resizers.values()) for (const resize of all) resize()
}

/** Does this now, and again whenever the words get another size. */
export const whenSized = (text: Text, resize: () => void) => {
  resizers.get(text)?.push(resize)
  resize()
}

/** All that is written on something. */
export const textIn = (view: Container): string =>
  view.children
    .map((child) => (child instanceof Text ? child.text : textIn(child)))
    .join(" ")

/** Words around a middle point. */
export const words = (
  text: string,
  x: number,
  y: number,
  { size = 32, color = INK, wrap, hasEdge, isFixed }: WordsOptions = {},
): Text => {
  const made = new Text({
    text,
    style: {
      fontFamily: FONT,
      fontSize: size,
      fill: color,
      align: "center",
      ...(wrap ? { wordWrap: true, wordWrapWidth: wrap } : {}),
      ...(hasEdge ? { stroke: { color: INK, width: 7, join: "round" } } : {}),
    },
  })
  made.anchor.set(0.5)
  made.position.set(x, y)
  if (isFixed) return made
  resizers.set(made, [])
  made.once("destroyed", () => resizers.delete(made))
  whenSized(made, () => {
    made.style.fontSize = sizeOfWords(size)
  })
  return made
}
