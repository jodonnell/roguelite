import { sinOf } from "@/src/sim/angles"
import { isHunter } from "@/src/sim/hunter/hunter"
import { kindOf } from "@/src/sim/stepFoes"
import { stagger } from "@/src/sim/furniture/fight"
import type { Run } from "@/src/sim/state"

/*
 * The sleeper, once he has his slippers, his spectacles and his tea. He comes along with
 * a candle, and is still very tired. That is catching.
 */

export type Friend = {
  x: number
  y: number
  wasX: number
  wasY: number
  room: number
  state: "" | "inhales" | "yawns"
  steps: number
}

/** He yawns after so long, if there is anybody to yawn at. */
const RESTS_STEPS = 11 * 60
/** One sees and hears it come. */
export const INHALES_STEPS = 50
export const YAWNS_STEPS = 70
export const YAWN_REACH = 430
const DAZED_STEPS = 130
const BEHIND = 104
const OVER = 96
const SLOW = 0.055

export const createFriend = (): Friend => ({
  x: 0,
  y: 0,
  wasX: 0,
  wasY: 0,
  room: -1,
  state: "",
  steps: 0,
})

const placeOf = ({ hero, step }: Run) => ({
  x: hero.x - hero.facing * BEHIND,
  y: hero.y - OVER + sinOf(step / 38) * 9,
})

/** Those whom it can catch: a boss has had its coffee. */
const inReach = (run: Run, { x, y }: Friend) =>
  run.rooms[run.at].foes.filter(
    (foe) =>
      !kindOf(foe.kind).isBoss &&
      !isHunter(foe) &&
      foe.reign === null &&
      Math.hypot(foe.x - x, foe.y - foe.height / 2 - y) < YAWN_REACH,
  )

const turnTo = (friend: Friend, state: Friend["state"]) => {
  friend.state = state
  friend.steps = 0
}

export const stepFriend = (run: Run) => {
  const { friend } = run.hidden
  if (!friend) return
  const { x, y } = placeOf(run)
  const isNew = friend.room !== run.at
  if (isNew) Object.assign(friend, { x, y, room: run.at })
  friend.wasX = friend.x
  friend.wasY = friend.y
  friend.x += (x - friend.x) * SLOW
  friend.y += (y - friend.y) * SLOW
  friend.steps += 1
  if (run.ending) return
  const at = { x: friend.x, y: friend.y }
  if (friend.state === "" && friend.steps >= RESTS_STEPS) {
    if (inReach(run, friend).length === 0) return
    turnTo(friend, "inhales")
    run.events.push({ type: "friend", what: "inhales", ...at })
  } else if (friend.state === "inhales" && friend.steps >= INHALES_STEPS) {
    turnTo(friend, "yawns")
    for (const foe of inReach(run, friend)) stagger(foe, 0, DAZED_STEPS)
    run.events.push({ type: "friend", what: "yawns", ...at })
  } else if (friend.state === "yawns" && friend.steps >= YAWNS_STEPS) {
    turnTo(friend, "")
  }
}
