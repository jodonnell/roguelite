import { Particle, ParticleContainer, type Texture } from "pixi.js"
import { isShown } from "./glass/shown"

/**
 * A layer for many small pictures of the same sheet, all drawn at once. In the first
 * frame in which it is seen it draws one that can't be seen. So the graphics card is
 * ready for them long before the first fight, and an empty layer costs nothing.
 */
export const createParticles = (texture: Texture): ParticleContainer => {
  // Otherwise it would be let go of after a minute without any.
  texture.source.autoGarbageCollect = false
  const unseen = new Particle({ texture, alpha: 0 })
  const view = new ParticleContainer({
    texture,
    particles: [unseen],
    dynamicProperties: {
      vertex: true,
      position: true,
      rotation: true,
      uvs: true,
      color: true,
    },
  })
  let isDrawn = false
  // This is called before each frame, also while a page is shown instead.
  view.onRender = () => {
    const { particleChildren: all } = view
    if (!isDrawn) isDrawn = isShown(view)
    else if (all[0] === unseen) all.shift()
  }
  return view
}
