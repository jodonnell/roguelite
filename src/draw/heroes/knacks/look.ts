import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Glass } from "../../glass/paintPart"
import type { Sparks } from "../../sparks/sparks"

/** What is seen of a knack, for one run. */
export type KnackView = Readonly<{
  /** In the room, behind the foes too, if it needs that. */
  far?: Container
  /** In the room, behind the hero and before it. */
  behind: Container
  before: Container
  /** At the health bar, around 0, 0: at most 48 to each side, and 30 up or down. */
  gauge: Container
  /** Called after each step, also while all stands still. */
  step: (run: Run) => void
  /** Called for each frame, somewhere between two steps. */
  draw: (run: Run, alpha: number) => void
}>

/**
 * How the knack of one hero looks. How the hero itself moves in it goes into
 * `moves.knack` of its `HeroGlass`.
 */
export type KnackLook = Readonly<{
  /** All that has to be painted before it is seen. */
  pictures: readonly Glass[]
  /** Its splinters and light are among those of all that happens. */
  create: (sparks: Sparks) => KnackView
}>

/** For a knack that shows nothing. */
export const NOTHING: KnackLook = {
  pictures: [],
  create: () => ({
    behind: new Container(),
    before: new Container(),
    gauge: new Container(),
    step() {},
    draw() {},
  }),
}
