import { Container, Graphics } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { circumspect } from "./circumspect"
import { crumbailiff } from "./crumbailiff"
import { gavelkind } from "./gavelkind"
import { insomniarch } from "./insomniarch"
import { hushpuppet } from "./hushpuppet"
import { lumbago } from "./lumbago"
import type { Ground } from "./ground"
import { drawOil } from "./oil"
import { inglecrook } from "./inglecrook"
import { hatboa } from "./hatboa"
import { pewter } from "./pewter"
import { rubric } from "./rubric"
import { skylurk } from "./skylurk"
import { rodomontade } from "./rodomontade"
import { slipsmith } from "./slipsmith"
import { yolkel } from "./yolkel"
import { sockdolager } from "./sockdolager"

/** Those that do something to the floor. */
const grounds: Partial<Record<FoeName, () => Ground>> = {
  circumspect,
  crumbailiff,
  gavelkind,
  inglecrook,
  insomniarch,
  hushpuppet,
  lumbago,
  hatboa,
  pewter,
  rubric,
  skylurk,
  rodomontade,
  slipsmith,
  yolkel,
  sockdolager,
}

type GroundsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

export const createGroundsView = (): GroundsView => {
  const view = new Container()
  const known = new Map(
    Object.entries(grounds).map(([kind, create]) => [kind, create()]),
  )
  for (const ground of known.values()) {
    if (ground.view) view.addChild(ground.view)
  }
  const paint = new Graphics()
  view.addChild(paint)
  return {
    view,
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      const scene = { paint, grid, run, time: run.step, alpha }
      paint.clear()
      for (const ground of known.values()) ground.keep?.(foes)
      for (const foe of foes) {
        if (foe.oilSteps > 0) drawOil(foe, scene)
        known.get(foe.kind)?.draw(foe, scene)
      }
    },
  }
}
