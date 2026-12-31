import { boxOf } from "@/src/sim/body"
import { type Foe, setMood, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type Champion, type Reign, TRICK, noticesFrom } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"
import { crosses, TAPE_HALF } from "./tapes"

const NOTICES = 17 * CELL
/** It hangs so high over the hero before it takes measure. */
const ABOVE = 3.2 * CELL
const CLIMB_SPEED = 9
/** It doesn't wait for that for longer than this. */
const LONGEST_CLIMB = 80
const IDLE_STEPS = 48
const WINDUP_STEPS = 42
const AGAIN_STEPS = 42
/** In the last of them it doesn't turn any more: where it goes is settled. */
const SETTLED_STEPS = 15
const SPEED = 24
const LONGEST = 20 * CELL
/** So many tapes it hangs up. Then it pulls at all of them. */
const TAPES = 3
const PULL_STEPS = 62
const SNAP_STEPS = 9
const SNAP_DAMAGE = 17
const FALL_SPEED = 20
const LIES_STEPS = 95
/** With all of its tapes cut it lies there for this much longer. */
const UNDONE_STEPS = 80

const middleOf = ({ x, y, height }: Foe) => ({ x, y: y - height / 2 })

/** Whether it has room with its middle there. Its corners are round. */
const fits = (grid: Grid, { width, height }: Foe, x: number, y: number) => {
  const half = { x: width / 2 - 4, y: height / 2 - 4 }
  return [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ].every(([a, b]) => !isStoneAt(grid, x + a * half.x, y + b * half.y))
}

/** Aims through the hero, to the next wall. */
const aim = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { hero } = run
  const { x, y } = middleOf(foe)
  const [right, down] = [hero.x - x, hero.y - hero.height / 2 - y]
  const far = Math.hypot(right, down) || 1
  const [a, b] = [right / far, down / far]
  let gone = 0
  while (gone < LONGEST) {
    const next = gone + 12
    if (!fits(grid, foe, x + a * next, y + b * next)) break
    gone = next
  }
  foe.aimX = x + a * gone
  foe.aimY = y + b * gone
}

const begin = (foe: Foe) => {
  foe.vx = 0
  foe.vy = 0
  foe.attack = TRICK
  setMood(foe, "windup")
}

/** Up its wall, or down it, to look at the hero from above. */
const climb = (foe: Foe, run: Run): number => {
  const up = wayToHero(foe, run).y - ABOVE
  foe.vx = 0
  foe.vy = Math.max(-CLIMB_SPEED, Math.min(CLIMB_SPEED, up / 6))
  return Math.abs(up)
}

const hang = (foe: Foe, reign: Reign, run: Run) => {
  const { distance } = wayToHero(foe, run)
  turnToHero(foe, run)
  foe.attack = ""
  reign.beat = 0
  const isNear = distance < noticesFrom(foe, NOTICES)
  const left = isNear ? climb(foe, run) : 0
  foe.vy += Math.sin(foe.moodSteps / 11) * 0.6
  if (!isNear || foe.moodSteps < IDLE_STEPS) return
  if (left > CELL && foe.moodSteps < LONGEST_CLIMB) return
  reign.tapes = []
  reign.cuts = 0
  begin(foe)
}

/** It goes along the line that it has aimed. Tells whether it is there. */
const dash = (foe: Foe, reign: Reign): boolean => {
  const { x, y } = middleOf(foe)
  const [right, down] = [foe.aimX - x, foe.aimY - y]
  const left = Math.hypot(right, down)
  if (foe.moodSteps === 1) {
    const from = { x, y }
    reign.tapes.push({ from, to: { x: foe.aimX, y: foe.aimY } })
  }
  // It may have been held up by the corner of something.
  if (left < 2 || foe.moodSteps > LONGEST / SPEED + 4) return true
  const speed = Math.min(SPEED, left)
  foe.vx = (right / left) * speed
  foe.vy = (down / left) * speed
  return false
}

const snap = (foe: Foe, reign: Reign, run: Run) => {
  if (foe.moodSteps === 1) {
    const { x, y } = middleOf(foe)
    run.events.push({ type: "feat", kind: foe.kind, what: "snaps", x, y })
  }
  const body = boxOf(run.hero)
  const hits = reign.tapes.find((tape) => crosses(tape, body, TAPE_HALF))
  if (hits) hurtHero(run, SNAP_DAMAGE, foe.x, { foe })
  if (foe.moodSteps < SNAP_STEPS) return
  reign.tapes = []
  setMood(foe, "rest")
}

const isUndone = ({ tapes, cuts }: Reign) => tapes.length === 0 && cuts > 0

/**
 * It measures the room, right through whoever stands in it, and its tapes stay where
 * it went. After three of them it pulls, and all of them snap: be where none is. You
 * have drawn them yourself, by where you stood. Or cut them. Each whips back at it.
 */
export const tapewyrm: Champion = {
  name: "Lord Fathom",
  greeting: "Do stand still. I'm measuring.",
  size: 1.55,
  crown: 12,
  health: 10,
  chances: 6,
  gold: 60,
  traits: {
    flies: true,
    parts: () => [],
    isHarmless: ({ mood }) => mood === "rest" || mood === "idle",
    softness: softWhenDazed,
    onHit() {},
  },
  trick: {
    windupSteps: WINDUP_STEPS,
    acts(foe, run) {
      const { reign } = foe
      if (!reign) return
      switch (foe.mood) {
        case "idle":
          hang(foe, reign, run)
          break
        case "windup": {
          foe.vx = 0
          foe.vy = 0
          if (reign.beat >= TAPES) {
            if (isUndone(reign)) setMood(foe, "rest")
            else if (foe.moodSteps >= PULL_STEPS) setMood(foe, "strike")
            break
          }
          const steps = reign.beat === 0 ? WINDUP_STEPS : AGAIN_STEPS
          if (foe.moodSteps < steps - SETTLED_STEPS) {
            turnToHero(foe, run)
            // The second one goes straight across, from wherever it is.
            if (reign.beat !== 1) climb(foe, run)
            aim(foe, run)
          }
          if (foe.moodSteps >= steps) setMood(foe, "strike")
          break
        }
        case "strike":
          if (reign.beat >= TAPES) {
            snap(foe, reign, run)
            break
          }
          if (!dash(foe, reign)) break
          reign.beat += 1
          begin(foe)
          break
        case "rest":
          foe.vx = 0
          foe.vy = Math.min(FALL_SPEED, foe.vy + 1.2)
          if (!foe.isGrounded && foe.moodSteps < 90) break
          dazeLord(run, foe, LIES_STEPS + (isUndone(reign) ? UNDONE_STEPS : 0))
          reign.cuts = 0
          break
      }
    },
  },
}
