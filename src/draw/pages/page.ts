import type { Container } from "pixi.js"
import type { Buttons, Device } from "@/src/session/buttons"
import type { Comfort } from "@/src/session/comfort"
import type { Game } from "@/src/session/game"
import type { Volume } from "@/src/session/volume"
import type { PaintedPlate } from "./paintPlate"

/** What the pages know about the player's hands, and what a mouse does. */
export type Hands = Readonly<{
  device: () => Device
  press: (button: keyof Buttons) => void
  choose: Game["choose"]
  /** Which is shown where the game is paused, and changed there. */
  volume: Volume
  /** How much shakes and flashes. No page shows it yet. */
  comfort: Comfort
}>

type Frame = Readonly<{
  seconds: number
  /** How much of the page is seen, from 0 to 1, as it comes and goes. */
  shown: number
}>

/** What is shown besides a run. */
export type Page = Readonly<{
  view: Container
  /** Its glass, some time after it was made. */
  setPlate: (painted: PaintedPlate) => void
  /** Called as the game turns to it. */
  enter: (game: Game) => void
  /** Called for each frame while it is seen. As it goes, the game is elsewhere. */
  draw: (game: Game, frame: Frame) => void
}>
