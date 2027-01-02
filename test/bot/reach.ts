import { crowned } from "@/src/sim/champions/court"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { stepRun } from "@/src/sim/run"
import { highReach } from "@/src/sim/strike"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { runIn } from "../sim/play"

/*
 * Hands that only go after one foe: they run to it, jump if it is over them, and strike.
 * They never dodge, and nothing hurts them. So what keeps them off is the foe alone.
 */

const WIDE = 64
const HIGH = 17
const HALL = [
  "#".repeat(WIDE),
  ...Array.from({ length: HIGH - 1 }, () => `#${".".repeat(WIDE - 2)}#`),
  `#${".".repeat(20)}@${".".repeat(WIDE - 23)}#`,
  "#".repeat(WIDE),
].join("\n")
const AWAY = 7 * CELL
/** A flying one has its place so high over the floor. */
const UP = 5 * CELL
/** And one that can't come down, about as low as in the rooms. */
const HANGS = 2.5 * CELL
const LONGEST = 60 * STEPS_PER_SECOND
/** A swing begun from so much further off gets there too. */
const A_STEP = 40
const JUMP_HIGH = 4 * CELL
const PRESSES_EVERY = 8

/** How far over it, and aside, something is that a hero goes after. */
const wayTo = ({ hero }: Run, { x, y, height }: Foe) => ({
  aside: x - hero.x,
  over: hero.y - hero.height - y,
  under: y - height - hero.y,
})

/** Whether a blow from here could hit it, maybe after a jump. */
const canReach = (run: Run, foe: Foe): boolean => {
  const { aside, over } = wayTo(run, foe)
  const { reach, over: swingsOver } = run.stats
  const near = reach + foe.width / 2 + A_STEP
  const high = swingsOver + (run.hero.isGrounded ? JUMP_HIGH : 0)
  return Math.abs(aside) < near && over < high
}

/** What such hands press. */
export const chase = (run: Run, foe: Foe): Input => {
  const { aside, over } = wayTo(run, foe)
  const { hero, stats, step } = run
  // The tip of a rapier hits, and not its edge.
  const near = run.heir.hero === "grandmother" ? stats.reach * 0.6 : 40
  const turns = step % 24 < 2
  const at = turns ? 0 : near
  const isNear = Math.abs(aside) < stats.reach + foe.width / 2 + A_STEP
  const isOver = over > stats.over - 10
  // Who is right over it is struck from where it stands.
  const up = highReach(stats) - hero.height / 2
  const isUnder = Math.abs(aside) < foe.width / 2 + 40 && over < up
  const jumps = isNear && isOver && !isUnder && over < stats.over + JUMP_HIGH
  return {
    ...NO_INPUT,
    left: aside < -at,
    right: aside > at,
    jump: jumps && (hero.isGrounded ? step % 4 < 2 : true),
    attack:
      isNear &&
      !(isOver && !isUnder && hero.isGrounded) &&
      step % PRESSES_EVERY === 0,
    up: isOver && isUnder,
  }
}

export type Chase = Readonly<{
  foe: FoeName
  hero: HeroName
  seed: number
  isCrowned?: boolean
}>

/** For how many seconds one holds out, out of reach on end, and in all. */
export const chaseDown = ({ foe: kind, hero, seed, isCrowned }: Chase) => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = runIn(HALL, { heir, stats: heroes[hero].stats })
  run.random = seed
  run.hunter = null
  const room = run.rooms[run.at]
  const { flies, hangs }: FoeKind = foes[kind]
  const up = hangs ? HANGS : flies ? UP : 0
  const plain = createFoe(kind, 50, run.hero.x + AWAY, run.hero.y - up)
  const foe = isCrowned ? crowned(plain, room, []) : plain
  if (!foe) return null
  room.foes = [foe]
  let steps = 0
  let out = 0
  let onEnd = 0
  let longest = 0
  for (; steps < LONGEST; steps += 1) {
    // One that parts in two is two to go after.
    const [left] = room.foes.includes(foe) ? [foe] : room.foes
    if (!left) break
    run.hero.health = run.stats.health
    run.hero.safeSteps = 9
    stepRun(run, chase(run, left))
    onEnd = canReach(run, left) ? 0 : onEnd + 1
    if (onEnd > 0) out += 1
    longest = Math.max(longest, onEnd)
  }
  const inSeconds = (count: number) => count / STEPS_PER_SECOND
  return {
    seconds: inSeconds(steps),
    out: inSeconds(out),
    longest: inSeconds(longest),
  }
}
