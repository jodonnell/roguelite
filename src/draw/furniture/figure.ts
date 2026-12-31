import type { Container } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import type { Light } from "../glass/filter"
import type { Glass } from "../glass/paintPart"

type Told = Extract<GameEvent, { type: "furniture" }>

/** The picture of one piece of furniture. All but `view` and `draw` can be left out. */
export type FurnitureFigure = Readonly<{
  /** Behind the hero and foes. */
  view: Container
  /** Before foes, and still behind the hero. */
  between?: Container
  /** Before them. Keep it small, as it hides what they do. */
  front?: Container
  /** What trembles of it when it is struck, if that isn't all of `view`. */
  trembling?: readonly Container[]
  /** In every step of the game, so that it may go on moving by itself. */
  step?: (run: Run) => void
  /** What the piece has just told. */
  told?: (event: Told, run: Run) => void
  draw: (run: Run, alpha: number) => void
  /** What shines from it now. */
  lights?: () => readonly Light[]
}>

export type FurnitureLook = Readonly<{
  /** All that it is made of, to be painted before the hero comes. */
  glasses: readonly Glass[]
  create: (piece: Piece, run: Run) => FurnitureFigure
}>
