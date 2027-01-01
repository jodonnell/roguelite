import type { Feller } from "@/src/sim/feller"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { isLuckyOne } from "./lucky"

/*
 * What the lucky one has from those before: whoever felled the last heir struts about
 * in the next castle with its hat on, and with half of the gold that was lost.
 */

export type Hat = Readonly<{ hero: HeroName; name: string }>

/** It is never changed in place. */
export type Luck = Readonly<{
  /** Who it is, or null if there is nobody. */
  kind: FoeName | null
  /** Whose hats it has on, the newest last and on top. */
  hats: readonly Hat[]
  gold: number
  /** It didn't do it: it only stood nearby. */
  isClaim: boolean
}>

export const NO_LUCK: Luck = { kind: null, hats: [], gold: 0, isClaim: false }

/** More hats than this nobody can wear. */
export const MOST_HATS = 3
/** So much of what was lost it has found. The rest has rolled into the cracks. */
const FINDS = 0.5
/** It has at least this, or it wouldn't be worth the way. */
const LEAST_GOLD = 30

const canBe = (kind: FoeName): boolean => {
  const { isBoss, byCandle } = kindOf(kind)
  return !isBoss && !byCandle && !isHunter({ kind })
}

type Deed = Readonly<{ kind: FoeName; isClaim: boolean; isSame: boolean }>

/** The nearest of those who stood by says that it was them. */
const claimOf = ({ rooms, at, hero }: Run): Deed | null => {
  const far = ({ x, y }: Foe) => Math.hypot(x - hero.x, y - hero.y)
  const [foe] = rooms[at].foes
    .filter((one) => canBe(one.kind))
    .toSorted((a, b) => far(a) - far(b))
  return foe ? { kind: foe.kind, isClaim: true, isSame: isLuckyOne(foe) } : null
}

/** Who boasts of this, if anybody does. Nobody would dare to take it from a lord. */
const deedOf = (run: Run, feller: Feller | null): Deed | null => {
  if (feller?.type !== "foe") return claimOf(run)
  const { kind, isLucky } = feller
  return canBe(kind) ? { kind, isClaim: false, isSame: !!isLucky } : null
}

/** What the lucky one of this run still has, if nobody got it back. */
export const luckOf = ({ lucky }: Pick<Run, "lucky">): Luck => {
  if (!lucky || lucky.mood === "beaten") return NO_LUCK
  const { foe, hats, gold, isClaim } = lucky
  return { kind: foe.kind, hats, gold, isClaim }
}

/** Who the lucky one is for the next heir, now that this run is over. */
export const luckAfter = (run: Run): Luck => {
  const old = luckOf(run)
  if (run.ending !== "fallen") return old
  // That one has it all, and by rules of its own.
  const { felledBy, heir } = run
  if (felledBy?.type === "foe" && isHunter(felledBy)) return NO_LUCK
  const deed = deedOf(run, felledBy)
  if (!deed) return old
  const { kind, isClaim, isSame } = deed
  const lost = run.gold * FINDS
  const hat: Hat = { hero: heir.hero, name: heir.name }
  return {
    kind,
    isClaim,
    hats: isSame ? [...old.hats, hat].slice(-MOST_HATS) : [hat],
    gold: Math.max(
      LEAST_GOLD,
      Math.round(lost + old.gold * (isSame ? 1 : FINDS)),
    ),
  }
}
