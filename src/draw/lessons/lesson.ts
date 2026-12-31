import type { FurnitureName } from "@/src/sim/furniture"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import type { WeaponName } from "@/src/sim/weapons"
import type { Run } from "@/src/sim/state"

type Key = keyof Input
/** For so many steps, these are held. */
type Beat = readonly [number, ...Key[]]

/**
 * A window in which somebody shows how a thing is done, again and again, with the
 * keys for it. It turns to gold as soon as the hero has done the same.
 */
export type Lesson = Readonly<{
  room: RoomName
  /** The middle of its sill, in cells. */
  x: number
  y: number
  /** What is pressed one after the other, or with a plus together. */
  keys: readonly (Key | "+")[]
  /**
   * The room in it, 8 cells high, with the marks of any room. Of its columns, the
   * first 6 are seen. Without an `@`, one stands on the furniture.
   */
  picture: string
  /** How large it is there, for one that needs more than that to be seen. */
  size?: number
  furniture?: Readonly<Record<number, FurnitureName>>
  /** Stands in this column, to be taken. */
  stand?: Readonly<{ weapon: WeaponName; column: number }>
  /** What is pressed in it, over and over. */
  beats: readonly Beat[]
  /**
   * It is in every castle, and comes only once this is so. Without it, a lesson is for
   * the first castle, and there from the start.
   */
  comes?: (run: Run) => boolean
  /** Whether it was done in this step. */
  isDone: (run: Run) => boolean
}>
