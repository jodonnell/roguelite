import type { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Scene } from "../../grounds/ground"

/** What a champion makes of the room around it, behind all foes. */
export type Realm = Readonly<{
  view?: Container
  /** In every frame, with those of its kind that wear a crown, if any. */
  draw: (lords: readonly Foe[], scene: Scene & Readonly<{ run: Run }>) => void
}>
