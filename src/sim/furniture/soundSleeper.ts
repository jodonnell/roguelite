import { createFriend } from "@/src/sim/hidden/friend"
import { isAwake } from "@/src/sim/hidden/lore"
import { goBack } from "@/src/sim/hidden/goIn"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How much of its sleep each noise costs. All of it is 1. */
const NOISE = { landing: 0.34, blow: 0.3 }
/** Who comes down this fast is heard in full. */
const FULL_SPEED = 17
/** A step off a fold of the quilt is not heard. */
const SOFT_SPEED = 6
const CALMS_BY = 1 / 420
/** From here on, he stops snoring and listens. */
export const LISTENS = 0.55
/** One snore, and how long it takes. */
const SNORE_STEPS = 216
/** How near one has to come for the drops that he takes for his nerves. */
const WITHIN = 1.3 * CELL

/** What the hero has done just now, as loud as it was. */
const noiseOf = (piece: Piece, { hero }: Run) => {
  const fell = hero.isGrounded ? piece.vy : 0
  piece.vy = hero.isGrounded ? 0 : Math.max(0, hero.vy)
  const isBusy = hero.move !== "free"
  const isNew = isBusy && piece.vx === 0
  piece.vx = Number(isBusy)
  const landing = fell > SOFT_SPEED ? Math.min(1, fell / FULL_SPEED) : 0
  return landing * NOISE.landing + Number(isNew) * NOISE.blow
}

/** He comes along at once. That he is still asleep, in a way, can't be helped. */
const getUp = (piece: Piece, run: Run) => {
  setState(piece, "up")
  piece.turn = 0
  if (run.hidden.friend) return
  run.hidden.friend = createFriend()
  tell(run, piece, "wakes")
}

/**
 * Somebody who has slept here for longer than the castle stands. `turn` is how near he
 * is to waking up, from 0 to 1. Then he turns over, and one is gone. In its place, `vy`
 * is how fast the hero fell, and `vx` whether it was doing something.
 */
export const soundSleeper: FurnitureKind = {
  step(piece, run) {
    const { going, lore } = run.hidden
    if (lore && isAwake(lore)) {
      if (piece.state !== "up") getUp(piece, run)
      return
    }
    if (piece.state === "turns" || going) return
    const was = piece.turn
    piece.turn = Math.max(0, was - CALMS_BY) + noiseOf(piece, run)
    if (piece.turn >= 1) {
      piece.turn = 1
      setState(piece, "turns")
      tell(run, piece, "turns")
      goBack(run)
    } else if (was < LISTENS && piece.turn >= LISTENS) {
      tell(run, piece, "listens")
    } else if (piece.turn < LISTENS && piece.steps % SNORE_STEPS === 0) {
      tell(run, piece, "snores")
    }
  },
}

/** One thing after the other is put down. */
const PUTS_EVERY = 45

/** Puts down what the family has found for him, one by one. */
const bring = (piece: Piece, run: Run) => {
  const { lore } = run.hidden
  const next = lore?.gifts.find((one) => !lore.brought.includes(one))
  if (!lore || !next) return
  piece.length += 1
  if (piece.length % PUTS_EVERY > 0) return
  lore.brought.push(next)
  tell(run, piece, "puts", { x: piece.x, y: piece.y - 1.6 * CELL })
}

/**
 * What stands beside his bed. The drops on it do anybody good, once. Over it hang the
 * shapes of three things that he misses, and it takes them from who has found them.
 */
export const nightstand: FurnitureKind = {
  step(piece, run) {
    const { hero, stats } = run
    if (Math.abs(hero.x - piece.x) >= WITHIN || !hero.isGrounded) return
    bring(piece, run)
    if (piece.state !== "" || hero.health >= stats.health) return
    hero.health = stats.health
    setState(piece, "empty")
    tell(run, piece, "drops", { x: piece.x, y: piece.y - 1.6 * CELL })
  },
}
