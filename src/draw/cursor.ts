import type { Application } from "pixi.js"
import arrow from "@/assets/cursor.svg"

/** An arrow of glass for the mouse. In a run it is only there for whoever strikes with it. */
export const createCursor = ({ canvas, renderer }: Application) => {
  const { cursorStyles } = renderer.events
  const look = `url("${arrow}") 3 3, auto`
  cursorStyles.default = look
  cursorStyles.pointer = look
  let isShown: boolean | null = null
  return (isWanted: boolean) => {
    if (isShown === isWanted) return
    isShown = isWanted
    const style = isWanted ? look : "none"
    cursorStyles.default = style
    cursorStyles.pointer = style
    canvas.style.cursor = style
  }
}
