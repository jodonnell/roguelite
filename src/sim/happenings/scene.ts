import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { isPlunging } from "@/src/sim/hero"
import { firstNameOf } from "@/src/sim/folk/memory"
import type { Run } from "@/src/sim/state"
import { plungeBox, swingBox } from "@/src/sim/strike"
import type { Actor, ActorLook, Scene } from "./happening"

/*
 * What all happenings have in common: who comes and goes, what they say, and what
 * the hero does to them by plain moves.
 */

/** So wide and high is whoever can be struck. */
const WIDTH = 80
const HEIGHT = 110
/** On the same floor. */
const LEVEL = 30
/** For how long a line can be read: at least so long, and longer for each letter. */
const LEAST_READ = 62
const PER_LETTER = 2.1
/** For so long somebody is still seen to go. */
export const GOING_STEPS = 26

export const tell = (
  run: Run,
  { name }: Pick<Scene, "name">,
  what: string,
  { x, y }: Readonly<{ x: number; y: number }>,
  { gold = 0, health = 0 } = {},
) =>
  run.events.push({
    type: "happening",
    happening: name,
    what,
    gold,
    health,
    x,
    y,
  })

/** Somebody comes to a place. */
export const bring = (
  scene: Scene,
  look: ActorLook,
  x: number,
  more: Partial<Actor> = {},
): Actor => {
  const actor: Actor = {
    look,
    x,
    y: scene.y,
    wasX: x,
    wasY: scene.y,
    facing: x > scene.x ? -1 : 1,
    does: "",
    steps: 0,
    ...more,
  }
  scene.actors.push(actor)
  return actor
}

export const findActor = ({ actors }: Scene, look: ActorLook) =>
  actors.find((actor) => actor.look === look)

/** One that is there for sure. */
export const actor = (scene: Scene, look: ActorLook): Actor => {
  const found = findActor(scene, look)
  if (!found) throw new Error(`There is no ${look} in ${scene.name}`)
  return found
}

export const act = (one: Actor, does: string) => {
  if (one.does === does) return
  one.does = does
  one.steps = 0
}

/** Goes on to its next part. */
export const go = (scene: Scene, part: string) => {
  scene.part = part
  scene.steps = 0
}

/** Somebody leaves for good. */
export const leave = (...actors: readonly (Actor | undefined)[]) => {
  for (const one of actors) if (one) act(one, "goes")
}

/** All leave but for those who stay. */
export const leaveAll = ({ actors }: Scene, ...stay: readonly ActorLook[]) =>
  leave(...actors.filter(({ look }) => !stay.includes(look)))

const readFor = (text: string) => LEAST_READ + text.length * PER_LETTER

export const speak = (
  run: Run,
  scene: Scene,
  look: ActorLook,
  text: string,
) => {
  const who = scene.actors.findIndex((one) => one.look === look)
  if (who < 0) return
  scene.says = { who, text, steps: 0 }
  tell(run, scene, `${look} speaks`, scene.actors[who])
}

/** Whether what was said last has been there for long enough to be read. */
export const isRead = ({ says }: Scene) =>
  !says || says.steps >= readFor(says.text)

export type Lines = readonly (readonly [ActorLook, string])[]

/** Has them say these, one after the other. Tells whether all of it was read. */
export const recite = (run: Run, scene: Scene, lines: Lines): boolean => {
  const { counts } = scene
  if (scene.steps <= 1) counts.line = 0
  if (scene.steps > 1 && !isRead(scene)) return false
  const next = lines[counts.line]
  if (!next) return true
  counts.line += 1
  speak(run, scene, ...next)
  return false
}

/** Nothing more comes of it. Tells the family how it came out. */
export const close = (run: Run, scene: Scene, what: string) => {
  scene.isOpen = false
  scene.part = "over"
  scene.steps = 0
  run.happenings.lore.came[scene.name] = { what, who: firstNameOf(run.heir) }
}

/** Walks to a place. Tells whether it is there. */
export const walk = (one: Actor, x: number, speed: number): boolean => {
  const far = x - one.x
  if (Math.abs(far) <= speed) {
    one.x = x
    return true
  }
  one.facing = far > 0 ? 1 : -1
  one.x += one.facing * speed
  return false
}

export const isNear = (
  { hero }: Run,
  { x, y }: Pick<Actor, "x" | "y">,
  within: number,
) => Math.abs(hero.y - y) < LEVEL && Math.abs(hero.x - x) < within

export const faceHero = (one: Actor, { hero }: Run) => {
  if (Math.abs(hero.x - one.x) > 20) one.facing = hero.x < one.x ? -1 : 1
}

export const boxOfActor = (
  { x, y }: Pick<Actor, "x" | "y">,
  width = WIDTH,
  height = HEIGHT,
): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height,
  bottom: y,
})

/** Whether the hero's weapon is on it now, however that is fought with. */
export const isStruck = (
  { hero, stats }: Run,
  one: Pick<Actor, "x" | "y">,
  width?: number,
  height?: number,
): boolean => {
  const box = boxOfActor(one, width, height)
  const swing = swingBox(hero, stats)
  return (
    (!!swing && overlaps(swing, box)) ||
    (isPlunging(hero) && overlaps(plungeBox(hero), box)) ||
    (!!hero.thrown && overlaps(boxOf(hero.thrown), box))
  )
}

/** Whether the hero has just begun to do this. */
const hasJust = ({ events }: Run, ...types: readonly string[]) =>
  events.some(({ type }) => types.includes(type))
/** All ways to begin a blow. */
export const hasSwung = (run: Run) =>
  hasJust(run, "swing", "toll") ||
  (isPlunging(run.hero) && run.hero.moveSteps === 1)
/** And to jump. */
export const hasJumped = (run: Run) => hasJust(run, "jump", "airJump")
