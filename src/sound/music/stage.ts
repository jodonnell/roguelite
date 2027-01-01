import type { Strings } from "../strings"
import { GROUP_NAMES, type GroupName } from "../strings/orchestra"
import { naveOf } from "../strings/nave"
import type { Note } from "../strings/player"

/*
 * Where the music is played: the strings in a long nave of stone, and a tone under them
 * that is more felt than heard.
 */

/** How much of each group is heard straight on, and how much from the hall. */
const SEATS: Readonly<Record<GroupName, readonly [dry: number, hall: number]>> =
  {
    violins: [0.62, 0.86],
    violas: [0.62, 0.8],
    celli: [0.62, 0.7],
    violin: [0.9, 0.62],
    viola: [0.9, 0.62],
    cello: [0.9, 0.6],
  }

/** So loud all of it is, for the loudest to be as loud as music has been here. */
const LEVEL = 0.78
const DEEP_LEVEL = 0.42
/** How much there is of the deep tone, and of those one and two octaves above. */
const DEEP_TONES = [0, 0.8, 0.2, 0, 0.04]
/** All above this makes way for a warning, by so much. The low goes on as it was. */
const CARVED_FROM = 190
const CARVED_BY = -13
/** In a grey room the strings are duller, from here on and by so much. */
const GREY_FROM = 1500
const GREY_BY = -5

export const createStage = (
  context: BaseAudioContext,
  strings: Strings,
  out: AudioNode,
) => {
  const gainTo = (value: number, to: AudioNode) => {
    const node = context.createGain()
    node.gain.value = value
    node.connect(to)
    return node
  }
  const shelfTo = (hertz: number, to: AudioNode) => {
    const shelf = context.createBiquadFilter()
    shelf.type = "highshelf"
    shelf.frequency.value = hertz
    shelf.connect(to)
    return shelf
  }
  // All of it goes through these, the echo as well.
  const grey = shelfTo(GREY_FROM, gainTo(LEVEL, out))
  const way = shelfTo(CARVED_FROM, grey)
  const nave = context.createConvolver()
  nave.normalize = false
  nave.buffer = naveOf(context)
  nave.connect(way)

  const dry = gainTo(0, way)
  const hall = gainTo(0, nave)
  for (const name of GROUP_NAMES) {
    const [near, far] = SEATS[name]
    strings.groups[name].connect(gainTo(near, dry))
    strings.groups[name].connect(gainTo(far, hall))
  }
  const deepWave = context.createPeriodicWave(
    DEEP_TONES.map(() => 0),
    DEEP_TONES,
    { disableNormalization: true },
  )
  let deepSeat = gainTo(DEEP_LEVEL, dry)
  let carvedUntil = 0

  return {
    play: (group: GroupName, line: string, note: Note) =>
      strings.tell({ group, line, note }),
    /** A deep tone, which swells and fades as it is told. */
    hum({ at, seconds, pitch, loud }: Note) {
      const tone = context.createOscillator()
      tone.setPeriodicWave(deepWave)
      tone.frequency.value = pitch
      const gain = gainTo(0, deepSeat)
      tone.connect(gain)
      const apart = seconds / loud.length
      gain.gain.setValueAtTime(0, at)
      loud.forEach((one, i) => {
        gain.gain.linearRampToValueAtTime(one, at + apart * (i + 0.5))
      })
      gain.gain.linearRampToValueAtTime(0, at + seconds + apart * 0.5)
      tone.start(at)
      tone.stop(at + seconds + apart)
    },
    /** All bows are lifted, and what was still to come is dropped, but for some lines. */
    lift(at: number, seconds: number, spares: readonly string[] = []) {
      strings.tell({ at, lifts: seconds, spares })
      deepSeat.gain.setTargetAtTime(0, at, seconds / 3)
      deepSeat = gainTo(DEEP_LEVEL, dry)
    },
    /** How loud all of it is from now on, and how far back it is played. */
    turn(at: number, loud: number, far: number, seconds: number) {
      dry.gain.setTargetAtTime(loud, at, seconds)
      hall.gain.setTargetAtTime(loud * far, at, seconds)
    },
    /** With the color of a room, the strings get theirs. */
    paint(color: number, seconds: number) {
      const wanted = GREY_BY * (1 - color)
      grey.gain.setTargetAtTime(wanted, context.currentTime, seconds)
    },
    /** Makes way for a warning. A blow in the midst of it doesn't end that. */
    carve(at: number, seconds: number) {
      carvedUntil = Math.max(carvedUntil, at + seconds)
      way.gain.cancelScheduledValues(at)
      way.gain.setTargetAtTime(CARVED_BY, at, 0.04)
      way.gain.setTargetAtTime(0, carvedUntil, 0.35)
    },
  }
}
