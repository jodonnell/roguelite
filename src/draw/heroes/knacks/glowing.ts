import { Container } from "pixi.js"
import { createHalo } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"

/** A piece of glass with a glow of this color behind it. */
export const createGlowing = (glass: Glass, color: string, much = 1) => {
  const halo = createHalo(glass)
  halo.tint = color
  halo.alpha = much
  return {
    view: new Container({ children: [halo, createPart(glass).view] }),
    halo,
  }
}
