import type { Container, Graphics } from "pixi.js"
import type { Spots } from "@/src/draw/look"
import type { Run } from "@/src/sim/state"

type Moment = Readonly<{
  run: Run
  /** How far it is from the last step to the next. */
  alpha: number
  now: number
  /** Where the feet of the hero are now. */
  x: number
  y: number
  spots: Spots
  /** To draw on, behind the hero and before it. It is wiped for each frame. */
  under: Graphics
  over: Graphics
}>

/** What the trick of an upgrade puts into the room, or on the hero. */
export type TrickView = Readonly<{
  /** Behind foes and heroes, for what is so large that it would hide a fight. */
  far?: Container
  behind?: Container
  before?: Container
  draw: (moment: Moment, level: number) => void
}>
