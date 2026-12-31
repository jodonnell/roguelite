import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"

type Key = keyof Input

/**
 * Something that a hero does as nobody else does, for the page on which it is
 * picked, and for the windows in the room that it begins in.
 */
export type Scene = Readonly<{
  /** The keys that it takes, as they stand under its window. */
  keys: readonly (Key | "+")[]
  /** What stands on the floor: 9 cells, with the marks of any room. */
  row: string
  /** Its foes do what they always do. Else they only stand there. */
  isFight?: boolean
  /** What is pressed in it, over and over: for so many steps, these are held. */
  beats: readonly (readonly [number, ...Key[]])[]
  /** What tells that it was done: "knack" events of these, or other kinds of events. */
  deeds: readonly string[]
}>

/** Whether a hero has just done what the scene is about. */
export const isDone = ({ deeds }: Scene, { events }: Run): boolean =>
  events.some((event) =>
    deeds.includes(event.type === "knack" ? event.what : event.type),
  )

/** In this order they are shown: how it strikes, how it dashes, and its knack. */
export type Scenes = Readonly<Record<"attack" | "dash" | "knack", Scene>>
export const PARTS = ["attack", "dash", "knack"] as const
