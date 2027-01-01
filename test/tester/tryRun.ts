import { setNames } from "@/src/sim/gear"
import { TIERS } from "@/src/sim/gear/tiers"
import { freshSpell } from "@/src/sim/conjure"
import { candleNames } from "@/src/sim/candles"
import { onward } from "@/src/sim/descent"
import { enterRoom } from "@/src/sim/doors"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { folk } from "@/src/sim/folk"
import type { Known } from "@/src/sim/folk/folk"
import { createMemory } from "@/src/sim/folk/memory"
import { type FoeName, foes } from "@/src/sim/foes"
import { arrive } from "@/src/sim/hidden/goIn"
import { createLore, TOYS } from "@/src/sim/hidden/lore"
import { type Hoard, NO_HOARD, takeFrom } from "@/src/sim/hunter/hoard"
import type { Input } from "@/src/sim/input"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { LAST_PART, parts } from "@/src/sim/parts"
import { draw, pick, seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { type SpellName, spells } from "@/src/sim/spells"
import type { Stats } from "@/src/sim/stats"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { someOf } from "@/test/sim/gear/dress"
import { beatenBy, luckBy, rememberedBy, vowBy, weaponBy } from "./before"
import { HANDS, type HandsName } from "./hands"
import { watchAll } from "./onwards"
import type { Trouble } from "./watch"

/** All that a run comes from. The same gives the same run. */
type Trial = Readonly<{ seed: number; hands: HandsName; steps: number }>

export type Tried = Readonly<{
  run: Run
  heir: Heir
  levels: Levels
  troubles: readonly Trouble[]
  inputs: readonly Input[]
}>

/** Somebody new lives in the castle, or one whose tale ends now, or all are at supper. */
const knownBy = (seed: number): Known => {
  const toTell = [undefined, 1, 0][seed % 3]
  if (toTell === undefined) return {}
  const all = Object.entries(folk).map(([name, { tale }]) => {
    const chapter = tale.length - toTell
    return [name, { ...createMemory(), met: 1, away: 1, deeds: 9, chapter }]
  })
  return Object.fromEntries(all)
}

/** Some family is at its first castles, where not everything is met yet. */
const goneBy = (seed: number) => (seed % 6 === 5 ? seed % 13 : undefined)

/** What the hunter has of a family, and how much it has learned from it. */
const hoardBy = (seed: number): Hoard =>
  (Object.keys(heroes) as HeroName[])
    .slice(0, 1 + (seed % 7))
    .map((hero, i) => ({ hero, name: `Heir ${i}`, gold: 40 * i }))
    .reduce(takeFrom, NO_HOARD)

/** Has the hero begin in a hidden room, as if it had just gone in. */
const hide = (run: Run, seed: number) => {
  const { ways } = run.hidden
  if (ways.length > 0) arrive(run, ways[seed % ways.length])
}

/** For how long a run is stepped on after its end, as the game does. */
const AFTER_END = 260

const foeNames = Object.keys(foes) as FoeName[]

const levelsFor = (keeper: { random: number }): Levels => {
  const share = draw(keeper, 5)
  const levels: Levels = {}
  for (const name of Object.keys(upgrades) as UpgradeName[]) {
    // Some upgrades have no last level.
    const most = Math.min(upgrades[name].levels, 12)
    // Some have none of them, some have all, and most have a few.
    levels[name] = share === 0 ? 0 : share === 4 ? most : draw(keeper, most + 1)
  }
  return levels
}

/** Has the hero begin with whoever lives in the last room, if anybody does. */
const visit = (run: Run) => {
  const [guest] = run.folk.guests
  if (!guest) return
  enterRoom(run, guest.room, run.castle.rooms[guest.room].exits[0].door)
}

export const begin = ({ seed, hands }: Pick<Trial, "seed" | "hands">) => {
  const keeper = { random: seedRandom(seed) }
  const heroNames = Object.keys(heroes) as HeroName[]
  // Every part of the castle has its turn.
  const part = Math.floor(seed / 2) % parts.length
  const vow = vowBy(seed, part)
  const heir: Heir = {
    ...(vow && { vow }),
    name: `Heir ${seed}`,
    hero: heroNames[seed % heroNames.length],
    quirk: pick(keeper, Object.keys(quirks) as QuirkName[]),
  }
  const levels = levelsFor(keeper)
  // It isn't here to win, but to see all of the castle.
  const isSturdy = hands === "wandering" && draw(keeper, 3) > 0
  const random = draw(keeper, 2 ** 32)
  // Most wear a set, and some all of it.
  const sets = [null, ...setNames]
  const set = sets[seed % sets.length]
  const worn = set ? someOf(set, 3 + (seed % 2), seed % TIERS.length) : {}
  const weapon = weaponBy(seed, heir.hero)
  // Each has a spell from the start as well, and may find others.
  const spell = pick(keeper, Object.keys(spells) as SpellName[])
  // Half of them have another in the pocket.
  const second = Object.keys(spells) as SpellName[]
  const pocket = seed % 2 === 0 ? second[seed % second.length] : spell
  // Half of the castles have candles at the gate, each more often than not.
  const isLit = draw(keeper, 2) === 0
  const candles = candleNames.filter(() => isLit && draw(keeper, 5) < 3)
  // The boss is far away, so some go straight to it.
  const isAtBoss = hands !== "expert" && seed % 4 === 0

  /** The stats are made anew now and then. */
  let known: Stats | null = null
  const toughen = (run: Run) => {
    if (!isSturdy || run.stats === known) return
    // What the folk have given it since then isn't lost with them.
    run.stats.health = known?.health ?? 5000
    run.stats.damage *= 3
    if (!known) run.hero.health = run.stats.health
    known = run.stats
  }
  const start = () => {
    known = null
    const stats = statsOf(heir, levels, { weapon, worn })
    const run = startRun({
      random,
      heir,
      levels,
      stats,
      color: 0,
      part,
      // Some go on from one part into the next.
      last: seed % 4 < 2 ? LAST_PART : part,
      hoard: seed % 3 === 1 ? hoardBy(seed) : undefined,
      candles,
      weapon,
      beaten: beatenBy(Math.floor(seed / 2)),
      luck: luckBy(seed),
      remembered: rememberedBy(seed),
      gear: { worn, known: {} },
      known: knownBy(seed),
      lore: { ...createLore(), small: TOYS[seed % TOYS.length] },
      // Some begin in the small house.
      isBySmallDoor: seed % 5 === 0,
      gone: goneBy(seed),
      left: {
        hasWon: seed % 3 === 0,
        grudges: foeNames.slice(seed % foeNames.length).slice(0, 3),
      },
    })
    // Some play with slower foes that do less harm.
    if (seed % 7 === 3) run.help = { harm: 0.6, pace: 0.7 }
    const { rooms, boss } = run.castle
    const [{ door }] = rooms[boss].exits
    if (isAtBoss) enterRoom(run, boss, door)
    else if (seed % 9 === 2) hide(run, seed)
    else if (seed % 2) visit(run)
    // If it is on a lectern already, that stands empty.
    const isHeld = (name: SpellName) => name === spell || name === pocket
    run.unread = run.unread.filter((other) => !isHeld(other))
    for (const { lecterns } of run.rooms) {
      for (const one of lecterns)
        if (one.held && isHeld(one.held.name)) one.held = null
    }
    run.spell = freshSpell(spell)
    if (pocket !== spell) run.pocket = freshSpell(pocket)
    toughen(run)
    return run
  }
  const step = (run: Run, input: Input) => {
    const { health } = run.hero
    stepRun(run, input)
    // A foe that falls just then heals it to what is real.
    if (isSturdy && run.stats !== known) run.hero.health = health
    toughen(run)
  }
  /** Another part is another run, with the same stats, if it has got there. */
  const goOn = (run: Run) => {
    const next = onward(run)
    if (next !== run && known) known = next.stats
    return next
  }
  return { heir, levels, keeper, start, step, goOn }
}

/** Plays one run, and tells of all that is wrong with it. */
export const tryRun = ({ seed, hands: name, steps }: Trial): Tried => {
  const { heir, levels, keeper, start, step, goOn } = begin({
    seed,
    hands: name,
  })
  let run = start()
  let hands = HANDS[name](keeper, run)
  const watcher = watchAll(run)
  const inputs: Input[] = []
  while (inputs.length < steps && run.endingSteps < AFTER_END) {
    const input = hands(run)
    inputs.push(input)
    step(run, input)
    watcher.look()
    const next = goOn(run)
    if (next === run) continue
    watcher.goOn(next)
    run = next
    hands = HANDS[name](keeper, run)
  }
  return { run, heir, levels, troubles: watcher.troubles(), inputs }
}

/** Plays a run again with the same buttons, and tells whether it is the same. */
export const isRepeatable = (trial: Trial, { run, inputs }: Tried): boolean => {
  const { start, step, goOn } = begin(trial)
  let again = start()
  for (const input of inputs) {
    step(again, input)
    again = goOn(again)
  }
  return JSON.stringify(again) === JSON.stringify(run)
}
