import {
  BufferImageSource,
  type Container,
  Rectangle,
  Sprite,
  Texture,
} from "pixi.js"
import type { UpgradeName } from "@/src/sim/upgrades"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { PaintedPlate } from "./paintPlate"
import { emblemCell } from "./plates/emblems"

/** Over the picture of one that is closed, which leaves only its shape. */
export const SHADE = "#1c1840"

/** The large pictures of the upgrades, some time after they were asked for. */
export type Atlas = Readonly<{
  set: (painted: PaintedPlate) => void
  isReady: () => boolean
  /** Puts the picture of an upgrade somewhere, if there is one yet. */
  put: (to: Container, name: UpgradeName, x: number, y: number) => Sprite | null
}>

export const createAtlas = (): Atlas => {
  let source: BufferImageSource | null = null
  return {
    set({ pieces }) {
      if (!pieces) return
      source = new BufferImageSource({
        resource: pieces,
        width: STAGE_WIDTH,
        height: STAGE_HEIGHT,
        format: "rgba8unorm",
        alphaMode: "premultiplied-alpha",
        autoGenerateMipmaps: true,
      })
    },
    isReady: () => source !== null,
    put(to, name, x, y) {
      if (!source) return null
      const { x: left, y: top, size } = emblemCell(name)
      const frame = new Rectangle(left, top, size, size)
      const texture = new Texture({ source, frame })
      const picture = new Sprite({ texture, anchor: 0.5, x, y })
      to.addChild(picture)
      return picture
    },
  }
}
