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
