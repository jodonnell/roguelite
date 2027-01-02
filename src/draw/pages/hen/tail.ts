import { Container, Graphics } from "pixi.js"
import {
  chicksOf,
  feathersOf,
  placeOfChick,
  TAIL,
} from "@/src/session/feathers"
import { createPart } from "@/src/draw/glass/part"
import type { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { BRANCH_COLORS } from "@/src/draw/upgrades/colors"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { isFirst } from "@/src/sim/upgrades/eggs"
import { beforeOf, branchOf, heroOf } from "@/src/sim/upgrades/tree"
import { createFeather, type Feather } from "./feather"
import { chicks, egg, henBody, hill, HILL_SCALE } from "./glass"

/** The feathers of a branch come one after the other. */
const GROWS_AFTER = 0.5
const GROWS_APART = 0.22
const HATCHES_AFTER = 0.6
/** For so long after the last of them the page looks at what is new. */
const LOOKS_ON = 1.1
const heroNames = Object.keys(heroes) as HeroName[]
const FEET = 228

type Chick = Readonly<{
  hero: HeroName
  view: Container
  hatch: ReturnType<typeof createSpring>
}> & { waits: number; isNew: boolean }

/** The hen with her tail and her chicks, as large as the family has made them. */
export const createTail = (
  shards: ReturnType<typeof createShards>,
  /** Lies over the feathers, and behind her. */
  light: Container,
) => {
  const ground = createPart(hill).view
  ground.scale.set(HILL_SCALE)
  // It is evening on the hill, so that her chicks and their feathers are brighter than it.
  ground.tint = "#a3a6c8"
  ground.position.set(TAIL.x, TAIL.y + FEET - 30)
  const quills = new Graphics()
  const vanes = new Container()
  const eyes = new Container()
  /** No price may lie under a picture, or under the ring around what is chosen. */
  const tags = new Container()
  const brood = new Container()
  const hen = new Container({
    ...TAIL,
    children: [createPart(henBody).view],
  })
  // She turns about her feet as she shakes herself.
  hen.pivot.y = FEET
  hen.y += FEET
  /** Each kind that hasn't hatched yet is an egg. */
  const eggs = new Map(
    heroNames.map((hero) => {
      const view = new Container({
        ...placeOfChick(hero),
        children: [createPart(egg).view],
      })
      return [hero, view] as const
    }),
  )
  const back = new Container({
    children: [ground, quills, vanes, light, hen, ...eggs.values(), brood],
  })

  const feathers = new Map<UpgradeName, Feather>()
  let hatched: Chick[] = []
  let key = ""
  let shaking = 0
  let time = 0
  /** What has just grown, and for how long that is looked at. */
  let news: UpgradeName[] = []
  let newsLeft = 0

  /** The quills go through all of a plume, down to the hen or the chick. */
  const drawQuills = () => {
    quills.clear()
    for (const { name, place, isOut } of feathers.values()) {
      if (!isOut()) continue
      const before = beforeOf(name)
      const from = before && feathers.get(before)?.place
      const start = from ?? TAIL
      const hero = heroOf(name)
      if (upgrades[name].hatches) continue
      const { x, y } = hero ? placeOfChick(hero) : start
      const [deep, , high] = BRANCH_COLORS[branchOf(name)]
      quills.moveTo(x, y).lineTo(place.x, place.y)
      quills.stroke({ color: INK, width: 17 })
      quills.moveTo(x, y).lineTo(place.x, place.y)
      quills.stroke({
        color: feathers.get(name)?.isDark() ? deep : high,
        width: 7,
      })
    }
  }

  /** Puts in what has grown since it was last looked at. */
  const fit = (legacy: Legacy, isOpening: boolean) => {
    const places = feathersOf(legacy)
    // A family that begins anew has another hen.
    for (const [name, { vane, eye, tag }] of feathers) {
      if (places.has(name)) continue
      vane.destroy({ children: true })
      eye.destroy({ children: true })
      tag.destroy({ children: true })
      feathers.delete(name)
    }
    const added = [...places.keys()].filter((name) => !feathers.has(name))
    added.forEach((name, i) => {
      const place = places.get(name)
      if (!place) return
      const feather = createFeather(legacy, name, place)
      if (!isOpening) feather.grow(GROWS_AFTER + i * GROWS_APART)
      feathers.set(name, feather)
      eyes.addChild(feather.eye)
      tags.addChild(feather.tag)
    })
    // The inner feathers lie over the outer ones.
    vanes.removeChildren()
    const far = ({ place }: Feather) =>
      Math.hypot(place.x - TAIL.x, place.y - TAIL.y)
    const all = [...feathers.values()].sort((a, b) => far(b) - far(a))
    if (all.length > 0) vanes.addChild(...all.map(({ vane }) => vane))
    if (!isOpening && added.length > 0) {
      news = added
      newsLeft = GROWS_AFTER + added.length * GROWS_APART + LOOKS_ON
      shaking = 1
    }

    const now = chicksOf(legacy)
    for (const [hero, one] of eggs) one.visible = !now.includes(hero)
    hatched = hatched.filter(({ hero, view }) => {
      const stays = now.includes(hero)
      if (!stays) view.destroy({ children: true })
      return stays
    })
    for (const hero of now) {
      if (hatched.some((chick) => chick.hero === hero)) continue
      const place = placeOfChick(hero)
      const view = new Container({
        x: place.x,
        y: place.y + 48,
        children: [createPart(chicks[hero]).view],
      })
      view.pivot.y = 48
      const from = isOpening ? 1 : 0
      const hatch = createSpring(from, { stiffness: 0.2, damping: 0.8 })
      const waits = isOpening || !isFirst(hero) ? 0 : HATCHES_AFTER
      hatched.push({ hero, view, hatch, waits, isNew: !isOpening })
      brood.addChild(view)
    }
  }

  return {
    /** From behind her to her chicks. */
    back,
    /** What lies over all feathers: their pictures, and what they cost. */
    eyes,
    tags,
    feathers: feathers as ReadonlyMap<UpgradeName, Feather>,
    /** Everything that is to be seen, if there is room for it. */
    places: () => [
      ...[...feathers.values()].map(({ place }) => place),
      { x: TAIL.x, y: TAIL.y + FEET - 110 },
      ...heroNames.map(placeOfChick),
    ],
    /** What has just grown, while that is being looked at. */
    news: () =>
      newsLeft > 0
        ? news.flatMap((name) => feathers.get(name)?.place ?? [])
        : [],
    shake() {
      shaking = 1
    },
    draw(
      legacy: Legacy,
      seconds: number,
      steps: number,
      hasRoom: (feather: Feather) => boolean,
      tell: (feather: Feather, what: "grows" | "opens") => void,
    ) {
      time += seconds
      const now = JSON.stringify([
        legacy.levels,
        legacy.family.length,
        legacy.bosses,
      ])
      if (now !== key) {
        fit(legacy, key === "")
        key = now
      }
      newsLeft = Math.max(0, newsLeft - seconds)
      shaking *= Math.exp(-seconds * 3.2)
      hen.rotation = Math.sin(time * 34) * 0.075 * shaking
      const breath = Math.sin(time * 1.7) * 0.008
      hen.scale.set(1 - breath + shaking * 0.05, 1 + breath)
      for (const feather of feathers.values()) {
        const what = feather.draw(legacy, seconds, steps, hasRoom(feather))
        if (what) tell(feather, what)
      }
      // All of her tail trembles with her.
      vanes.children.forEach((vane, i) => {
        vane.rotation += Math.sin(time * 31 + i * 1.3) * 0.045 * shaking
      })
      drawQuills()
      hatched.forEach((chick, i) => {
        const { view, hatch, hero } = chick
        if (chick.waits > 0 || chick.isNew) {
          chick.waits -= seconds
          if (chick.waits <= 0) {
            chick.isNew = false
            shards.star(view, 130)
            shards.burst(view, {
              count: 26,
              colors: ["#fffaff", "#d4c4ea", ...BRANCH_COLORS[hero]],
              vy: -8,
              speed: 11,
              size: 20,
            })
          }
        }
        for (let step = 0; step < steps; step += 1) {
          if (chick.waits <= 0) hatch.step(1)
        }
        view.visible = chick.waits <= 0
        // Now and then one of them hops.
        const hop = Math.max(0, Math.sin(time * 1.1 + i * 2.1) - 0.93) * 260
        view.y = placeOfChick(hero).y + 48 - hop
        view.scale.set(Math.max(0, hatch.now()))
      })
      const wobble = Math.max(0, Math.sin(time * 0.9)) ** 12
      for (const { children } of eggs.values()) {
        children[0].rotation = Math.sin(time * 26) * 0.09 * wobble
      }
    },
  }
}
