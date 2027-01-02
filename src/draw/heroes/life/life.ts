import type { PointData } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Glass } from "../../glass/paintPart"
import type { HeroPose } from "../moves"

/*
 * What a hero does beside its poses: what comes late, what gives way, and what its face
 * says. A pose says where a body wants to be. This says how heavy it is on the way there.
 */

/** What a figure knows of its hero in this step. */
export type Seen = Readonly<{
  run: Run
  /** Where it would be by its pose alone. */
  pose: HeroPose
  /** What it is up to, by the name of its pose, and for how long it has stood still. */
  doing: string
  still: number
  time: number
  /** Steps since these happened last. In the step of a turn it is 0. */
  sinceTurn: number
  sinceHurt: number
  sinceWon: number
}>

/** What its eyes show beside its moods. */
export type Face = "glad" | "wide"
export type Lively = Readonly<{
  pose: HeroPose
  /** One of its own faces, or one of its moods, if it isn't the usual one. */
  face: Face | "tired" | "hurt" | null
  /** Where it looks: one long, or null if there is nobody. */
  gaze: PointData | null
}>

/** Each figure has its own, as it remembers what was. */
export type Life = () => (seen: Seen) => Lively

/** What hangs loose at the end of a weapon, from x, y of it. */
export type Hanging = Readonly<{
  glass: Glass
  x: number
  y: number
  /** What is left of the weapon without it. */
  bare: Glass
}>
