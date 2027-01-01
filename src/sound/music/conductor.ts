import { pitchOf } from "../scale"
import type { Strings } from "../strings"
import { createHunted } from "./hunted"
import { type Leg, type Piece, type PieceName, pieces } from "./index"
import { sungOf, type Told } from "./revenge"
import type { Score } from "./score"
import { createStage } from "./stage"
import { type Line, type Music, push, type Written } from "./written"

type Conductor = Readonly<{
  /** Called often. It has the notes played that are due soon. */
  play: (score: Score | null) => void
  /** Something is to be heard over the music for so many seconds. */
  makeWay: (seconds: number) => void
  /** Somebody of the family is avenged, or not: that is heard at once. */
  tell: (told: Told) => void
}>

/** How far ahead notes are played, and how far at most if the page is slow. */
const AHEAD_SECONDS = 0.22
const MOST_AHEAD_SECONDS = 2
/** It plays this many times as far ahead as the last wait was long. */
const AHEAD_OF_WAIT = 1.5
/** What is left of that at each turn once the page is quicker again. */
const AHEAD_FADE = 0.98
/** A breath before the first note after silence, and between two pieces. */
const BREATH_SECONDS = 0.12
const BETWEEN_SECONDS = 0.6
/** So slowly bows are lifted for silence, for another piece, or as a boss turns. */
const HUSH_SECONDS = 1.4
const CHANGE_SECONDS = 1
const TURN_SECONDS = 0.5
const END_SECONDS = 0.4
/** How slowly a leg gets as loud as it is to be. */
const SWELL_SECONDS = 1.5
const PAINT_SECONDS = 2.5
/** Beats are counted by halves, on which the weight of a fight falls. */
const HALF = 0.5
/** In so many half beats the weight comes in fully, and goes again. */
const WEIGHT_COMES = 4
const WEIGHT_GOES = 20
/** How loudly it is pushed, and how loud the tone below that is. */
const PUSHED = 0.34
const HUMMED = 0.5
/** That tone is held for so many beats at a time. */
const HUM_BEATS = 4
/** What is below this is too deep for most speakers. */
const DEEPEST = 38
/** How loud the strings of the hunter are next to all others. */
const HUNTED = 1.5
/** And how loud those who sing of revenge are. */
const SUNG = 1.5
/** A breath belongs to a note that comes no later than this many beats after it. */
const BREATH_BEATS = 2
const BREATH_LOUD = 0.07

/** These begin from the start each time. */
const ANEW: ReadonlySet<PieceName> = new Set([
  "boss",
  "heels",
  "stairs",
  "oneNote",
  "home",
  "cameHome",
  "end",
])
const PLAIN = { group: null, times: 1 }

/** What is left once a piece has come to its end. */
const SILENCE: Leg = { rest: HALF }

/** Nobody counts evenly: the beat leans on, and holds back. */
export const lean = (beat: number) =>
  beat + 0.09 * Math.sin((beat * Math.PI) / 8) + 0.05 * Math.sin(beat * 0.61)

/** What the chord stands on at a beat. */
const groundAt = (ground: Music["ground"], from: number) =>
  ground.findLast(([beat]) => beat <= from) ?? ground[0]

type End = keyof NonNullable<Piece["ends"]>

/** Where a piece has got to. It goes on from there when it comes again. */
type Place = {
  /** Which of its ways it goes. */
  way: number
  /** Which leg of that, how many beats of it are over, and how often it was around. */
  leg: number
  beats: number
  round: number
  /** The fight is over, and this is how it ends. Then it is through. */
  end?: End
  isThrough?: boolean
}

