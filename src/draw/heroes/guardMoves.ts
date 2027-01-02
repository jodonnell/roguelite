import type { Run } from "@/src/sim/state"
import {
  type Change,
  type Clock,
  downSwing,
  holdBoth,
  MOVES,
  type Moves,
  type Swing,
  UPRIGHT,
  uppercut,
  upSwing,
} from "./moves"

/*
 * How the bellguard stands in his three blows, in his charge, and when he has won a room.
 * In all of it the bell is a thing of its own, that is heavier than he is.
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
    weaponTurn: -3.05,
    farHandX: -16,
    farHandY: -128,
    nearHandX: -6,
    nearHandY: -124,
  },
  cuts: [
    {
      lean: 0.2,
      tall: 0.88,
      bodyX: 20,
      bodyY: 8,
      bodyTurn: 0.12,
      helmTurn: 0.08,
      weaponX: 78,
      weaponY: -46,
      weaponTurn: -0.34,
      farHandX: 70,
      farHandY: -48,
      nearHandX: 82,
      nearHandY: -46,
    },
  ],
  // It has farther to go than the others, and is as soon in front.
  ease: (part) => 1 - (1 - part) ** 6,
}

/** The same from as low as he gets, so that he nearly leaves the ground with it. */
const heavyHigh: Swing = {
  windup: {
    lean: 0.1,
    tall: 0.78,
    bodyX: -8,
    bodyY: 16,
    bodyTurn: -0.2,
    helmTurn: 0.12,
    ...holdBoth(-40, -52, -4.2),
  },
  cuts: [
    {
      y: -14,
      lean: -0.1,
      tall: 1.16,
      bodyX: 8,
      helmY: -16,
      helmTurn: -0.36,
      ...holdBoth(14, -134, UPRIGHT),
      nearLegX: 24,
      nearLegY: 4,
      nearLegTurn: 0.3,
      farLegX: -20,
      farLegY: 4,
      farLegTurn: 0.4,
    },
  ],
  ease: uppercut,
}

const SWINGS = [downSwing, upSwing, heavySwing]
const HEAVY = SWINGS.length

const swingOf = ({ hero, stats }: Run): Swing | null => {
  if (!stats.ownAttack) return null
  if (hero.isHigh) return hero.chain === HEAVY ? heavyHigh : null
  return SWINGS[hero.chain - 1] ?? null
}

/** The bell goes first, and he is behind it with all his weight. */
const charging: Change = {
  lean: 0.28,
  tall: 0.88,
  bodyX: 6,
  bodyTurn: 0.1,
  helmX: 24,
  helmY: 18,
  helmTurn: 0.36,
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

/** The sword is behind him, in his other hand. */
const swordAside: Change = {
  weaponX: -46,
  weaponY: -52,
  weaponTurn: -3.3,
  farHandX: -46,
  farHandY: -52,
}
const DROPS_AT = 38
const PUSHES_AT = 62

/**
 * He bows to the room that he has won. The bell goes on when he stops, and he pushes it
 * up. A blow mostly takes the first steps of it, as he has to get up from that.
 */
const bow = (time: number): Change => {
  if (time < DROPS_AT) {
    return {
      ...swordAside,
      lean: 0.2,
      tall: 0.94,
      bodyTurn: 0.12,
      helmX: 20,
      helmY: 8,
      helmTurn: 0.32,
      nearHandX: 16,
      nearHandY: -44,
    }
  }
  if (time < PUSHES_AT) {
    const since = time - DROPS_AT
    const rings = Math.max(0, 1 - since / 22)
    return {
      ...swordAside,
      lean: 0.03,
      bodyY: 6,
      helmX: -4,
      helmY: 44,
      helmTurn: 0.1 + Math.sin(since * 0.75) * rings * 0.26,
      // So that is how it is. He holds his hand out for a moment, and nothing comes.
      nearHandX: 58,
      nearHandY: -40,
    }
  }
  return {
    ...swordAside,
    tall: 1.05,
    helmY: -24,
    helmTurn: -0.2,
    nearHandX: 54,
    nearHandY: -102,
  }
}

/** The bell sits loose: it is pressed down as he leaps, and lags behind as he drops. */
const leaping: Change = { ...MOVES.rising, helmY: 7, helmTurn: -0.08 }
const dropping = (time: number): Change => ({
  ...MOVES.falling(time),
  helmY: -13 + Math.sin(time * 0.3) * 2,
  helmTurn: 0.1,
})

/** He hangs from his sword, and the bell lifts off him. */
const plungeWindup: Change = {
  ...MOVES.plungeWindup,
  helmY: -18,
  helmTurn: -0.16,
}
/** All of him is a bell that comes down, and the blade is its clapper. */
const plunging: Change = {
  ...MOVES.plunging,
  bodyY: -16,
  helmX: -4,
  helmY: 16,
  ...holdBoth(6, -62, Math.PI / 2),
  nearLegX: 16,
  nearLegY: -44,
  nearLegTurn: -1,
  farLegX: -16,
  farLegY: -40,
  farLegTurn: 1,
}
/** It has hit the ground, and jumps on his shoulders once more. */
const slammed: Change = {
  ...MOVES.slammed,
  helmY: -16,
  helmTurn: -0.2,
}

/** It is knocked up and askew, and he holds on to it. */
const hurt: Change = {
  ...MOVES.hurt,
  helmX: -6,
  helmY: -16,
  helmTurn: -0.46,
}

/** For so long the bell rocks on his shoulders after he has been in it. */
export const ROCKS_FOR = 13

/** What his feet do meanwhile. */
const feet = (run: Run, { stride, time }: Clock): Change => {
  const { isGrounded, vx } = run.hero
  if (!isGrounded) return MOVES.falling(time)
  return Math.abs(vx) > 1
    ? MOVES.running(stride)
    : { nearLegX: 30, nearLegTurn: -0.3, farLegX: -28, farLegTurn: 0.25 }
}

/** He throws the bell up off him, and it swings until it sits. */
export const rocking = (run: Run, clock: Clock, since: number): Change => {
  const left = 1 - since / ROCKS_FOR
  return {
    ...feet(run, clock),
    lean: -0.05,
    tall: 1 + 0.1 * left,
    bodyY: 0,
    helmX: 0,
    helmY: -34 * left,
    helmTurn: Math.sin(since * 0.75) * 0.42 * left,
    ...holdBoth(-26, -92, -2.9),
  }
}

/** Both hands at the sword, far back: what he has caught wants to get out. */
export const loaded = (run: Run, clock: Clock): Change => {
  const tremble = Math.sin(clock.time * 1.9)
  return {
    ...feet(run, clock),
    lean: -0.07,
    tall: 0.97,
    bodyX: -6,
    bodyTurn: -0.1,
    helmTurn: 0.06 + tremble * 0.018,
    ...holdBoth(-14, -122 + tremble, -2.2 + tremble * 0.03),
  }
}

export const guardMoves: Pick<
  Moves,
  | "swingOf"
  | "dashing"
  | "proud"
  | "rising"
  | "falling"
  | "plungeWindup"
  | "plunging"
  | "slammed"
  | "hurt"
> = {
  swingOf,
  dashing: charging,
  proud: bow,
  rising: leaping,
  falling: dropping,
  plungeWindup,
  plunging,
  slammed,
  hurt,
}
