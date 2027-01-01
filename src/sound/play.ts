import type { Cue } from "./cues"
import { soundsOfFinds } from "./events/finds"
import { soundsOfFoes } from "./events/foes"
import { soundsOfHero } from "./events/hero"
import { soundsOfPages } from "./events/pages"
import { soundsOfRooms } from "./events/rooms"
import { soundsOfThings } from "./events/things"
import { LOUD_VARIES, type Sounds } from "./events/sounds"
import { FIGHTS } from "./fights"
import { levelOf } from "./levels"
import { QUIRK_SOUNDS } from "./quirks"
import { softer, type Synth, vary } from "./synth"

/**
 * What is heard thousands of times in a run is turned down to this part of what it
 * says, so that it stays behind the music, and is never as loud as the last time.
 */
const OFTEN: Partial<Record<Cue["type"], number>> = {
  jump: 0.75,
  airJump: 0.36,
  dash: 0.33,
  swing: 0.23,
  plunge: 0.45,
  land: 1,
  coin: 0.5,
  foeFell: 0.6,
  colorGrew: 0.6,
  propHit: 0.55,
  find: 0.7,
  craft: 0.6,
  nip: 0.6,
}

/**
 * These come again and again too, and are no part of any tune: so they are a little
 * higher or lower each time. By this much nobody takes them for something else.
 */
const VARIED: ReadonlySet<Cue["type"]> = new Set([
  "antic",
  "burst",
  "clang",
  "foeHit",
  "foeRest",
  "foeStrike",
  "furniture",
  "folk",
  "heroHurt",
  "knack",
  "slam",
  "spell",
  "upgrade",
])
const PITCH_VARIES = 0.02

/** How each thing sounds. What is new goes into the file of its kind. */
const SOUNDS: Sounds = {
  ...QUIRK_SOUNDS,
  ...FIGHTS,
  ...soundsOfHero,
  ...soundsOfFoes,
  ...soundsOfThings,
  ...soundsOfRooms,
  ...soundsOfFinds,
  ...soundsOfPages,
}

/** Makes the sound of a cue. One that has no sound yet is silent. */
export const playCue = (synth: Synth, cue: Cue) => {
  const play = SOUNDS[cue.type] as
    ((synth: Synth, cue: Cue) => void) | undefined
  const often = OFTEN[cue.type]
  const loud = often ? vary(often, LOUD_VARIES) : levelOf(cue)
  const tune = VARIED.has(cue.type) ? vary(1, PITCH_VARIES) : 1
  play?.({ ...(loud === 1 ? synth : softer(synth, loud)), tune }, cue)
}
