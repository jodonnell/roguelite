import { type Input, NO_INPUT } from "@/src/sim/input"
import { canOpenDoor, lordDoorIn } from "@/src/sim/lordDoors"
import type { Run } from "@/src/sim/state"

/** Presses the key at the great door, if that is the exit that is wanted. */
export const pressAt = (run: Run, wanted: number | null): Input | null => {
  const door = lordDoorIn(run)
  const exit = run.castle.rooms[run.at].exits.find((one) => one.door === wanted)
  if (!door || !canOpenDoor(run) || exit?.to !== door.to) return null
  return { ...NO_INPUT, up: run.step % 12 < 3 }
}
