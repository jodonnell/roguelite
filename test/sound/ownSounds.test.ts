import { describe, expect, it } from "vitest"
import { readBook } from "@/scripts/sounds/book"
import { playCue } from "@/src/sound/play"
import { listenIn } from "./listenIn"

const book = readBook()
/** What foes do between attacks may be silent, and what another event tells of. */
const silent = /( rest| idle)$|^dingle  strike$|^backtalker (left|right)$/

/*
 * Whatever is told in the rules is in the book of sounds, as that reads their files.
 * So whoever adds a word learns here that it is silent still.
 */
describe.each(Object.keys(book))("the sounds of %s", (group) => {
  it("leave nothing silent", () => {
    const missing = book[group]
      .filter(({ name }) => !silent.test(name))
      .filter(({ cue }) => {
        const { synth, ends } = listenIn()
        playCue(synth, cue)
        return ends.length === 0
      })
    expect(missing.map(({ name }) => name)).toEqual([])
  })
})

/** What a fight is full of. */
const often = ["knacks", "shots", "furniture"].flatMap((group) => book[group])
it.each(["the hero", "foes"])(
  "lets %s never sound quite the same twice",
  (group) => {
    const repeated = [...often, ...book[group]].filter(({ cue }) =>
      ["foeHit", "swing", "dash", "knack", "burst", "furniture"].includes(
        cue.type,
      ),
    )
    const pitchesOf = (cue: (typeof repeated)[number]["cue"]) => {
      const { synth, pitches } = listenIn()
      playCue(synth, cue)
      return pitches
    }
    const same = repeated.filter(({ cue }) => {
      const once = pitchesOf(cue)
      return once.length > 0 && String(once) === String(pitchesOf(cue))
    })
    expect(same.map(({ name }) => name)).toEqual([])
  },
)
