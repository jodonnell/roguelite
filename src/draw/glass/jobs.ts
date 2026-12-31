import type { MoodName } from "@/src/draw/moods"
import type { LayerName } from "./layers"
import {
  type FarPart,
  paintFar,
  paintFrame,
  paintSmall,
  paintTile,
  type RoomFrame,
  type SmallRoom,
} from "./paint"
import type { RoomPlan } from "./room"
import type { Maps } from "./shade"

/** What can be painted away from the game. `key` tells one room from another. */
type Jobs = {
  /** What is to be known of a room, to light it. */
  frame: { key: string; plan: RoomPlan }
  /** One piece of one of its layers. */
  tile: { key: string; plan: RoomPlan; layer: LayerName; tile: number }
  /** All of it, small. */
  small: { key: string; plan: RoomPlan }
  /** The world outside of the windows. */
  far: { mood: MoodName; part: FarPart }
}
type Results = {
  frame: RoomFrame
  /** Null if there is nothing in this piece. */
  tile: Maps | null
  small: SmallRoom
  far: Uint8Array<ArrayBuffer>
}
type JobKind = keyof Jobs
export type Job<Kind extends JobKind = JobKind> = {
  [One in Kind]: Readonly<{ kind: One } & Jobs[One]>
}[Kind]
export type Result<Kind extends JobKind = JobKind> = Results[Kind]

/** The same for jobs that paint the same. */
export const nameOf = (job: Job): string => {
  if (job.kind === "far") return `far ${job.mood} ${job.part}`
  if (job.kind === "tile") {
    return `tile ${job.layer} ${job.tile} ${job.key}`
  }
  return `${job.kind} ${job.key}`
}

/** Does a job. It takes some tenths of a second, so workers do it. */
export const doJob = (job: Job): Result => {
  switch (job.kind) {
    case "frame":
      return paintFrame(job.plan)
    case "tile":
      return paintTile(job.plan, job.layer, job.tile)
    case "small":
      return paintSmall(job.plan)
    case "far":
      return paintFar(job.mood, job.part)
  }
}
