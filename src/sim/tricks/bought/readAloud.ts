import { pick } from "@/src/sim/random"
import { type SpellName, spells } from "@/src/sim/spells"
import { middleOf, show } from "@/src/sim/tricks/around"
import { at, memoryOf, type Trick } from "./trick"

/** Each so many casts bring a second one, and so much later. */
const EVERY = [3, 2, 1]
const ANSWERS_AFTER = 22

export const pagesOf = memoryOf("readAloud", () => ({
  /** Casts since the last that was answered. */
  casts: 0,
  /** At which step the answer comes, if one does. */
  answers: null as number | null,
  /** The spell that was read. */
  read: null as SpellName | null,
}))

/** How many casts it still takes. The next one is answered if that is one. */
export const pagesLeft = (casts: number, level: number) =>
  at(level, EVERY) - casts

export const readAloud: Trick = {
  step(run) {
    const pages = pagesOf(run)
    if (pages.answers === null || run.step < pages.answers) return
    pages.answers = null
    // Some have nothing to do just now, and then the next one has a try.
    let left = (Object.keys(spells) as SpellName[]).filter(
      (name) => name !== pages.read,
    )
    while (left.length > 0) {
      const name = pick(run, left)
      if (spells[name].cast(run)) {
        show(run, "readAloud", "answers", middleOf(run.hero))
        return
      }
      left = left.filter((other) => other !== name)
    }
  },
  hear(run, level) {
    const pages = pagesOf(run)
    for (const event of run.events) {
      if (event.type !== "spell" || event.deed !== "cast") continue
      pages.casts += 1
      pages.read = event.spell
      if (pages.casts < at(level, EVERY)) continue
      pages.casts = 0
      pages.answers = run.step + ANSWERS_AFTER
      show(run, "readAloud", "turns", middleOf(run.hero))
    }
  },
}
