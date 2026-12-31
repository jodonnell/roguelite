import type { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import type { Spots } from "../look"
import type { Sparks } from "../sparks/sparks"
import type { Sayings } from "./sayings"

/** What all quirks have to show something with. */
export type Tools = Pick<Sparks, "burst" | "ring" | "glow"> & Sayings

/** What is seen of a quirk in one run. */
export type QuirkView = Readonly<{
  /** Lies behind foes and the hero, or before them. */
  behind?: Container
  before?: Container
  /** Shows what happened in a step. `time` stands still while the game does. */
  step?: (run: Run, time: number) => void
  /** `seen` is the corner of the part of the room that is seen. */
  draw?: (
    run: Run,
    alpha: number,
    spots: Spots,
    time: number,
    seen: Corner,
  ) => void
}>

export type QuirkLook = (tools: Tools) => QuirkView
