import type { FolkName } from "@/src/sim/folk"
import type { Guest, Memory } from "@/src/sim/folk/folk"
import { createGuest } from "@/src/sim/folk/guests"
import { createMemory } from "@/src/sim/folk/memory"
import { type Input, UP_HEARS_STEPS } from "@/src/sim/input"
import { launch } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { play, playUntil, runIn } from "../play"

/** The hero stands beside whoever lives here. */
const PARLOR = `
####################
#..................#
#..................#
#..................#
#..................#
#.......@&.........#
####################
`
export const AWAY = 9

type Met = Readonly<{ run: Run; guest: Guest }>
type Options = Readonly<{
  /** What it knows of those who came before. */
  memory?: Partial<Memory>
  gold?: number
  seed?: number
  stats?: Partial<Stats>
  isHunted?: boolean
}>

/** A run in which the hero has just come up to one of the folk. */
export const meet = (
  name: FolkName,
  { memory, gold = 0, seed, stats, isHunted }: Options = {},
): Met => {
  const run = runIn(PARLOR, { seed, stats, isHunted })
  run.gold = gold
  if (memory) {
    run.folk.known[name] = { ...createMemory(), away: AWAY, ...memory }
  }
  const { x, y } = run.hero
  const guest = createGuest(run, name, { room: run.at, x: x + 60, y })
  run.folk.guests.push(guest)
  return { run, guest }
}

export const press = (run: Run, key: keyof Input) => {
  play(run, {}, 30)
  const events = play(run, { [key]: true }, 1)
  return [...events, ...play(run, {}, UP_HEARS_STEPS)]
}

/** All that it says until it wants an answer or is done, and what it offers. */
export const listen = (run: Run) => {
  const said: string[] = []
  if (!run.folk.talk) press(run, "up")
  while (run.folk.talk) {
    const { lines, at, choices } = run.folk.talk
    said.push(lines[at].text)
    if (at === lines.length - 1 && choices.length > 0) break
    press(run, "attack")
  }
  const offers = run.folk.talk?.choices.map(({ id }) => id) ?? []
  return { said, offers }
}

/** Hears it out and gives this answer. Tells what it says to that. */
export const answer = (run: Run, id: string) => {
  const { offers } = listen(run)
  const { talk } = run.folk
  if (!talk || !offers.includes(id)) throw new Error(`Nobody asks for ${id}`)
  while (talk.choices[talk.chosen].id !== id) press(run, "right")
  press(run, "attack")
  return run.folk.talk ? listen(run) : { said: [], offers: [] }
}

/** Ends the talk without an answer. */
export const walkOn = (run: Run) => {
  if (run.folk.talk) press(run, "down")
  playUntil(run, ({ hero }) => hero.isGrounded)
}

/** One more wave that a room still waits for. */
export const besieged = ({ foes }: Room): NonNullable<Room["siege"]> => ({
  state: "shut",
  gates: [],
  doors: [],
  count: 2,
  waves: [["candleback"]],
  hasLord: false,
  homes: foes.map((foe) => ({ ...foe })),
  coming: [],
  steps: 0,
  bars: [],
})

/** Something hits the hero. */
export const wound = (run: Run) => {
  const { hero } = run
  hero.safeSteps = 0
  const { x } = hero
  const y = hero.y - hero.height / 2
  const still = { gravity: 0, vx: 0, vy: 0, size: 20 }
  launch(run, { look: "bell", damage: 1, x, y, ...still })
  playUntil(run, ({ events }) => events.some((e) => e.type === "heroHurt"))
}
