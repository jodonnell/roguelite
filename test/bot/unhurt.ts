import type { IdeaName } from "@/src/sim/ideas"
import { withIdea } from "../sim/play"
import { enterRoom } from "@/src/sim/doors"
import type { FoeName } from "@/src/sim/foes"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { lordsOf, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { clone } from "./clone"

/*
 * Fights a boss with a hero that has no upgrades, and lets nothing touch it, to show
 * that this can be done. It thinks ahead with the rules of the game themselves, but
 * it can't see what is left to chance: it has other random numbers there.
 */

type Fight = Readonly<{
  hasWon: boolean
  /** How often it was hit after all. */
  hits: number
  seconds: number
}>

/** What may be done from now on. */
type Plan = Readonly<{
  way: -1 | 0 | 1
  turnsAt: number
  jumpFor: number
  attacksAt: number
  isDown: boolean
  casts: boolean
}>

const NEVER = 999
const THINKS_EVERY = 6
const LOOKS_AHEAD = 54
const LONGEST = 150 * STEPS_PER_SECOND

const STILL: Plan = {
  way: 0,
  turnsAt: NEVER,
  jumpFor: 0,
  attacksAt: NEVER,
  isDown: false,
  casts: false,
}
const PLANS: readonly Plan[] = ([-1, 0, 1] as const).flatMap((way) => {
  const plain = { ...STILL, way }
  const hop = { ...plain, jumpFor: 4 }
  const jump = { ...plain, jumpFor: NEVER }
  const turning = [plain, hop, jump].map((one) => ({ ...one, turnsAt: 14 }))
  return [
    plain,
    hop,
    jump,
    { ...plain, attacksAt: 0 },
    { ...plain, attacksAt: 10 },
    { ...plain, attacksAt: 0, isDown: true },
    { ...plain, casts: true },
    { ...hop, attacksAt: 12 },
    { ...jump, attacksAt: 2 },
    { ...jump, attacksAt: 12 },
    { ...jump, attacksAt: 16, isDown: true },
    ...(way === 0 ? [] : turning),
  ]
})

const inputOf = (plan: Plan, step: number): Input => {
  const way = step < plan.turnsAt ? plan.way : -plan.way
  const isAttacking = step >= plan.attacksAt && step < plan.attacksAt + 3
  return {
    ...NO_INPUT,
    left: way < 0,
    right: way > 0,
    jump: step < plan.jumpFor,
    attack: isAttacking,
    down: plan.isDown && isAttacking,
    spell: plan.casts && step < 3,
  }
}

/** The same fight once more, to try something in. */
const copyOf = (run: Run, random: number): Run => {
  const room = run.rooms[run.at]
  const rooms = [...run.rooms]
  rooms[run.at] = {
    ...room,
    foes: room.foes.map((foe) => ({
      ...foe,
      mind: foe.mind && { ...foe.mind },
    })),
    pieces: room.pieces.map((piece) => ({ ...piece })),
    fallen: [],
    loot: [],
  }
  return {
    ...run,
    // A gallop changes how fast it is.
    stats: { ...run.stats },
    random,
    rooms,
    // With all that its knack keeps.
    hero: clone(run.hero),
    shots: run.shots.map((shot) => ({ ...shot, struck: [...shot.struck] })),
    // What is only tried must neither answer a secret nor find a hidden room.
    hidden: clone(run.hidden),
    secrets: clone(run.secrets),
  }
}

/** What comes of a plan: to be hit is the worst, and the sooner the worse. */
const worthOf = (run: Run, plan: Plan, random: number): number => {
  const world = copyOf(run, random)
  const { health } = world.hero
  const [boss] = world.rooms[world.at].foes
  let dealt = 0
  for (let step = 0; step < LOOKS_AHEAD; step += 1) {
    const was = boss.health
    stepRun(world, inputOf(plan, step))
    // It thinks no longer of a blow that holds everything still.
    world.freeze = 0
    if (world.hero.health < health) return -1000 + step
    if (world.ending) return 1000 - step
    dealt += (was - boss.health) * (1 - step / 200)
  }
  const { hero } = world
  const right = hero.x - boss.x
  const down = hero.y - hero.height / 2 - (boss.y - boss.height / 2)
  return dealt - Math.hypot(right * 0.7, down) / 300
}

/** Walks in on a boss of this kind. */
export const walkIn = (boss: FoeName, hero: HeroName, seed: number): Run => {
  const lords = [...parts.keys()].flatMap((part) =>
    lordsOf(part).map((lord) => ({ part, lord })),
  )
  for (const { part, lord } of lords) {
    const run = startRun({
      random: seedRandom(seed),
      heir: { name: "Wren", hero, quirk: "storyteller" },
      stats: { ...heroes[hero].stats },
      color: 0,
      part,
      last: part,
      lord,
      // The first is easier until then.
      beaten: { [lord]: 1 },
    })
    const { castle, rooms } = run
    if (rooms[castle.boss].foes[0].kind !== boss) continue
    const [{ door }] = castle.rooms[castle.boss].exits
    enterRoom(run, castle.boss, door)
    return run
  }
  throw new Error(`No part of the castle has a ${boss}`)
}

/**
 * `see` is shown each step, for whoever wants to look on. The boss may have
 * thought of an idea.
 */
export const fightUnhurt = (
  boss: FoeName,
  hero: HeroName,
  seed: number,
  see: (run: Run, input: Input) => void = () => {},
  idea: IdeaName | null = null,
): Fight => {
  const run = walkIn(boss, hero, seed)
  withIdea(run, idea)
  const from = run.step
  const plans = PLANS.filter(({ casts }) => !casts || run.stats.fireflies > 0)
  let plan = STILL
  let since = 0
  let hits = 0
  let guess = seed
  while (!run.ending && run.step - from < LONGEST) {
    if (since % THINKS_EVERY === 0 && run.freeze === 0) {
      guess = (guess * 31 + 17) >>> 0
      let best = -Infinity
      for (const one of plans) {
        const worth = worthOf(run, one, guess)
        if (worth <= best) continue
        best = worth
        plan = one
      }
      since = 0
    }
    const { health } = run.hero
    const isStill = run.freeze > 0
    const input = inputOf(plan, since)
    stepRun(run, input)
    if (!isStill) since += 1
    if (run.hero.health < health) hits += 1
    see(run, input)
  }
  return {
    hasWon: run.ending === "won",
    hits,
    seconds: (run.step - from) / STEPS_PER_SECOND,
  }
}
