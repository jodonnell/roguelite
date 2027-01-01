import type { RoomName } from "@/src/sim/rooms"
import { doorOf } from "./lords"
import { breath, creak, knock, thump } from "./materials"
import { later, softer, type Synth } from "./synth"

/*
 * How a great door sounds. What is heard of the lord behind it is in the file of that
 * lord: see `lords/`.
 */

/** `near` is 1 right before the door, and 0 as far off as it is heard. */
export const playThroughDoor = (
  synth: Synth,
  lord: RoomName,
  beat: number,
  near: number,
) => {
  const door = doorOf(lord)
  const loud = (0.25 + 0.6 * near) * (door?.evened ?? 1)
  door?.through(softer(synth, loud), beat)
}

/** The bolt, both leaves, and then all of it. It is short for who has heard it before. */
export const playLordDoor = (
  synth: Synth,
  lord: RoomName,
  isKnown: boolean,
) => {
  const door = doorOf(lord)
  knock(synth, { pitch: 130, loud: 0.42 })
  thump(synth, 52, isKnown ? 0.34 : 0.5, 0.22, 0.3)
  if (isKnown) {
    breath(synth, { from: 300, to: 1200, attack: 0.08, length: 0.2, loud: 0.3 })
    door?.opens(softer(synth, 0.45 * (door?.evened ?? 1)))
    return
  }
  const give = later(synth, 0.2)
  creak(give, { from: 66, to: 128, attack: 0.45, length: 0.2, loud: 0.34 })
  breath(give, { from: 220, to: 1500, attack: 0.5, length: 0.5, loud: 0.34 })
  door?.opens(softer(later(synth, 0.3), door?.evened ?? 1))
  thump(later(synth, 0.92), 48, 0.4, 0.26, 0.4)
}