export const createConductor = (
  context: BaseAudioContext,
  strings: Strings,
  out: AudioNode,
): Conductor => {
  const stage = createStage(context, strings, out)
  const places = new Map<PieceName, Place>()
  let playing: PieceName | null = null
  let color = -1
  let weight = 0
  const hunted = createHunted()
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

  const legOf = (name: PieceName, { way, leg, end, isThrough }: Place): Leg => {
    const { ways, ends }: Piece = pieces[name]
    if (isThrough) return SILENCE
    return end && ends ? ends[end] : ways[way].legs[leg]
  }
  const goOn = (name: PieceName, place: Place) => {
    const { ways }: Piece = pieces[name]
    if (place.end) {
      Object.assign(place, { beats: 0, isThrough: true })
      return
    }
    const { legs, again } = ways[place.way]
    place.beats = 0
    place.leg += 1
    if (place.leg < legs.length) return
    place.leg = again
    place.round += 1
  }

  /** What was broken off isn't taken up in the middle: the next leg comes. */
  const breakOff = () => {
    if (!playing) return
    const place = places.get(playing)
    if (place && place.beats > 0) goOn(playing, place)
    if (ANEW.has(playing)) places.delete(playing)
    playing = null
  }

  const begin = ({ piece: name, part }: Score) => {
    // After an end, all that is left is the echo.
    if (playing && !places.get(playing)?.isThrough) {
      stage.lift(nextAt, CHANGE_SECONDS)
      nextAt += BETWEEN_SECONDS
    }
    breakOff()
    playing = name
    if (!places.has(name)) {
      places.set(name, { way: part, leg: 0, beats: 0, round: 0 })
    }
  }

  const noteOf = (
    [beat, note, beats, loud, how]: Written,
    from: number,
    pace: number,
  ) => {
    const at = nextAt + (lean(beat) - lean(from)) * pace
    const seconds = (lean(beat + beats) - lean(beat)) * pace
    return { ...how, at, seconds, pitch: pitchOf(note), loud }
  }

  /** What begins in this half beat. */
  const playLines = (piece: Piece, place: Place, from: number) => {
    const { lines, deep, pace } = piece.music
    const isDue = ([beat]: Written) => beat >= from && beat < from + HALF
    const isSwapped = place.round % 2 === 1
    for (const [name, line] of Object.entries<Line>(lines)) {
      const swap = (isSwapped && piece.swaps?.[name]) || PLAIN
      for (const one of line.notes.filter(isDue)) {
        const breathes = line.breaths?.some(
          (beat) => beat <= one[0] && beat > one[0] - BREATH_BEATS,
        )
        const note = noteOf(one, from, 60 / pace)
        stage.play(swap.group ?? line.group, name, {
          ...note,
          pitch: note.pitch * swap.times,
          level: line.level,
          breath: breathes ? BREATH_LOUD : 0,
        })
      }
    }
    for (const one of deep.filter(isDue))
      stage.hum(noteOf(one, from, 60 / pace))
  }

  /** The hunter's own strings, which are as loud however close the piece is brought. */
  const playHunted = (
    { hunted: now }: Score,
    { music: { ground, pace } }: Piece,
    from: number,
    brought: number,
  ) => {
    const [, name] = groundAt(ground, from)
    for (const { group, line, note } of hunted.step(now, from, name)) {
      const level = HUNTED / brought
      stage.play(group, line, { ...noteOf(note, from, 60 / pace), level })
    }
  }

  /** The celli push below what is played, on the note that it stands on. */
  const playWeight = (piece: Piece, half: number, from: number) => {
    if (weight <= 0) return
    const { ground, pace } = piece.music
    const [, name] = groundAt(ground, from)
    const pushed = push(half, name, weight * PUSHED)
    const seconds = 60 / pace
    const note = noteOf(pushed, half / 2, seconds)
    stage.play("celli", "weight", { ...note, level: 1.15 })
    if (half % (HUM_BEATS * 2) !== 0) return
    const loud = [weight * HUMMED, weight * HUMMED, weight * HUMMED * 0.7]
    const low = note.pitch / 2
    const pitch = low < DEEPEST ? note.pitch : low
    stage.hum({ ...note, pitch, seconds: HUM_BEATS * seconds, loud })
  }

  /** A fight ends with the next beat, and not in the middle of one. */
  const comeToEnd = (score: Score, isOther: boolean) => {
    const place = playing && places.get(playing)
    if (!place || place.end || !(pieces[playing!] as Piece).ends) return
    const end = score.hasFallen ? "fall" : isOther && score.closes && "win"
    if (!end || place.beats % 1 !== 0) return
    stage.lift(nextAt, END_SECONDS)
    Object.assign(place, { end, beats: 0 })
  }

  const playHalf = (score: Score) => {
    const isOther = score.piece !== playing
    comeToEnd(score, isOther)
    const now = playing && places.get(playing)
    // Nobody is interrupted while the last notes are played.
    const isEnding = !!now && !!now.end && !now.isThrough
    const follows = (pieces[score.piece] as Piece).follows
    // In the middle of a part one piece hands over to the other between two legs.
    const waits = isOther && playing !== null && follows === playing
    const isOver = (places.get(playing ?? score.piece)?.beats ?? 0) === 0
    const mayEnd = !!score.closes && !!(pieces[playing!] as Piece)?.ends
    const isToEnd = mayEnd && !now?.end
    if (isOther && !isEnding && !isToEnd && (!waits || isOver)) begin(score)
    const name = playing!
    const piece: Piece = pieces[name]
    const place = places.get(name)!
    const isAtBar = place.beats % (piece.bar ?? HALF) === 0
    const isLater = name === score.piece && score.part > place.way
    if (isLater && isAtBar && !place.end) {
      // The boss has cracked, and there is no way back.
      stage.lift(nextAt, TURN_SECONDS)
      Object.assign(place, { way: score.part, leg: 0, beats: 0 })
    }
    const leg = legOf(name, place)
    const loud = "rest" in leg ? 1 : leg.loud
    if (place.beats === 0) {
      stage.turn(nextAt, loud, piece.music.far, SWELL_SECONDS)
    }
    const change = score.weight - weight
    weight += Math.max(-1 / WEIGHT_GOES, Math.min(1 / WEIGHT_COMES, change))
    const isRest = "rest" in leg
    const from = (isRest ? 0 : leg.from) + place.beats
    if (!isRest) playLines(piece, place, from)
    // Pushes are counted from the start of the leg, for the first to be a heavy one.
    playWeight(piece, place.beats * 2, from)
    playHunted(score, piece, from, loud)
    const until = from + HALF
    nextAt += ((lean(until) - lean(from)) * 60) / piece.music.pace
    place.beats += HALF
    if (place.beats >= (isRest ? leg.rest : leg.to - leg.from))
      goOn(name, place)
  }

  return {
    play(score) {
      lookAhead()
      if (!score) {
        if (playing) stage.lift(context.currentTime, HUSH_SECONDS)
        breakOff()
        weight = 0
        hunted.step(undefined, 0, "")
        return
      }
      if (score.color !== color) {
        // A piece that begins has the color of its room at once.
        stage.paint(score.color, playing ? PAINT_SECONDS : 0.01)
        color = score.color
      }
      const now = context.currentTime
      if (!playing) nextAt = Math.max(nextAt, now + BREATH_SECONDS)
      // After a stall it goes on from here, instead of catching up on it all.
      nextAt = Math.max(nextAt, now)
      while (nextAt < now + ahead) playHalf(score)
    },
    makeWay(seconds) {
      stage.carve(context.currentTime, seconds)
    },
    tell(told) {
      const place = playing && places.get(playing)
      if (!playing || !place) return
      const piece: Piece = pieces[playing]
      const leg = legOf(playing, place)
      const from = ("rest" in leg ? 0 : leg.from) + place.beats
      const [, name] = groundAt(piece.music.ground, from)
      const now = context.currentTime
      for (const one of sungOf(told, name.replace(/\d/, ""))) {
        const { group, line, after, note, ...how } = one
        const [at, pitch] = [now + after, pitchOf(note)]
        stage.play(group, line, { ...how, at, pitch, level: SUNG })
      }
    },
  }
}
