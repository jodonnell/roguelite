import type { Direction } from "./body"

/** What happened in a step, for whoever shows it. The rules never read these. */
export type GameEvent = Readonly<
  { x: number; y: number } & (
    | { type: "jump" | "airJump" | "land" | "room" }
    | { type: "heroHurt"; damage: number }
    | { type: "dash"; direction: Direction }
  )
>
