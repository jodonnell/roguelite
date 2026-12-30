import { Text } from "pixi.js"
import { INK } from "./look"
import { FONT } from "./stage"

type WordsOptions = Readonly<{
  size?: number
  color?: string
  /** The width at which lines break. */
  wrap?: number
  /** Dark edges, for words over the room. */
  hasEdge?: boolean
}>

/** Words around a middle point. */
export const words = (
  text: string,
  x: number,
  y: number,
  { size = 32, color = INK, wrap, hasEdge }: WordsOptions = {},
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
  return made
}
