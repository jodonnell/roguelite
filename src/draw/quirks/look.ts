import type { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Spots } from "../look"
import type { Rings } from "../glass/rings"
import type { Shards } from "../glass/shards"
import type { Sayings } from "./sayings"

/** What all quirks have to show something with. */
export type Tools = Pick<Shards, "burst"> &
  Pick<Rings, "ring" | "glow"> &
  Sayings

/** What is seen of a quirk in one run. */
export type QuirkView = Readonly<{
  /** Lies behind foes and the hero, or before them. */
  behind?: Container
  before?: Container
  /** Shows what happened in a step. `time` stands still while the game does. */
  step?: (run: Run, time: number) => void
  draw?: (run: Run, alpha: number, spots: Spots, time: number) => void
}>

export type QuirkLook = (tools: Tools) => QuirkView
