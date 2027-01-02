import type { Screen } from "@/src/session/game"
import type { createPagePainter } from "./painter"
import type { PlateName } from "./plates"
import type { TitleName } from "./titles/asked"

/*
 * Which pages may be turned to next: those are painted first, and the last page stays for
 * the moment that it takes if somebody is faster. So nobody sees a page without its glass.
 */

export type PageName =
  | Exclude<Screen["name"], "run">
  | "pause"
  | "homecoming"
  | "passage"
  | "cards"
  | "options"
  | "bindings"
  | "debug"
  | "monsters"

/**
 * What each page can lead to, the likeliest first. All others needn't be on the graphics
 * card, and are painted later.
 */
export const NEXT: Readonly<
  Record<PageName | "ending run", readonly PageName[]>
> = {
  title: ["heirs", "opening", "options", "daily", "chronicle"],
  opening: [],
  heirs: ["title", "upgrades"],
  upgrades: ["gate", "wardrobe"],
  wardrobe: ["upgrades"],
  gate: ["upgrades"],
  summary: ["heirs"],
  chronicle: ["title"],
  daily: ["title"],
  belfry: ["homecoming"],
  homecoming: ["ending", "summary"],
  ending: ["summary"],
  pause: ["options"],
  options: ["bindings", "debug"],
  bindings: ["options"],
  debug: ["options", "monsters"],
  monsters: ["debug"],
  cards: [],
  passage: [],
  "ending run": ["summary", "belfry", "homecoming", "daily"],
}
/** These come up in the middle of a run, and at once. */
export const AT_HAND: readonly PageName[] = ["pause", "cards"]

/** These and all others, the nearest first. */
const inOrder = (first: readonly PageName[]): readonly PageName[] => {
  const found = new Set(first)
  const last = [...AT_HAND, "passage", ...NEXT["ending run"]] as const
  for (const more of [[], last]) {
    for (const name of more) found.add(name)
    // What is added meanwhile is gone through too.
    for (const name of found) for (const next of NEXT[name]) found.add(next)
  }
  return [...found]
}

/** So long at most the last page stays for one that isn't painted yet. */
export const LONGEST_HELD_MS = 2500

export const createUpcoming = (
  painter: ReturnType<typeof createPagePainter>,
  hasFamily: boolean,
  title: TitleName,
  now: () => number = () => performance.now(),
) => {
  /** The debug pages have no glass of their own, and nobody hears the opening twice. */
  const platesOf = (names: readonly PageName[]): readonly PlateName[] =>
    names.flatMap((name) => {
      if (name === "debug" || name === "monsters") return []
      if (name === "opening" && hasFamily) return []
      return name === "title" ? title : name
    })
  const onTheWay = hasFamily
    ? (["heirs", "upgrades"] as const)
    : (["opening"] as const)
  let isAllBegun = false
  let held: Readonly<{ name: PageName; since: number }> | null = null

  return {
    /**
     * Has the page painted that is `wanted`, then what it leads to, what else may come
     * `next`, and then the rest. Whoever looks at the title may do so for long, so only
     * what everybody passes on the way to a run is urgent there.
     */
    paint(next: readonly PageName[], wanted: PageName | null) {
      if (isAllBegun) return
      const leadsTo = wanted ? NEXT[wanted] : next
      const near = wanted === "title" ? onTheWay : leadsTo
      const urgent: readonly PageName[] = wanted ? [wanted, ...near] : near
      const names = platesOf(inOrder([...urgent, ...leadsTo, ...next]))
      isAllBegun = !painter.want(names, platesOf(urgent))
    },
    /** Whether the page that is seen stays for now. The title itself is never waited for. */
    isHeld(current: PageName | null, wanted: PageName | null): boolean {
      const [plate] =
        wanted && wanted !== current && wanted !== "title"
          ? platesOf([wanted])
          : []
      if (!wanted || !plate || !painter.isToCome(plate)) {
        held = null
        return false
      }
      if (held?.name !== wanted) held = { name: wanted, since: now() }
      return now() - held.since < LONGEST_HELD_MS
    },
  }
}
