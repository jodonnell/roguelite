import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Glass } from "../../glass/paintPart"

/** What is seen of a knack, for one run. */
export type KnackView = Readonly<{
  /** Behind all foes, for what lies about and must not hide a warning. */
  under?: Container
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
  create: () => KnackView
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
