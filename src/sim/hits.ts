import { type Box, type Direction, overlaps } from "./body"
import { isFedUp } from "./foes/fedUp"
import type { Foe } from "./foes/foe"
import type { BlowKind } from "./heroes/knacks/knack"
import { hurtFoe } from "./hurt"
import { goldInProp, spillCake, spillGold } from "./loot"
import { boxOfProp, type Prop, PROPS } from "./props"
import { draw } from "./random"
import { takeDown } from "./record"
import type { Run } from "./state"
import { isPlunging } from "./hero"
import { boxesOf } from "./stepFoes"
import { strikeFurniture } from "./stepFurniture"
import { hitTraps } from "./stepTraps"
import { blowOn } from "./tricks"

const PROP_FREEZE = 3

export const hitProp = (run: Run, prop: Prop) => {
  const room = run.rooms[run.at]
  const { cakeOdds, height } = PROPS[prop.kind]
  const { x, kind } = prop
  const y = prop.y - height / 2
  prop.hits -= 1
  const isBroken = prop.hits <= 0
  run.freeze = Math.max(run.freeze, PROP_FREEZE)
  run.events.push({ type: "propHit", x, y, prop: kind, isBroken })
  if (!isBroken) return
  room.props = room.props.filter((other) => other !== prop)
  spillGold(run, goldInProp(run, PROPS[kind]), x, y)
  if (draw(run, cakeOdds) === 0) spillCake(run, x, y)
}

type HitOptions = Readonly<{
  kind: BlowKind
  wayTo?: (foe: Foe) => Direction
  pushTo?: (foe: Foe) => number
  /** Here it hits jars and chests as well, but no foes. */
  propsIn?: Box
  /** What it has hit already, which is added to. */
  struck?: number[]
  /** It only hits things. */
  sparesFoes?: boolean
  /** It flies, so where it lands isn't where the hero is. */
  flies?: boolean
  /** It neither moves a foe nor stops what it is doing. */
  isLight?: boolean
  /** It comes from below, and throws a foe up. */
  isHigh?: boolean
}>

/**
 * Hits what is in a box, each thing only once. Tells whether there was any. Foes
 * are thrown the way that the hero looks, if nothing else is said. What tells the damage
 * must change nothing, as it may be asked of the same foe more than once.
 */
export const hitIn = (
  run: Run,
  box: Box,
  damageTo: (foe: Foe) => number,
  {
    wayTo = () => run.hero.facing,
    struck = run.hero.struck,
    pushTo,
    propsIn = box,
    kind,
    flies = kind === "shot",
    isLight,
    isHigh,
    sparesFoes = false,
  }: HitOptions,
): boolean => {
  if (kind !== "find") takeDown(run, box, damageTo)
  const { hero, stats } = run
  const { foes, props } = run.rooms[run.at]
  const isNew = (id: number) => !struck.includes(id)
  const isMet = (id: number, boxes: readonly Box[]) =>
    isNew(id) && boxes.some((other) => overlaps(box, other))
  const inWay = sparesFoes
    ? []
    : foes.filter((foe) => isMet(foe.id, boxesOf(foe)))
  // A blow goes through what nothing can hurt now, and is over for it: a plunge
  // doesn't bounce there, and a throw doesn't hurt it a little later.
  const isSpared = (foe: Foe) =>
    foe.safeSteps > 0 || (kind === "plunge" && isFedUp(foe))
  const foesMet = inWay.filter((foe) => !isSpared(foe))
  for (const foe of inWay) if (isSpared(foe)) struck.push(foe.id)
  const propsMet = props.filter((prop) => {
    const place = boxOfProp(prop)
    return (
      isMet(prop.id, [place]) || (isNew(prop.id) && overlaps(propsIn, place))
    )
  })
  for (const foe of foesMet) {
    struck.push(foe.id)
    const way = wayTo(foe)
    const damage = blowOn(run, foe, damageTo(foe), way)
    const push = pushTo?.(foe)
    const at = flies ? box : undefined
    hurtFoe(run, foe, damage, way, { kind, push, isLight, isHigh, at })
  }
  for (const prop of propsMet) {
    struck.push(prop.id)
    hitProp(run, prop)
  }
  const hasStruck = strikeFurniture(run, box, struck)
  const isPlunge = isPlunging(hero)
  const isFelt = hitTraps(run, box, {
    direction: hero.facing,
    isPlunge,
    struck,
  })
  if (foesMet.length > 0) {
    hero.streak = Math.min(stats.streakMost, hero.streak + 1)
    hero.streakLeft = stats.streakSteps
  }
  return foesMet.length + propsMet.length > 0 || hasStruck || isFelt
}
