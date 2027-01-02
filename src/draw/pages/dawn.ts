import { Texture } from "pixi.js"
import type { PlateName } from "./plates"

/**
 * The picture that is seen while the game loads, if this is the title that it shows. It
 * stays until the glass of that is painted, so that one goes over into the other.
 */
export const dawnOf = (name: PlateName): Texture | null => {
  const picture = document.querySelector<HTMLImageElement>(
    `.dawn img[data-title="${name}"]`,
  )
  return picture?.complete && picture.naturalWidth > 0
    ? Texture.from(picture)
    : null
}
