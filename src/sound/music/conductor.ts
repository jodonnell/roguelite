import { type PieceName, pieces } from "./index"
import { BARS, BEATS, type Part, type Phrase, type Piece } from "./piece"
import type { Score } from "./score"

type Conductor = Readonly<{
  /** Called often. It has the notes played that are due soon. */
  play: (score: Score | null) => void
}>

/** How far ahead notes are played, and how far at most if the page is slow. */
const AHEAD_SECONDS = 0.22
const MOST_AHEAD_SECONDS = 2
/** It plays this many times as far ahead as the last wait was long. */
const AHEAD_OF_WAIT = 1.5
/** What is left of that at each turn once the page is quicker again. */
const AHEAD_FADE = 0.98
/** A little breath before a piece begins. */
const BREATH_SECONDS = 0.12
/** How slowly those who play get louder and softer. */
const SWELL_SECONDS = 0.7
const HUSH_SECONDS = 0.35

/** Every other phrase is the first, and those between are never the last again. */
const nextPhrase = (
  { phrases: [home, ...rest] }: Piece,
  now: Phrase | null,
  lastRest: Phrase | null,
): Phrase => {
  if (now !== home) return home
  const others = rest.filter((phrase) => phrase !== lastRest)
  const from = others.length > 0 ? others : rest
  return from[Math.floor(Math.random() * from.length)] ?? home
}

export const createConductor = (
  context: BaseAudioContext,
  out: AudioNode,
): Conductor => {
  const seats = new Map<Part, { gain: GainNode; loud: number }>()
  let playing: PieceName | null = null
  let phrase: Phrase | null = null
  let lastRest: Phrase | null = null
  /** The beats of this phrase that were played. */
  let place = 0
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

  const seatOf = (part: Part) => {
    let seat = seats.get(part)
    if (!seat) {
      const gain = context.createGain()
      gain.gain.value = 0
      gain.connect(out)
      seat = { gain, loud: 0 }
      seats.set(part, seat)
    }
    return seat
  }
  const setLoud = (part: Part, loud: number, seconds: number) => {
    const seat = seatOf(part)
    if (seat.loud === loud) return
    seat.loud = loud
    seat.gain.gain.setTargetAtTime(loud, context.currentTime, seconds)
  }

  const start = (name: PieceName | null) => {
    if (playing) {
      for (const part of pieces[playing].parts) setLoud(part, 0, HUSH_SECONDS)
    }
    playing = name
    phrase = null
    lastRest = null
    place = BARS * BEATS
    nextAt = context.currentTime + BREATH_SECONDS
  }

  const playBeat = (piece: Piece) => {
    if (!phrase || place >= BARS * BEATS) {
      phrase = nextPhrase(piece, phrase, lastRest)
      if (phrase !== piece.phrases[0]) lastRest = phrase
      place = 0
    }
    const { pace } = piece
    const bar = Math.floor(place / BEATS)
    const moment = { phrase, bar, beat: place % BEATS, pace }
    for (const part of piece.parts) {
      const { gain, loud } = seatOf(part)
      if (loud > 0) part.play({ context, out: gain, at: nextAt }, moment)
    }
    place += 1
    nextAt += pace
  }

  return {
    play(score) {
      lookAhead()
      const name = score?.piece ?? null
      if (name !== playing) start(name)
      if (!score) return
      const piece: Piece = pieces[score.piece]
      for (const part of piece.parts) {
        setLoud(part, part.heard(score.feeling), SWELL_SECONDS)
      }
      // After a stall it goes on from here, instead of catching up on it all.
      nextAt = Math.max(nextAt, context.currentTime)
      while (nextAt < context.currentTime + ahead) playBeat(piece)
    },
  }
}
