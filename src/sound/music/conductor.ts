import type { Strings } from "../strings"
import type { Kit } from "./kit"
import { type PieceName, pieces } from "./index"
import { APART_STEPS, type Mood, type Phase, type Piece, STEPS } from "./piece"
import type { Score } from "./score"
import { createStage, type Doors, type Stage } from "./stage"

/** How far ahead notes are played, and how far at most if the page is slow. */
const AHEAD_SECONDS = 0.15
const MOST_AHEAD_SECONDS = 2
/** It plays this many times as far ahead as the last wait was long. */
const AHEAD_OF_WAIT = 1.5
/** What is left of that at each turn once the page is quicker again. */
const AHEAD_FADE = 0.98
/** A little breath before the music begins. */
const BREATH_SECONDS = 0.1
const HUSH_SECONDS = 0.25

/** A fight is not over before this many bars, as foes come and go. */
const BEAT = STEPS / 4
const LEAST_FIGHT_BARS = 2
/** The seconds of the first step when it comes apart, and each is so much slower. */
const APART_PACE = 0.24
const SLOWER = 1.045
/**
 * How quickly the last chord makes way, when a fight begins, when it is won, and when
 * the hero falls.
 */
const LET_GO = { fight: 0.3, won: 0.9, apart: 0.25 } as const
/** So much louder it is where no blows and warnings have to be heard over it. */
const ALONE = 1.4
/** How much of its sway a phrase keeps in a fight, where it is held together. */
const FIGHT_SWAY = 0.4

export const createConductor = (
  context: BaseAudioContext,
  kit: Kit,
  strings: Strings,
  doors: Doors,
) => {
  const stage: Stage = createStage(context, kit, strings, doors)
  let isPlaying = false
  let playing: PieceName | null = null
  let mood: Mood = { phase: "calm", force: 0, color: 0, turn: 0 }
  /** Which bar of the piece it is at, and at which step of that. */
  let bar = 0
  let step = 0
  /** How many steps this phase has gone on for, and how many fights there were. */
  let past = 0
  let fights = 0
  let nextAt = 0
  let ahead = AHEAD_SECONDS
  let lastTurn = context.currentTime

  /** Looks as far ahead as it takes to get over a wait like the last ones. */
  const lookAhead = () => {
    const wait = context.currentTime - lastTurn
    lastTurn = context.currentTime
    const wanted = Math.max(wait * AHEAD_OF_WAIT, ahead * AHEAD_FADE)
    ahead = Math.max(AHEAD_SECONDS, Math.min(MOST_AHEAD_SECONDS, wanted))
  }

  /** Has it go on in this phase from where it is, or from the start of a bar. */
  const go = (phase: Phase, to?: number) => {
    mood = { ...mood, phase }
    past = 0
    if (to === undefined) return
    bar = to
    step = 0
  }

  /** Goes to another phase on this beat, if there is a reason to. */
  const turnTo = ({ phase, turn }: Score, piece: Piece) => {
    const { fights: starts, landing } = piece
    const { phase: now } = mood
    /** Goes to a bar that has another chord. */
    const leap = (to: "fight" | "won" | "apart", at: number) => {
      stage.letGo(nextAt, LET_GO[to])
      go(to, at)
    }
    if (phase === "apart") return leap("apart", 0)
    if (phase === "fight") {
      if (now === "fight" && turn <= mood.turn) return
      leap("fight", starts[fights % starts.length])
      fights += 1
      return
    }
    if (now === phase) return
    if (phase === "won") return leap("won", now === "fight" ? 0 : landing)
    // Foes may be out of sight for a moment, and the tune is not to break off.
    const isShort = past < LEAST_FIGHT_BARS * STEPS || step > 0
    if (now !== "fight" || !isShort) go("calm")
  }

  const beginBeat = (score: Score) => {
    const piece: Piece = pieces[score.piece]
    if (score.piece !== playing) {
      if (playing) stage.letGo(nextAt, LET_GO.won)
      playing = score.piece
      go("calm", 0)
    }
    turnTo(score, piece)
    const { force, color, turn } = score
    mood = { ...mood, force, color, turn }
  }

  /** How long this step is: a phrase breathes, and a fall gets slower and slower. */
  const paceOf = ({ pace, sway }: Piece) => {
    if (mood.phase === "apart") return APART_PACE * SLOWER ** past
    const [now, next] = [bar, bar + 1].map((one) => sway[one % sway.length])
    const slow = now + ((next - now) * step) / STEPS - 1
    return pace * (1 + slow * (mood.phase === "fight" ? FIGHT_SWAY : 1))
  }

  const playStep = (score: Score) => {
    if (step % BEAT === 0 && mood.phase !== "apart") beginBeat(score)
    const piece: Piece = pieces[playing ?? score.piece]
    const pace = paceOf(piece)
    const moment = { mood, bar, step, past, pace }
    for (const part of piece.parts) {
      const loud = part.heard(mood) * (mood.phase === "fight" ? 1 : ALONE)
      if (loud > 0) part.play(stage, nextAt, moment, loud)
    }
    step += 1
    past += 1
    if (step === STEPS) {
      step = 0
      bar += 1
    }
    nextAt += pace
  }

  /** It has said its last words, and is silent until something else is played. */
  const isOver = () => mood.phase === "apart" && past >= APART_STEPS

  const start = ({ turn }: Score) => {
    const now = context.currentTime
    stage.fade(now, 1, 0.005)
    mood = { phase: "calm", force: 0, color: 0, turn }
    playing = null
    fights = 0
    nextAt = now + BREATH_SECONDS
  }

  return {
    /** Called often. It has the notes played that are due soon. */
    play(score: Score | null) {
      lookAhead()
      const { currentTime } = context
      if (!score) {
        if (isPlaying) stage.fade(currentTime, 0, HUSH_SECONDS)
        isPlaying = false
        return
      }
      if (!isPlaying || isOver()) {
        // There is nothing to break off, or it has been said already.
        if (score.phase === "apart") return
        start(score)
        isPlaying = true
      }
      // After a stall it goes on from here, instead of catching up on it all.
      nextAt = Math.max(nextAt, currentTime)
      while (!isOver() && nextAt < currentTime + ahead) playStep(score)
    },
    /** Makes way for a warning that lasts for so long. */
    makeWay: (seconds: number) => stage.carve(context.currentTime, seconds),
  }
}
