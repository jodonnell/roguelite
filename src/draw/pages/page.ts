import type { Container } from "pixi.js"
import type { Buttons, Device } from "@/src/session/buttons"
import type { Comfort } from "@/src/session/comfort"
import type { Bindings } from "@/src/session/bindings"
import type { DebugDesk } from "@/src/session/debug"
import type { FullScreen } from "@/src/session/fullScreen"
import type { Menu } from "@/src/session/menu"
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
  /** The options, which lie over the title and the pause. */
  menu: Menu
  debug: DebugDesk
  comfort: Comfort
  bindings: Bindings
  /** What is written on a key. */
  nameOf: (code: string) => string
  fullScreen: FullScreen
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
  /** Whether it is far from being seen: then the graphics card needn't hold it. */
  rest: (isResting: boolean) => void
  /** Called as the game turns to it. */
  enter: (game: Game) => void
  /** Called for each frame while it is seen. As it goes, the game is elsewhere. */
  draw: (game: Game, frame: Frame) => void
}>
