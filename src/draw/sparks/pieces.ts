import { Particle, ParticleContainer } from "pixi.js"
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
  // One that can't be seen is always there. So the card is ready for them long
  // before the first fight.
  const unseen = new Particle({ texture: first.texture, alpha: 0 })
  const view = new ParticleContainer({
    texture: first.texture,
    particles: [unseen],
    dynamicProperties: {
      vertex: true,
      position: true,
      rotation: true,
      uvs: true,
      color: true,
    },
  })
  return {
    view,
    add({ texture, anchorX, anchorY }, tint) {
      const particle = new Particle({ texture, anchorX, anchorY, tint })
      view.particleChildren.push(particle)
      return particle
    },
    drop(isGone) {
      const { particleChildren: all } = view
      let kept = 1
      for (let i = 1; i < all.length; i += 1) {
        const particle = all[i] as Particle
        if (!isGone(particle)) all[kept++] = particle
      }
      all.length = kept
    },
  }
}
