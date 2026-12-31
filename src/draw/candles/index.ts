import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { WindowLight } from "../glass/windowShare"
import type { Corner } from "../hud/clear"
import { createDark } from "./dark"
import { createEchoes } from "./echoes"
import { createJaws } from "./hungryRoom"
import { createWake } from "./lastWord"
import { createNightJaws } from "./shortWick"
import { createTempers } from "./sore"
import { createKeysView, createLocksView } from "./turnkey"

type Layer = Readonly<{
  view: Container
  step?: (run: Run) => void
  draw?: (run: Run, alpha: number) => void
}>

type CandlesView = Readonly<{
  /** Over the room and what stands in it, but behind all that moves or warns. */
  night: Layer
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
export const createCandlesView = (
  corner: () => Corner,
  windowLight: () => WindowLight | null,
): CandlesView => ({
  night: group(createDark(corner, windowLight)),
  back: group(
    createLocksView(),
    createNightJaws(),
    createWake(),
    createTempers(),
  ),
  over: group(createEchoes()),
  front: group(createJaws(), createKeysView()),
})
