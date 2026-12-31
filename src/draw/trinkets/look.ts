import type { Container } from "pixi.js"
import type { Grid } from "@/src/sim/grid"
import type { Lying } from "@/src/sim/trinkets/trinket"
import type { Glass } from "../glass/paintPart"

/** One that lies somewhere, for as long as it is there. Its 0, 0 is where it lies. */
export type LyingView = Readonly<{
  view: Container
  draw: (one: Lying, age: number, grid: Grid) => void
}>

/** How a trinket looks in the hand, in the air and where it comes down. */
export type TrinketLook = Readonly<{
  /** Around 0, 0, and about 60 wide. */
  glass: Glass
  /** Of the light that it leaves behind, and its splinters. */
  colors: readonly string[]
  /** How fast it turns in the air. Without this it points where it flies. */
  spin?: number
  /** How it is turned to fly ahead, if it isn't drawn like that. */
  points?: number
  lies?: Readonly<{ pictures: readonly Glass[]; create: () => LyingView }>
}>

/** From 0 to 1 as it begins, and back to 0 as it goes out. */
export const comeAndGo = (
  age: number,
  steps: number,
  coming: number,
  going: number,
) => Math.max(0, Math.min(1, age / coming, (steps - age) / going))
