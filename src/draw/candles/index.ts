import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import { createDark } from "./dark"
import { createEchoes } from "./echoes"
import { createJaws } from "./hungryRoom"
import { createWake } from "./lastWord"
import { createTempers } from "./sore"

type Layer = Readonly<{
  view: Container
  step?: (run: Run) => void
  draw?: (run: Run, alpha: number) => void
}>

type CandlesView = Readonly<{
  /** Behind the foes, over them but behind the hero, and before them all. */
  back: Layer
  over: Layer
  front: Layer
}>

const group = (...layers: readonly Layer[]): Layer => ({
  view: new Container({ children: layers.map(({ view }) => view) }),
  step(run) {
    for (const { step } of layers) step?.(run)
  },
  draw(run, alpha) {
    for (const { draw } of layers) draw?.(run, alpha)
  },
})

/** All that the candles at the gate do to a room, as far as it is to be seen. */
export const createCandlesView = (corner: () => Corner): CandlesView => ({
  back: group(createWake(), createTempers()),
  over: group(createDark(corner), createEchoes()),
  front: group(createJaws()),
})
