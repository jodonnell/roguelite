import type { Legacy } from "@/src/sim/legacy"
import type { Screen } from "@/src/session/game"
import type { PageNote } from "./replay"

/*
 * What was done between two runs: a line for each page that was seen.
 */

type Page = Exclude<Screen, { name: "run" }>

/** All that gold or a choice changes on these pages, by where it is kept. */
const thingsOf = ({ levels, lit, gear, arms }: Legacy) => {
  const { has, outfit } = gear
  const things = new Map<string, string>()
  const put = (what: string, all: object) => {
    for (const [name, value] of Object.entries(all)) {
      things.set(`${what} ${name}`, String(value))
    }
  }
  put("upgrade", levels)
  put("candle", Object.fromEntries(lit.map((name) => [name, "lit"])))
  put("made", has)
  put("wears", outfit)
  put("made", Object.fromEntries(arms.has.map((name) => [name, "weapon"])))
  put("wields", arms.held)
  return things
}

const changesIn = (
  before: ReadonlyMap<string, string>,
  after: ReadonlyMap<string, string>,
): string[] =>
  [...new Set([...before.keys(), ...after.keys()])]
    .filter((what) => before.get(what) !== after.get(what))
    .map((what) => `${what}: ${after.get(what) ?? "no more"}`)

const choiceOn = (page: Page): string | undefined => {
  switch (page.name) {
    case "ringers": {
      const [chosen, ...others] = [
        page.ringers[page.chosen],
        ...page.ringers.filter((_, i) => i !== page.chosen),
      ].map(({ hero, quirk }) => `${hero} (${quirk})`)
      return `${chosen}, not ${others.join(" or ")}`
    }
    case "upgrades":
    case "gate":
    case "wardrobe":
    case "chronicle":
      return page.chosen
    default:
      return undefined
  }
}

/** More pages than this between two runs tell nothing new. */
const MOST = 60

export const createPageNotes = () => {
  let done: PageNote[] = []
  let now: {
    page: Page
    steps: number
    gold: number
    things: ReadonlyMap<string, string>
  } | null = null

  const close = (legacy: Legacy) => {
    if (!now) return
    const { page, steps, gold, things } = now
    now = null
    const bought = changesIn(things, thingsOf(legacy))
    const refused = "refusals" in page ? page.refusals : 0
    const chose = choiceOn(page)
    done.push({
      page: page.name,
      steps,
      ...(chose !== undefined && { chose }),
      ...(bought.length > 0 && { bought }),
      ...(gold !== legacy.gold && { gold: [gold, legacy.gold] as const }),
      ...(refused > 0 && { refused }),
    })
    done = done.slice(-MOST)
  }
  const isSamePage = (page: Page) =>
    now !== null &&
    (now.page === page ||
      // The title is made anew for each visit, and is no other page by that.
      (now.page.name === "title" && page.name === "title"))

  return {
    /** Called in every step with the page that is seen. Tells if it is another one. */
    sees(page: Page, legacy: Legacy): boolean {
      if (now && isSamePage(page)) {
        now.steps += 1
        return false
      }
      close(legacy)
      const { gold } = legacy
      now = { page, steps: 1, gold, things: thingsOf(legacy) }
      return true
    },
    /** Called as a run begins. */
    leave: close,
    soFar: (): readonly PageNote[] => [...done],
    /** All since the last run, which are then forgotten. */
    take(): readonly PageNote[] {
      const all = done
      done = []
      return all
    },
  }
}
