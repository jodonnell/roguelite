import type { Heir } from "@/src/sim/heirs"
import { learnedBy } from "@/src/sim/heirs"
import type { Ancestor, Legacy } from "@/src/sim/legacy"
import { scatterGold } from "@/src/sim/loot"
import { type Luck, NO_LUCK } from "@/src/sim/lucky/luck"
import { type Keeper, pick, seedRandom, shuffled } from "@/src/sim/random"
import { isLost } from "@/src/sim/remembered"
import type { Run } from "@/src/sim/state"
import { first } from "./first"
import { gold } from "./gold"
import { hat } from "./hat"
import { score } from "./score"
import type { Past, Sworn, Vow, VowKind } from "./vow"

/*
 * Nobody is sent into the castle any more: three step forward, and each promises one
 * thing. One chooses what is to be done, and who does it comes along with that.
 */

const vows = { hat, score, gold, first }

/** From numbers of its own, so that nothing else depends on what is drawn. */
const OWN_NUMBERS = 0x4a_75_0f

/** So many of the last runs tell what is usual, and at least so much is. */
const LATELY = 5
const LEAST_USUAL = 120
const carriedOf = (one: Ancestor) => (isLost(one) ? (one.lost ?? 0) : one.gold)
const usualOf = (family: readonly Ancestor[]): number => {
  const last = family.slice(-LATELY)
  const all = last.reduce((sum, one) => sum + carriedOf(one), 0)
  return Math.max(LEAST_USUAL, all / last.length)
}

/** So many of the last who have something to promise for may be the one. */
const OLDER = 4

/** So many promises, as different from each other as there are any. */
const choose = (keeper: Keeper, past: Past, count: number): Vow[] => {
  const offers: readonly (readonly Vow[])[] = [
    hat.offers(past),
    ...shuffled<readonly Vow[]>(keeper, [
      score.offers(past),
      gold.offers(past),
      first.offers(past),
    ]),
  ]
  // The last one is who everybody thinks of. After that, it is a matter of chance.
  const chosen = offers.flatMap((kind): Vow[] => {
    const [best] = kind
    if (!best) return []
    const isOld = "of" in best && !best.isLast
    return [isOld ? pick(keeper, kind.slice(0, OLDER)) : best]
  })
  const others = offers.flat().filter((one) => !chosen.includes(one))
  return [...chosen, ...others].slice(0, count)
}

/** Has each of those who could go promise something. The first ringer of all doesn't. */
export const withVows = (
  heirs: readonly Heir[],
  {
    random,
    family,
    deepest,
    wins,
  }: Pick<Legacy, "random" | "deepest" | "wins"> &
    Readonly<{ family: readonly Ancestor[] }>,
): Heir[] => {
  if (family.length === 0) return [...heirs]
  const keeper = { random: seedRandom(random ^ OWN_NUMBERS) }
  const past = { family, deepest, wins, usual: usualOf(family) }
  const all = choose(keeper, past, heirs.length)
  // Who is still learning a hero goes on with that one, to where it left off.
  const isLearning = learnedBy(family) !== null
  const given = isLearning
    ? [all[0], ...shuffled(keeper, all.slice(1))]
    : shuffled(keeper, all)
  return heirs.map((heir, i) => ({ ...heir, vow: given[i] }))
}

/** Whether the hat of the last one is where this promise has it, and on nobody else. */
const hasLastHat = (vow: Vow | undefined): boolean =>
  !!vow && "isLast" in vow && vow.isLast

/** What the lucky one still has, as this was promised: a hat is only in one place. */
export const luckBeside = (vow: Vow | undefined, luck: Luck): Luck =>
  hasLastHat(vow) ? NO_LUCK : luck

const kindOfVow = (vow: Vow) => vows[vow.kind] as VowKind<Vow>

/** Puts what this one has promised into the castle, or goes on with it in the next part. */
export const placeVow = (run: Run, luck: Luck, before?: Sworn | null) => {
  const { vow } = run.heir
  if (!vow) return
  const has = hasLastHat(vow) ? luck : NO_LUCK
  const hats = has.hats.length > 0 ? has.hats : "of" in vow ? [vow.of] : []
  const sworn: Sworn = before
    ? { ...before, place: null, foe: null }
    : {
        vow,
        isKept: false,
        hasEnough: false,
        keptAt: 0,
        place: null,
        foe: null,
        hats,
        gold: has.gold,
        due: has.gold,
      }
  run.vow = sworn
  if (sworn.isKept) return
  const keeper = { random: (run.random ^ OWN_NUMBERS) >>> 0 }
  kindOfVow(vow).lay?.(run, sworn, vow, keeper)
}

const BURST = { most: 30, force: 1.1, isLuckys: true } as const
const FREEZE = 14

/** Where it was kept: at the hat, or where the one fell that had it on. */
const placeOf = ({ hero }: Run, { place }: Sworn) =>
  place ?? { x: hero.x, y: hero.y - hero.height }

export const stepVow = (run: Run) => {
  const { vow: sworn } = run
  if (!sworn || sworn.isKept) return
  const { vow, hasEnough } = sworn
  const isKept = kindOfVow(vow).isKept(run, sworn, vow)
  const { x, y } = placeOf(run, sworn)
  if (sworn.hasEnough && !hasEnough && !isKept)
    run.events.push({ type: "vow", what: "enough", x, y, gold: vow.pays })
  if (!isKept) return
  Object.assign(sworn, { isKept, keptAt: run.step, place: null, foe: null })
  if (sworn.gold > 0) scatterGold(run, sworn.gold, x, y - 20, BURST)
  sworn.gold = 0
  if (!run.ending) run.freeze = Math.max(run.freeze, FREEZE)
  run.events.push({ type: "vow", what: "kept", x, y, gold: vow.pays })
}

/** What a promise has brought home already, whatever becomes of who gave it. */
export const paidBy = ({ vow }: Pick<Run, "vow">): number =>
  vow?.isKept ? vow.vow.pays : 0

/** What is remembered of who gave one: see `Ancestor`. */
export const keptIn = (
  run: Run,
): Pick<Ancestor, "hasKept" | "paid" | "hats"> => {
  const { vow, lucky } = run
  const hats = [
    ...(vow?.isKept ? vow.hats : []),
    ...(lucky?.mood === "beaten" ? lucky.hats : []),
  ].map(({ name }) => name)
  return {
    ...(vow?.isKept && { hasKept: true, paid: paidBy(run) }),
    ...(hats.length > 0 && { hats }),
  }
}
