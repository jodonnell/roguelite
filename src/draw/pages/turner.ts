import { Container, Rectangle } from "pixi.js"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Hands } from "./page"

/** Goes on when a page is clicked anywhere, where there is nothing to choose. */
export const createTurner = (hands: Hands, onTap = () => {}): Container => {
  const turner = new Container({ eventMode: "static", cursor: "pointer" })
  turner.hitArea = new Rectangle(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
  turner.on("pointertap", () => {
    onTap()
    hands.press("confirm")
  })
  return turner
}
