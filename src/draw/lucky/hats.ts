import { Container } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import { createPart } from "../glass/part"
import { KEEPSAKES } from "../hunter/keepsakes"

/** One sits on the other so much higher, and each is smaller than the one below. */
export const STACK = 46
export const SMALLER = 0.88
/** How high the highest of them is. */
const HIGHEST = 92
/** So much higher they make who wears so many of them. */
export const heightOf = (count: number, size: number) =>
  (HIGHEST + (count - 1) * STACK) * size

/** Puts one where it is while its wearer stands still. */
export const placeHat = (hat: Container, i: number, size: number) => {
  hat.scale.set(size * SMALLER ** i)
  hat.y = -i * STACK * size
}

/** The hats that the lucky one has on, the first below. */
export const createHats = () => {
  const view = new Container()
  let worn: readonly { hero: HeroName }[] = []
  return {
    view,
    wear(hats: readonly { hero: HeroName }[]) {
      if (worn === hats) return
      worn = hats
      for (const old of view.removeChildren()) old.destroy({ children: true })
      for (const { hero } of hats)
        view.addChild(createPart(KEEPSAKES[hero]).view)
    },
  }
}
