import { airOf } from "@/src/sim/foes/eiderdowagerCourses"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { burst } from "@/src/sim/stepShots"
import { type FurnitureKind, setState, tell } from "./piece"

/** No more of them lie there than these, or nobody would know where to go. */
const MOST = 5
const UP_SPEED = 20
const GRAVITY = 0.5

export const isLying = ({ look, isDown, isFriendly }: Shot) =>
  look === "pillow" && !isFriendly && !!isDown

/** Has what comes down on the floor lie there, unless it was thrown up from it. */
const catchPillows = (run: Run, floor: number) => {
  for (const shot of run.shots) {
    const { look, isFriendly, isDown, isEcho, vy, y } = shot
    if (look !== "pillow" || isFriendly || isDown || isEcho) continue
    if (vy <= 0 || y + vy + shot.gravity < floor) continue
    Object.assign(shot, { isDown: true, gravity: 0, vx: 0, vy: 0, y: floor })
  }
  const lying = run.shots.filter(isLying)
  for (const shot of lying.slice(0, Math.max(0, lying.length - MOST))) {
    burst(run, shot)
  }
}

/** The springs that the eiderdowager has had put into the floor, for her to drop on. */
export const springs: FurnitureKind = {
  step(piece, run) {
    const { foes, grid } = run.rooms[run.at]
    const her = foes.find(({ kind }) => kind === "eiderdowager")
    catchPillows(run, airOf(grid).floor)
    const isDropping = her?.attack === "tuck"
    if (isDropping && (her.mood === "windup" || her.mood === "strike")) {
      if (piece.state !== "aimed") setState(piece, "aimed")
      return
    }
    if (piece.state !== "aimed") return
    // Something else may have stopped her.
    setState(piece, "")
    if (!isDropping) return
    for (const shot of run.shots.filter(isLying)) {
      const flies = { isDown: false, isEcho: true, gravity: GRAVITY }
      Object.assign(shot, flies, { vy: -UP_SPEED, age: 0 })
    }
    tell(run, piece, "throws", { x: her.x, y: her.y })
  },
}
