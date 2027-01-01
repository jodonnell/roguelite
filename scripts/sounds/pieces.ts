import { lean } from "@/src/sound/music/conductor"
import { type PieceName, pieces } from "@/src/sound/music"
import { createStage } from "@/src/sound/music/stage"
import type { Line, Music, Written } from "@/src/sound/music/written"
import { pitchOf } from "@/src/sound/scale"
import { createStrings } from "@/src/sound/strings"

/*
 * Plays a piece as it is written, from its first note to its last, without the game around
 * it: also the crest that the game goes around.
 */

const RATE = 44_100
/** All of it is played softer, as nothing holds its peaks down here. */
const LEFT = 0.25
/** Before the first note, and until the hall is quiet after the last. */
const LEAD = 0.5
const ECHO_SECONDS = 4
/** So long it takes the players at most to be told all of it. */
const TOLD_MS = 500
/** A breath belongs to a note that comes no later than this many beats after it. */
const BREATH_BEATS = 2
const BREATH_LOUD = 0.07

export const pieceNames = () => Object.keys(pieces)

/** Makes one of them, for both ears. */
export const renderPiece = async (name: string): Promise<Float32Array[]> => {
  const { lines, deep, pace, far }: Music = pieces[name as PieceName].music
  const beat = 60 / pace
  const written = Object.values<Line>(lines).flatMap((one) => one.notes)
  const last = Math.max(...written.map(([from, , beats]) => from + beats))
  const seconds = LEAD + lean(last) * beat + ECHO_SECONDS
  const context = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE)
  const strings = await createStrings(context)
  const quieter = context.createGain()
  quieter.gain.value = LEFT
  quieter.connect(context.destination)
  const stage = createStage(context, strings, quieter)
  stage.turn(0, 1, far, 0.001)
  stage.paint(1, 0.001)

  const noteOf = ([from, note, beats, loud, how]: Written) => ({
    ...how,
    at: LEAD + lean(from) * beat,
    seconds: (lean(from + beats) - lean(from)) * beat,
    pitch: pitchOf(note),
    loud,
  })
  // In the order of time, as in the game, for the desks to be shared out as there.
  const all = Object.entries<Line>(lines).flatMap(([key, one]) =>
    one.notes.map((note, i) => {
      const before = one.notes[i - 1]?.[0] ?? -Infinity
      const breathes = one.breaths?.some(
        (at) => at <= note[0] && at > note[0] - BREATH_BEATS && at > before,
      )
      return { key, one, note, breathes }
    }),
  )
  all.sort((a, b) => a.note[0] - b.note[0])
  // They are told while time stands still, or they might miss the first notes.
  void context.suspend(LEAD / 4).then(async () => {
    for (const { key, one, note, breathes } of all) {
      const told = noteOf(note)
      const breath = breathes ? BREATH_LOUD : (told.breath ?? 0)
      stage.play(one.group, key, { ...told, level: one.level, breath })
    }
    await new Promise((heard) => setTimeout(heard, TOLD_MS))
    void context.resume()
  })
  for (const one of deep) stage.hum(noteOf(one))
  const heard = await context.startRendering()
  return [0, 1].map((side) => heard.getChannelData(side))
}
