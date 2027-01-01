import { type Body, boxOf, type Direction } from "@/src/sim/body"
import { tellOf } from "@/src/sim/candles/candles"
import type { Loot } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

/** His sack is heavy: he is this fast without any gold, and with a lot of it. */
const FAST = 7.6
const SLOW = 3.6
const LADEN = 120
const ACCELERATION = 0.08
/** From so near he snatches a coin. */
const SNATCHES_WITHIN = 74
const IDLE_STEPS = 110
/** He keeps so far over the hero while there is nothing to snatch. */
const HOVERS_OVER = 190
const HOVERS_ASIDE = 260
const SWINGS_WITHIN = 420
const WINDUP_STEPS = 40
const STRIKE_STEPS = 24
const REST_STEPS = 70
const FURLS_IN = 14
const SWOOP_SPEED = 13
/** The net, before him. */
const NET_REACH = 96
const NET_HALF = 34

const speedOf = ({ purse }: Foe) =>
  FAST - (FAST - SLOW) * Math.min(1, purse / LADEN)

const isFreeCoin = ({ look, isTaken }: Loot) => look === "coin" && !isTaken

const farOf = (foe: Foe, { x, y }: Pick<Body, "x" | "y">) =>
  Math.hypot(x - foe.x, y - (foe.y - foe.height / 2))

/** Takes all the coins that he is near to, and nobody else has by now. */
const snatch = (foe: Foe, run: Run) => {
  const room = run.rooms[run.at]
  const got = room.loot.filter(
    (one) =>
      isFreeCoin(one) && one.age > 12 && farOf(foe, one) < SNATCHES_WITHIN,
  )
  if (got.length === 0) return
  room.loot = room.loot.filter((one) => !got.includes(one))
  foe.purse += got.reduce((sum, { value }) => sum + value, 0)
  tellOf(run, "cousinsCandle", "snatches", got[0])
}

const goAfter = (foe: Foe, run: Run) => {
  const [coin] = run.rooms[run.at].loot
    .filter(isFreeCoin)
    .sort((a, b) => farOf(foe, a) - farOf(foe, b))
  const { hero } = run
  const side = foe.x < hero.x ? -1 : 1
  const to = coin ?? {
    x: hero.x + side * HOVERS_ASIDE,
    y: hero.y - HOVERS_OVER,
  }
  if (coin) foe.facing = coin.x < foe.x ? -1 : 1
  else turnToHero(foe, run)
  const speed = speedOf(foe)
  const [x, y] = [to.x - foe.x, to.y - (foe.y - foe.height / 2)]
  // A coin is taken in flight, so he doesn't slow down for it.
  if (!coin) flyBy(foe, x, y, speed, ACCELERATION)
  else {
    const far = Math.hypot(x, y) || 1
    foe.vx += ((x / far) * speed - foe.vx) * ACCELERATION * 1.6
    foe.vy += ((y / far) * speed - foe.vy) * ACCELERATION * 1.6
  }
}

/**
 * The rival heir, under a nightshirt full of hot air. He snatches the gold that
 * lies about, and with his net a part of what the hero has. The more he has, the
 * slower he gets: fell him, and it is all there again.
 */
export const cousin: FoeKind = {
  name: "Treasurer Grabbeth",
  mark: "G",
  width: 84,
  height: 118,
  health: 46,
  weight: 1.4,
  touch: 6,
  flies: true,
  helps: true,
  byCandle: true,
  gold: 12,
  steals: 0.15,
  isGreedy: true,
  isHarmless: ({ mood }) => mood !== "strike",
  parts(foe) {
    // After the swoop the net is still out for a moment, but does nothing.
    const isOut = foe.mood === "rest" && foe.moodSteps < FURLS_IN
    if (foe.mood !== "strike" && !isOut) return []
    const { top, bottom } = boxOf(foe)
    const middle = (top + bottom) / 2 + 20
    const [from, to] = [foe.x, foe.x + foe.facing * NET_REACH]
    const box = {
      left: Math.min(from, to),
      right: Math.max(from, to),
      top: middle - NET_HALF,
      bottom: middle + NET_HALF,
    }
    return [{ box, hurts: foe.mood === "strike" }]
  },
  act(foe, run) {
    if (foe.attack === "leaves") {
      if (foe.mood !== "idle") setMood(foe, "idle")
      foe.vx *= 0.95
      foe.vy = Math.max(-9, foe.vy - 0.5)
      return
    }
    snatch(foe, run)
    const { distance } = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle":
        goAfter(foe, run)
        if (foe.moodSteps > IDLE_STEPS && distance < SWINGS_WITHIN) {
          turnToHero(foe, run)
          setMood(foe, "windup")
        }
        break
      case "windup": {
        // He comes to the height of his guest, and draws the net back.
        turnToHero(foe, run)
        const { x, y } = wayToHero(foe, run)
        flyBy(foe, x + foe.facing * -HOVERS_ASIDE, y, FAST, 0.12)
        if (foe.moodSteps < WINDUP_STEPS) break
        const way: Direction = foe.facing
        foe.vx = way * SWOOP_SPEED
        foe.vy = Math.max(-3, Math.min(3, y / STRIKE_STEPS))
        setMood(foe, "strike")
        break
      }
      case "strike":
        if (foe.moodSteps >= STRIKE_STEPS || foe.hitWall) setMood(foe, "rest")
        break
      case "rest":
        foe.vx *= 0.92
        foe.vy *= 0.92
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
