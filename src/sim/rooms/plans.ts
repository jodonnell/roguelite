import { type RoomName, rooms } from "@/src/sim/rooms"
import { type Plan, readPicture } from "./template"

const plans = new Map<RoomName, Plan>()

/** What a room is like with all its doors. Each picture is read once, as that takes a while. */
export const planOf = (template: RoomName): Plan => {
  const plan = plans.get(template) ?? readPicture(rooms[template])
  plans.set(template, plan)
  return plan
}
