import type { Foe } from "@/src/sim/foes/foe"
import { TURN_STEPS } from "@/src/sim/foes/ropeShape"
import type { HeroName } from "@/src/sim/heroes"
import { heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { IdeaName } from "@/src/sim/ideas"
import { draw, type Keeper } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { atBoss } from "../play"
import { clone } from "@/test/bot/clone"

/*
 * Plays the fight with the pair. It tries out a few things that a player might do
 * next, in copies of the fight, and does the best of them. It looks less far ahead
 * than the shortest wind-up and strike take, so it can't know an attack that hasn't
 * begun to be seen.
 */

/** Looking ahead: a jump and a bit, so that it isn't caught as it lands. */
const LOOKS_AHEAD = 46
/** After so many steps it looks again whether what it does is still safe. */
const LOOKS_EVERY = 4
/** It weighs all that it could do after so many, or as soon as it isn't: that is slow. */
const HOLDS = 12
/** A hit counts as much as so much damage. */
const MINDS_HITS = 1000
/** The witch takes longest: she plants no flowers here, and gathers no light. */
const MOST_STEPS = 60 * 330

type Plan = Readonly<{
  way: number
  after: number
  turnAt: number
  jumpFor: number
  attackAt: number
  dashAt: number
  spellFor: number
}>
const NEVER = 1000

const plansOf = (tries: (way: number) => Partial<Plan>[]): readonly Plan[] =>
  [1, -1, 0].flatMap((way) =>
    tries(way).map((plan) => ({
      after: way,
      turnAt: NEVER,
      jumpFor: 0,
      attackAt: NEVER,
      dashAt: NEVER,
      spellFor: 0,
      way,
      ...plan,
    })),
  )

const PLANS = plansOf((way) => [
  { way },
  { way, attackAt: 1 },
  { way, after: 0, turnAt: 10 },
  { way, jumpFor: 7 },
  { way, jumpFor: 22 },
  { way, jumpFor: 22, attackAt: 10 },
  { way, after: -way, turnAt: 18, jumpFor: 22 },
  { way, after: 0, turnAt: 14, jumpFor: 12 },
])
/** All that the war horse does well it does at a gallop. */
const RIDES = plansOf((way) => [
  { way, spellFor: 30 },
  { way, spellFor: 60, jumpFor: 22 },
  { way, dashAt: 1 },
  { way, dashAt: 1, after: -way, turnAt: 2 },
])

const inputOf = (plan: Plan, step: number, canCast: boolean): Input => {
  const way = step < plan.turnAt ? plan.way : plan.after
  return {
    ...NO_INPUT,
    left: way < 0,
    right: way > 0,
    jump: step > 0 && step <= plan.jumpFor,
    attack: step === plan.attackAt,
    // Fireflies go out whenever they have rested.
    spell: (canCast && step % 2 === 1) || step < plan.spellFor,
    dash: step === plan.dashAt,
  }
}

const copy = (run: Run): Run => ({
  ...run,
  // A gallop changes how fast it is.
  stats: { ...run.stats },
  // With all that its knack keeps.
  hero: clone(run.hero),
  shots: run.shots.map((shot) => ({ ...shot, struck: [...shot.struck] })),
  rooms: run.rooms.map((room, i) =>
    i === run.at
      ? {
          ...room,
          fallen: [...room.fallen],
          loot: [],
          foes: room.foes.map((foe) => ({ ...foe })),
        }
      : { ...room },
  ),
  events: [],
})

/**
 * The rope is skipped by its beat, as by anybody, and not by weighing up what could be.
 * Tells whether to jump now.
 */
const SKIPS_BEFORE = 14
const skips = (run: Run, late: number): boolean | null => {
  const him = foesOf(run).find(({ kind }) => kind === "huffkin")
  if (him?.attack !== "rope" || him.mood !== "strike") return null
  const turn = him.aimY || TURN_STEPS
  const left = turn - (him.moodSteps % turn) + late
  return left <= SKIPS_BEFORE && left > SKIPS_BEFORE - 9
}

/** One that falls is worth more than its health, as the other takes heart. */
const FELLED = 500
const healthOf = (foes: readonly Foe[]) =>
  foes.reduce((sum, { health }) => sum + health + FELLED, 0)
const foesOf = (run: Run) => run.rooms[run.at].foes

/** How good it is to be there: near one that can be hit, and not in a corner. */
const placeWorth = (run: Run): number => {
  const { hero, stats, ending } = run
  if (ending) return MINDS_HITS / 2
  // The witch hits from afar, and only pushes who is near.
  const isCaster = stats.ownAttack === "foxglove"
  const reach = stats.reach * (isCaster ? 3.5 : 1)
  const far = Math.min(
    ...foesOf(run).map(({ x, mood }) => {
      const away = Math.abs(x - hero.x)
      // It keeps its distance from one that may begin something.
      const isTooNear = isCaster && away < stats.reach * 1.4
      if (mood === "rest" && !isTooNear) return Math.max(0, away - reach * 0.6)
      // It can't be hurt now, but soon.
      return 200 + Math.abs(away - reach * 1.1) * 0.5
    }),
  )
  // Anybody sees where it is dry, long before the rain gets there.
  const him = foesOf(run).find(({ kind }) => kind === "huffkin")
  const isRaining = him?.attack === "umbrella" && him.mood !== "rest"
  if (him && isRaining) return -Math.max(0, Math.abs(him.x - hero.x) - 90)
  const middle = Math.abs(hero.x - 960)
  return -far * 0.05 - Math.max(0, middle - 600) * 0.02
}

/** `from` is for how many steps it has done this already. */
const worthOf = (
  run: Run,
  plan: Plan,
  from: number,
  canCast: boolean,
): number => {
  const tried = copy(run)
  const { health } = tried.hero
  const before = healthOf(foesOf(tried))
  let worth = 0
  for (let step = 0; step < LOOKS_AHEAD; step += 1) {
    stepRun(tried, inputOf(plan, from + step, canCast))
    if (tried.hero.health < health) {
      return worth - MINDS_HITS - (LOOKS_AHEAD - step)
    }
    if (tried.freeze > 0) step -= 1
    if (tried.ending) break
  }
  worth += before - healthOf(foesOf(tried))
  return worth + placeWorth(tried)
}

export type Fight = Readonly<{
  hero: HeroName
  seed: number
  isWon: boolean
  hits: number
  seconds: number
  /** Which attacks it saw. */
  attacks: ReadonlySet<string>
}>

/**
 * `slips` is the part of what it does that it does without thinking, and `left` the
 * part of their health that the pair begins with.
 */
export const playFight = (
  hero: HeroName,
  seed: number,
  slips = 0,
  left = 1,
  onStep: (run: Run, input: Input) => void = () => {},
  idea: IdeaName | null = null,
): Fight => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const { stats } = heroes[hero]
  const run = atBoss("organLoft", { heir, stats, seed })
  run.idea = idea
  if (slips > 0) run.hero.health = NEVER * 10
  for (const foe of foesOf(run)) foe.health *= left
  const keeper: Keeper = { random: seed }
  const canCast = stats.fireflies > 0
  const plans = hero === "warhorse" ? [...PLANS, ...RIDES] : PLANS
  const attacks = new Set<string>()
  let hits = 0
  let steps = 0
  let plan = PLANS[0]
  let held = 0
  let late = 0
  let sinceThought = HOLDS
  while (!run.ending && steps < MOST_STEPS) {
    if (sinceThought % LOOKS_EVERY === 0 && run.freeze === 0) {
      const isSlip = slips > 0 && draw(keeper, 1000) < slips * 1000
      const judge = (one: Plan, from: number) =>
        isSlip ? draw(keeper, 100) : worthOf(run, one, from, canCast)
      let best = judge(plan, held)
      const weighsAll = sinceThought >= HOLDS || best < -MINDS_HITS / 2
      if (weighsAll) sinceThought = 0
      for (const one of weighsAll ? plans : []) {
        const worth = judge(one, 0)
        if (worth <= best) continue
        best = worth
        plan = one
        held = 0
      }
    }
    const { health } = run.hero
    const isFrozen = run.freeze > 0
    const jump = skips(run, late)
    if (jump === null || (!jump && run.step % 40 === 0)) {
      // One slip in the beat is enough to be tripped up.
      late = draw(keeper, 1000) < slips * 1000 ? SKIPS_BEFORE : 0
    }
    const input =
      jump === null ? inputOf(plan, held, canCast) : { ...NO_INPUT, jump }
    stepRun(run, input)
    if (!isFrozen) {
      held += 1
      sinceThought += 1
    }
    steps += 1
    if (run.hero.health < health) hits += 1
    for (const { mood, attack } of foesOf(run)) {
      if (mood === "strike") attacks.add(attack)
    }
    onStep(run, input)
  }
  const isWon = run.ending === "won"
  return { hero, seed, isWon, hits, seconds: steps / 60, attacks }
}
