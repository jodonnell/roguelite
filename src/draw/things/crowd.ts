import { Container } from "pixi.js"
import { createPart, preloadGlass } from "../glass/part"
import type { Glass } from "../glass/paintPart"

type Pose = Readonly<{
  x: number
  y: number
  angle?: number
  /** How much wider and higher it is than it was painted. */
  wide?: number
  high?: number
  /** How much of it is seen: 1 is all of it. */
  alpha?: number
  tint?: number
}>

type Crowd = Readonly<{
  view: Container
  /** Shows one more of these in this frame. */
  put: (glass: Glass, pose: Pose) => void
  /** Hides all that this frame didn't put anywhere. */
  finish: () => void
}>

/**
 * Many pictures of a few kinds, which come and go. They are kept for the next
 * one that needs them. Later kinds lie on top of earlier ones.
 */
export const createCrowd = (kinds: readonly Glass[]): Crowd => {
  preloadGlass(kinds)
  const groups = new Map(
    kinds.map((glass) => [glass, { view: new Container(), count: 0 }]),
  )
  const view = new Container({
    children: [...groups.values()].map((group) => group.view),
  })
  return {
    view,
    put(
      glass,
      { x, y, angle = 0, wide = 1, high = 1, alpha = 1, tint = 0xffffff },
    ) {
      const group = groups.get(glass)
      if (!group) throw new Error("This glass isn't one of the crowd's kinds")
      const { children } = group.view
      if (group.count === children.length) {
        group.view.addChild(createPart(glass).view)
      }
      const picture = children[group.count]
      group.count += 1
      picture.visible = true
      picture.position.set(x, y)
      picture.scale.set(wide, high)
      picture.rotation = angle
      picture.alpha = alpha
      picture.tint = tint
    },
    finish() {
      for (const group of groups.values()) {
        for (const spare of group.view.children.slice(group.count)) {
          spare.visible = false
        }
        group.count = 0
      }
    },
  }
}
