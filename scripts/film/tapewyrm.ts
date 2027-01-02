import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./stage"

/** Jumps over its tape, and over all of it as that comes along. */
const dodge = ({ hero, rooms, at }: Run): Partial<Input> => {
  const [worm] = rooms[at].foes
  if (!worm) return {}
  const away = Math.abs(worm.x - hero.x)
  const comes = worm.mood === "strike" && worm.attack === "reel" && away < 380
  const shoots =
    (worm.mood === "windup" && worm.attack === "" && worm.moodSteps > 64) ||
    (worm.mood === "strike" && worm.attack === "")
  return { jump: comes || shoots }
}

const fight = (isHitting: boolean) => () =>
  inRoom({
    room: "nurseryLine",
    part: 2,
    hero: "bellguard",
    column: 15,
    floor: 15,
    stage(run) {
      alone(run)
      run.rooms[run.at].traps = []
      const worm = put(run, "tapewyrm", { away: 7, health: 99 })
      Object.assign(worm, { stunSteps: 0, isGrounded: true, facing: -1 })
      run.hero.safeSteps = 9999
    },
    press(_, run) {
      const [worm] = run.rooms[run.at].foes
      const isTaut = worm.mood === "windup" && worm.attack === "reel"
      const attack = isHitting && isTaut && worm.moodSteps % 30 === 20
      return { ...dodge(run), attack }
    },
    steps: isHitting ? 400 : 460,
  })

/** One Tapewyrm from its start to how it gets its breath back, and one whose tape snaps. */
export const tapewyrmFilms: Readonly<Record<string, () => Scene>> = {
  "tapewyrm-hauls": fight(false),
  "tapewyrm-snaps": fight(true),
}
