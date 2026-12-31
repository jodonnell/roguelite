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

const BEAT = STEPS / 4
/** For how many steps it holds its breath before a drop: longer if a fight turns. */
const BREAK_STEPS = 2 * BEAT
const TURN_STEPS = 2 * STEPS
/** A drop is not over before this many bars, as foes come and go. */
const LEAST_DROP_BARS = 4
/** Every drop begins eight bars further on: it has another break, or no hook. */
const DROP_BARS = 8
const DROPS = 3
/** Each step is so much slower than the last, while it falls apart. */
const SLOWER = 1.055
/** The echo of the hooks comes three steps later, which is never on the beat. */
const ECHO_STEPS = 3

/** How clearly the drums are heard. */
const clearnessOf = ({ phase, color }: Mood): number =>
  phase === "calm" ? 0.15 + 0.5 * color : phase === "apart" ? 0.5 : 1

export const createConductor = (
  context: BaseAudioContext,
  kit: Kit,
  doors: Doors,
) => {
  const stage: Stage = createStage(context, kit, doors)
  let playing: PieceName | null = null
  let mood: Mood = { phase: "calm", force: 0, color: 0, turn: 0 }
  /** Which bar of the piece it is at, and at which step of that. */
  let bar = 0
  let step = 0
  /** How many steps this phase has gone on for, and how many drops there were. */
  let past = 0
  let drops = 0
  /** The steps that are left of a break, or until it has fallen apart. */
  let left = 0
  /** The bars that this piece has been played for. */
  let bars = 0
  let nextAt = 0
  let ahead = AHEAD_SECONDS
  let lastTurn = context.currentTime
  /** It has fallen apart, and is silent until something else is to be played. */
  let isOver = false

  /** Looks as far ahead as it takes to get over a wait like the last ones. */
  const lookAhead = () => {
    const wait = context.currentTime - lastTurn
    lastTurn = context.currentTime
    const wanted = Math.max(wait * AHEAD_OF_WAIT, ahead * AHEAD_FADE)
    ahead = Math.max(AHEAD_SECONDS, Math.min(MOST_AHEAD_SECONDS, wanted))
  }

  const go = (phase: Phase, steps = 0) => {
    mood = { ...mood, phase }
    bar = phase === "drop" ? DROP_BARS * (drops % DROPS) : 0
    if (phase === "drop") drops += 1
    step = 0
    past = 0
    left = steps
  }

  /** The phase to go to on this beat, if it is another. */
  const turnTo = ({ phase, turn, piece }: Score) => {
    const { phase: now } = mood
    if (phase === "apart") {
      if (now !== "apart") go("apart", APART_STEPS)
      return
    }
    if (now === "break") {
      if (left > 0) return
      go(phase === "drop" ? "drop" : phase)
      return
    }
    const isOther = piece !== playing
    if (phase === "drop") {
      const isTurned = turn > mood.turn && !isOther
      if (now !== "drop" || isTurned || isOther) {
        go("break", isTurned ? TURN_STEPS : BREAK_STEPS)
      }
      return
    }
    if (now === phase) return
    // Nothing but a won room, or another one, ends a drop as soon as it has begun.
    const isShort = now === "drop" && phase === "calm" && !isOther
    if (isShort && (past < LEAST_DROP_BARS * STEPS || step > 0)) return
    go(phase)
  }

  const beginBeat = (score: Score) => {
    turnTo(score)
    if (score.piece !== playing) {
      playing = score.piece
      bars = 0
      if (past > 0) go(mood.phase)
    }
    if (step > 0) return
    const { pace, dawns }: Piece = pieces[score.piece]
    const color = score.color * (dawns ? Math.min(1, bars / dawns) : 1)
    const { force, turn } = score
    mood = { ...mood, force, color, turn }
    bars += 1
    stage.echoAfter(nextAt, pace * ECHO_STEPS)
    const seconds = mood.phase === "calm" ? 0.5 : 0.01
    stage.unveil(nextAt, clearnessOf(mood), seconds)
  }

  const playStep = (score: Score) => {
    if (step % BEAT === 0 && mood.phase !== "apart") {
      beginBeat(score)
    }
    if (!playing) return
    const { pace: usual, swing, parts }: Piece = pieces[playing]
    const slowed = mood.phase === "apart" ? SLOWER ** (APART_STEPS - left) : 1
    const pace = usual * slowed
    const moment = { mood, bar, step, past, left, pace }
    const at = nextAt + (step % 2) * swing * pace
    for (const part of parts) {
      const loud = part.heard(mood)
      if (loud > 0) part.play(stage, at, moment, loud)
    }
    step += 1
    past += 1
    if (left > 0) left -= 1
    if (step === STEPS) {
      step = 0
      bar += 1
    }
    nextAt += pace
    if (mood.phase === "apart" && left === 0) isOver = true
  }

  return {
    /** Called often. It has the notes played that are due soon. */
    play(score: Score | null) {
      lookAhead()
      const { currentTime } = context
      if (!score) {
        if (playing) stage.fade(currentTime, 0, HUSH_SECONDS)
        playing = null
        isOver = false
        return
      }
      if (score.phase !== "apart") isOver = false
      if (isOver) return
      if (mood.phase === "apart" && score.phase !== "apart") playing = null
      if (!playing) {
        // It has nothing to break off before the hero falls.
        if (score.phase === "apart") return
        stage.fade(currentTime, 1, 0.005)
        mood = { phase: "calm", force: 0, color: 0, turn: score.turn }
        go("calm")
        drops = 0
        nextAt = currentTime + BREATH_SECONDS
      }
      // After a stall it goes on from here, instead of catching up on it all.
      nextAt = Math.max(nextAt, currentTime)
      while (!isOver && nextAt < currentTime + ahead) playStep(score)
    },
    /** Makes way for a warning that lasts for so long. */
    makeWay: (seconds: number) => stage.carve(context.currentTime, seconds),
  }
}
