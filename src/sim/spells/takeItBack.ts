import { atan2Of } from "@/src/sim/angles"
import { foeWith } from "@/src/sim/foes/foe"
import { boxOf } from "@/src/sim/body"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  heldNamed,
  isMet,
  placesOf,
  type Spell,
  tell,
} from "./spell"

const SIZE = 40
/** The splinters hang in the air for so long, and are all there until then. */
export const LASTS = 100
export const WHOLE_STEPS = 40
/** What the splinters mend at once. The rest comes once the bolt has hit. */
const AT_ONCE = 0.5
/** What comes back to the foe, as a part of what the hero has lost. */
const RETURNED = 1.6
const BOLT_SPEED = 24
const BOLT_LASTS = 120
/** They fly back into the hero, which is only to be seen. */
export const MENDING_STEPS = 14
const MENDING_PULL = 0.3

/** How much of the harm can still be taken back. */
const partLeft = (age: number) =>
  Math.max(0, Math.min(1, (LASTS - age) / (LASTS - WHOLE_STEPS)))

/** With every cast the mirror cracks, and shows only half as much the next time. */
const cracksOf = (run: Run) => heldNamed(run, "takeItBack")?.cracks ?? 0

const splintersOf = ({ conjured }: Run) =>
  conjured.find(({ look }) => look === "splinters")

const nearestTo = (run: Run, { x, y }: Conjured) => {
  const awayOf = (foe: { x: number; y: number }) =>
    Math.hypot(foe.x - x, foe.y - y)
  return foesHere(run).toSorted((a, b) => awayOf(a) - awayOf(b))[0]
}

const mend = (run: Run, thing: Conjured, lost: number) => {
  const { hero, stats } = run
  const { health } = hero
  hero.health = Math.min(stats.health, health + lost)
  thing.reach = hero.health - health
  if (thing.reach > 0) tell(run, thing, "worked")
  thing.reach = 0
}

/** It flies through walls, to whom it is meant for. What it brings is its `reach`. */
const fly = (run: Run, bolt: Conjured): boolean => {
  const foe = foeWith(run, bolt.foe) ?? nearestTo(run, bolt)
  if (!foe || bolt.age > BOLT_LASTS) return false
  bolt.foe = foe.id
  const x = foe.x - bolt.x
  const y = foe.y - foe.height / 2 - (bolt.y - bolt.height / 2)
  bolt.way = atan2Of(y, x)
  const part = Math.min(1, BOLT_SPEED / Math.hypot(x, y))
  bolt.x += x * part
  bolt.y += y * part
  if (!isMet(foe, boxOf(bolt))) return true
  tell(run, bolt, "struck")
  hurtFoe(run, foe, bolt.might, awayFrom(0, x))
  become(bolt, "mending")
  return true
}

export const takeItBack: Spell = {
  name: "Take It Back",
  blurb:
    "Undo the last hit. It heals half as much each time, until the next room.",
  when: "right after a hurt",
  cost: 340,
  isReflex: true,
  isDue: (run) => !!splintersOf(run),
  watch(run) {
    const hurt = run.events.find(({ type }) => type === "heroHurt")
    if (hurt?.type !== "heroHurt" || hurt.damage === 0) return
    run.conjured = run.conjured.filter(({ look }) => look !== "splinters")
    const { x, y, height } = run.hero
    conjure(run, {
      spell: "takeItBack",
      look: "splinters",
      x,
      y: y - height / 2 + SIZE / 2,
      width: SIZE,
      height: SIZE,
      reach: hurt.damage * 0.5 ** cracksOf(run),
      count: cracksOf(run),
    })
  },
  aims: (run) => (splintersOf(run) ? placesOf([run.hero]) : []),
  cast(run) {
    const splinters = splintersOf(run)
    if (!splinters) return false
    const taken = splinters.reach * partLeft(splinters.age)
    const held = heldNamed(run, "takeItBack")
    if (held) held.cracks = cracksOf(run) + 1
    become(splinters, "mending")
    mend(run, splinters, taken * AT_ONCE)
    const { spell, x, y, width, height } = splinters
    const might = taken * RETURNED + splinters.might
    const reach = taken * (1 - AT_ONCE)
    conjure(run, { spell, look: "bolt", x, y, width, height, might, reach })
    return true
  },
  step(run, thing) {
    if (thing.look === "bolt") return fly(run, thing)
    if (thing.look === "mending") {
      const { x, y, height } = run.hero
      thing.x += (x - thing.x) * MENDING_PULL
      thing.y += (y - (height - SIZE) / 2 - thing.y) * MENDING_PULL
      if (thing.age < MENDING_STEPS) return true
      if (run.ending !== "fallen") mend(run, thing, thing.reach)
      return false
    }
    return !run.ending && thing.age < LASTS
  },
}
