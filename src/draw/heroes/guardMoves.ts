import type { Run } from "@/src/sim/state"
import {
  type Change,
  downSwing,
  type Moves,
  snap,
  type Swing,
  upSwing,
} from "./moves"

/*
 * How the bellguard stands in his three blows, and in his charge.
 */

/** With both hands from far behind his back, over the bell and into the ground. */
const heavySwing: Swing = {
  windup: {
    lean: -0.24,
    tall: 1.1,
    bodyX: -10,
    bodyTurn: -0.18,
    helmTurn: -0.2,
    weaponX: -16,
    weaponY: -128,
    weaponTurn: -3.35,
    farHandX: -16,
    farHandY: -128,
    nearHandX: -6,
    nearHandY: -124,
  },
  cuts: [
    {
      lean: 0.32,
      tall: 0.84,
      bodyX: 22,
      bodyY: 8,
      bodyTurn: 0.22,
      helmTurn: 0.14,
      weaponX: 78,
      weaponY: -46,
      weaponTurn: -0.34,
      farHandX: 70,
      farHandY: -48,
      nearHandX: 82,
      nearHandY: -46,
    },
  ],
  ease: snap,
}

const SWINGS = [downSwing, upSwing, heavySwing]

/** With a weapon that he found there is no such row of blows. */
const swingOf = ({ hero, stats }: Run): Swing | null =>
  stats.ownAttack ? (SWINGS[hero.chain - 1] ?? null) : null

/** The bell goes first, and he is behind it with all his weight. */
const charging: Change = {
  lean: 0.5,
  tall: 0.88,
  bodyX: 6,
  bodyTurn: 0.12,
  helmX: 26,
  helmY: 20,
  helmTurn: 0.5,
  weaponX: -52,
  weaponY: -52,
  weaponTurn: -3.5,
  farHandX: -52,
  farHandY: -52,
  nearHandX: 30,
  nearHandY: -78,
  nearLegX: 14,
  nearLegY: -8,
  nearLegTurn: 0.5,
  farLegX: -30,
  farLegY: -6,
  farLegTurn: 1.1,
}

export const guardMoves: Pick<Moves, "swingOf" | "dashing"> = {
  swingOf,
  dashing: charging,
}
