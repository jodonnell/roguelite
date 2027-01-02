import { Container } from "pixi.js"
import { bricks } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box } from "../glass/shapes"
import { isOpenAir } from "../glass/homes"
import type { Run } from "@/src/sim/state"
import type { FurnitureLook } from "../furniture/figure"

/** To each side, and how high it is over what it stands on. */
const WIDE = 98
const TALL = 304
const COPING = 22

/** Darker than what hangs on it, and than the sky: one is to see that, and not this. */
const chimney: Glass = [
  {
    points: box(-WIDE, -TALL + COPING, 2 * WIDE, TALL - COPING),
    colors: ["#34407c", "#3a4886", "#2e3870", "#404c8a"],
    isSharp: true,
    light: 0.6,
    outer: 4.5,
    inner: 1.8,
    cut: bricks(64, 31, 5),
    painted: { deep: "#141a48", high: "#8a98e0", round: 16 },
  },
  {
    points: box(-WIDE - 12, -TALL, 2 * WIDE + 24, COPING),
    colors: ["#6a78b8", "#7482c2"],
    isSharp: true,
    light: 0.66,
    outer: 4.5,
    inner: 1.8,
    cut: bricks(74, 60, 3),
    painted: { deep: "#242c68", high: "#b8c4ff", round: 7 },
  },
]

/** Hangs it on a chimney where there are no walls, as it would hang in the sky. */
export const onChimney = (look: FurnitureLook, wide = 1): FurnitureLook => ({
  glasses: [...look.glasses, chimney],
  create(piece, run: Run) {
    const figure = look.create(piece, run)
    if (!isOpenAir(run.part)) return figure
    const stack = createPart(chimney).view
    stack.position.set(piece.x, piece.y)
    stack.scale.x = wide
    return {
      ...figure,
      view: new Container({ children: [stack, figure.view] }),
      // It stands still while what hangs on it trembles.
      trembling: figure.trembling ?? [figure.view],
    }
  },
})
