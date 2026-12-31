import type { Synth } from "./synth"

/** Who makes a sound: a foe by its number in its room, or a leaf by its place. */
export type Maker = number | string

/** How quickly a voice breaks off: at once, but without a click. */
const FADE_SECONDS = 0.025
/** After this long, any voice has ended by itself. */
const LONGEST_SECONDS = 11

type Voice = Readonly<{ makers: Set<Maker>; gain: GainNode; until: number }>

/**
 * A sound is planned to its end when it begins. So each voice goes through a gain of
 * its own, to be broken off when there is no more reason for it.
 */
export const createVoices = () => {
  let voices: Voice[] = []
  return {
    /** Where to make a sound that lasts only as long as one of its makers does. */
    of(makers: readonly Maker[], synth: Synth): Synth {
      const { context, out, at } = synth
      voices = voices.filter(({ until }) => until > at)
      const gain = context.createGain()
      gain.connect(out)
      const until = at + LONGEST_SECONDS
      voices.push({ makers: new Set(makers), gain, until })
      return { ...synth, out: gain }
    },
    hush(makers: readonly Maker[] | "all", at: number) {
      voices = voices.filter((voice) => {
        if (makers === "all") voice.makers.clear()
        else for (const maker of makers) voice.makers.delete(maker)
        if (voice.makers.size > 0) return true
        voice.gain.gain.setTargetAtTime(0, at, FADE_SECONDS)
        return false
      })
    },
  }
}
