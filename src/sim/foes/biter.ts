import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const HOVER_SPEED = 3.6
const HOVER_ACCELERATION = 0.14
/** Where it likes to be: this far beside the hero, and above. */
const HOVER_ASIDE = 270
const HOVER_ABOVE = 150
const NOTICES = 800
const LUNGES_FROM = 440
const IDLE_STEPS = 45
const WINDUP_STEPS = 34
/** From here on in the wind-up it aims no more: there is time to step aside. */
const AIMED_STEPS = 24
const LUNGE_SPEED = 17
const LUNGE_STEPS = 28
const REST_STEPS = 44

const flyTo = (foe: Foe, x: number, y: number) => {
  const distance = Math.hypot(x, y) || 1
  const speed = Math.min(HOVER_SPEED, distance / 20)
  foe.vx += ((x / distance) * speed - foe.vx) * HOVER_ACCELERATION
  foe.vy += ((y / distance) * speed - foe.vy) * HOVER_ACCELERATION
}

/** A book that flaps about, then snaps at whoever comes near. */
export const biter: FoeKind = {
  name: "Biter",
  mark: "b",
  width: 72,
  height: 52,
  health: 18,
  weight: 0.7,
  touch: 12,
  flies: true,
  gold: 7,
  act(foe, run) {
    const way = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        const bob = Math.sin(foe.moodSteps / 14) * 40
        if (way.distance > NOTICES) {
          flyTo(foe, 0, bob)
          break
        }
        turnToHero(foe, run)
        const aside = way.x > 0 ? -HOVER_ASIDE : HOVER_ASIDE
        flyTo(foe, way.x + aside, way.y - HOVER_ABOVE + bob)
        if (foe.moodSteps > IDLE_STEPS && way.distance < LUNGES_FROM) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        if (foe.moodSteps <= AIMED_STEPS) {
          turnToHero(foe, run)
          foe.aimX = way.x / way.distance
          foe.aimY = way.y / way.distance
        }
        foe.vx = -foe.aimX * 1.6
        foe.vy = -foe.aimY * 1.6
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = foe.aimX * LUNGE_SPEED
        foe.vy = foe.aimY * LUNGE_SPEED
        if (foe.moodSteps >= LUNGE_STEPS || (foe.hitWall && foe.moodSteps > 1))
          setMood(foe, "rest")
        break
      case "rest":
        foe.vx *= 0.9
        foe.vy = foe.vy * 0.9 - 0.12
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
