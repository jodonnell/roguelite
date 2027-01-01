import { Particle, type ParticleContainer } from "pixi.js"
import { createParticles } from "../particles"
import type { Piece } from "./sheet"

type Pieces = Readonly<{
  view: ParticleContainer
  /** A piece that is seen from now on, on top of all that are there. */
  add: (piece: Piece, tint: string) => Particle
  /** Takes away all that this is true for. */
  drop: (isGone: (particle: Particle) => boolean) => void
}>

/** Many pieces of the same sheet, all drawn at once. */
export const createPieces = (first: Piece): Pieces => {
  const view = createParticles(first.texture)
  return {
    view,
    add({ texture, anchorX, anchorY }, tint) {
      const particle = new Particle({ texture, anchorX, anchorY, tint })
      view.particleChildren.push(particle)
      return particle
    },
    drop(isGone) {
      const { particleChildren: all } = view
      let kept = 0
      for (let i = 0; i < all.length; i += 1) {
        const particle = all[i] as Particle
        if (!isGone(particle)) all[kept++] = particle
      }
      all.length = kept
    },
  }
}
