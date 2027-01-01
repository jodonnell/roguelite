import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { bonk } from "@/src/sim/foes/tollcrabMind"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { FurnitureKind, Piece } from "./piece"
import { setState, tell } from "./piece"

const WIDTH = 78
const HEIGHT = 84
/** Its brim hangs so far over the floor. */
const OVER_FLOOR = 48
/** It shivers for so long before it answers. */
const WARNS_STEPS = 30
/** The great bell is up in these, and the little one hums along. */
const LIFTS: readonly string[] = ["toll", "drop"]
const WAVE = { size: 56, damage: 14, speed: 10 } as const
const STIFFNESS = 0.02
const DAMPING = 0.955
const BLOW_SPIN = 0.05
/** Once the crab is bare it goes up its rope, and is gone. */
const UP_SPEED = 0.5
const GONE_AT = -HEIGHT

const boxOfEcho = ({ x, y }: Piece): Box => ({
  left: x - WIDTH / 2,
  right: x + WIDTH / 2,
  top: y - OVER_FLOOR - HEIGHT,
  bottom: y - OVER_FLOOR,
})

const crabIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "tollcrab")

/** Whether the crab holds its bell up, over itself. */
const isLifted = ({ mood, attack }: Foe) =>
  attack === "hang"
    ? mood === "windup" || mood === "strike"
    : mood === "windup" && LIFTS.includes(attack)

/** A blow at it does something now. */
const isAsking = ({ state }: Piece) => state === "hums" || state === "warns"

const answer = (piece: Piece, run: Run) => {
  const { x, homeY: y } = piece
  for (const way of [1, -1]) {
    launch(run, {
      look: "wave",
      size: WAVE.size,
      damage: WAVE.damage,
      gravity: 0,
      x,
      y,
      vx: way * WAVE.speed,
      vy: 0,
    })
  }
  tell(run, piece, "answers", { x, y: y - OVER_FLOOR })
}

/** Goes from one state to the next with what the crab does. */
const listen = (piece: Piece, run: Run, crab: Foe) => {
  if (piece.state === "warns") {
    if (piece.steps < WARNS_STEPS) return
    answer(piece, run)
    setState(piece, "hangs")
    piece.spin += BLOW_SPIN
  } else if (isLifted(crab)) {
    if (piece.state !== "hums") setState(piece, "hums")
  } else if (piece.state === "hums" || piece.state === "waits") {
    // The great bell is on its way down, or was brought down: then the crab hasn't
    // come to an end with its attack, and rests all the same.
    const isBroughtDown = piece.state === "hums" || crab.attack === "hang"
    if (crab.mood === "strike") piece.state = "waits"
    else if (crab.mood === "rest" && isBroughtDown) setState(piece, "hangs")
    else {
      setState(piece, "warns")
      tell(run, piece, "warns", { x: piece.x, y: piece.y - OVER_FLOOR })
    }
  }
}

/**
 * The little bell in the hall of the Tollcrab. It answers each toll of the great one with
 * a wave each way. As long as the crab holds its own bell up, a blow at this one shakes
 * that, and it falls on the crab. As it is about to answer, a blow has it hold its tongue.
 */
export const echoBell: FurnitureKind = {
  boxes: (piece) => (piece.state === "leaves" ? [] : [boxOfEcho(piece)]),
  // Without a crab it is a bell as any other, that likes to be rung.
  asks: (piece, run) =>
    piece.state !== "leaves" && (isAsking(piece) || !crabIn(run))
      ? [boxOfEcho(piece)]
      : [],
  struck(piece, run, direction) {
    piece.spin = -direction * BLOW_SPIN
    const crab = crabIn(run)
    const wasHumming = piece.state === "hums"
    const at = { x: piece.x, y: piece.y - OVER_FLOOR - HEIGHT / 2 }
    tell(run, piece, isAsking(piece) ? "hushed" : "rung", at)
    setState(piece, "hangs")
    if (wasHumming && crab) bonk(run, crab, "bell")
  },
  step(piece, run) {
    piece.spin = (piece.spin - piece.turn * STIFFNESS) * DAMPING
    piece.turn += piece.spin
    const crab = crabIn(run)
    if (piece.state === "leaves") {
      piece.vy -= UP_SPEED
      piece.y += piece.vy
      if (piece.y > GONE_AT) return
      const room = run.rooms[run.at]
      room.pieces = room.pieces.filter((one) => one !== piece)
    } else if (!crab) {
      if (piece.state !== "hangs") setState(piece, "hangs")
    } else if (crab.cracks > 1) {
      setState(piece, "leaves")
      tell(run, piece, "leaves")
    } else listen(piece, run, crab)
  },
}
