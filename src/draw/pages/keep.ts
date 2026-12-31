import { Container, Graphics, Rectangle } from "pixi.js"
import { mix } from "@/src/draw/between"
import { SLOT_WORDS } from "@/src/draw/gear/card"
import {
  MATERIAL_COLORS,
  SET_COLORS,
  TIER_COLORS,
} from "@/src/draw/gear/colors"
import { createFramed } from "@/src/draw/gear/framed"
import { badgeOf } from "@/src/draw/gear/index"
import { materialGlass } from "@/src/draw/gear/materials"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import { createShards } from "@/src/draw/glass/shards"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createSpring } from "@/src/draw/spring"
import type { Screen } from "@/src/session/game"
import { type Item, pieceOf, setOf, sets } from "@/src/sim/gear"
import { type Material, MATERIALS } from "@/src/sim/gear/materials"
import { TIERS } from "@/src/sim/gear/tiers"
import { meltOf } from "@/src/sim/gear/wardrobe"
import type { Legacy } from "@/src/sim/legacy"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { POT, SHELF_Y } from "./plates/keep"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { fitTo, GOLD, PALE, say, SEA } from "./text"

type KeepScreen = Extract<Screen, { name: "keep" }>

const MIDDLE = STAGE_WIDTH / 2
/** All of them lie on the shelf, side by side. */
const WIDEST = 1560
const MOST_APART = 330
const PICTURE = 236
const PICTURE_Y = SHELF_Y - 122
const OPEN = [["empty"]] as const
/** Each falls into the pot a little after the one before it. */
const FALL_STEPS = 26
const FALL_AFTER = 8

/** What the family says of it. */
const verdictOf = (item: Item, { gear }: Legacy) => {
  const had = gear.has[item.piece]
  if (had === undefined) return { text: "New to the family", color: SEA }
  if (had < item.tier) {
    return { text: `Finer than ours of ${TIERS[had]}`, color: SEA }
  }
  return { text: "Ours is as good", color: PALE }
}

const createOne = (item: Item, i: number, apart: number, legacy: Legacy) => {
  const { name, slot } = pieceOf(item.piece)
  const set = setOf(item.piece)
  const [bright] = TIER_COLORS[item.tier]
  const [, pale] = SET_COLORS[set]
  const wide = apart - 24
  const bare = { isBare: true }
  const picture = createFramed(item, PICTURE)
  const scale = picture.scale.x
  const thing = new Container({ y: PICTURE_Y, children: [picture] })
  const badge = createPart(badgeOf(set)).view
  badge.scale.set(0.2)
  const setName = say(sets[set].name, 0, 0, { ...bare, size: 27, color: pale })
  setName.anchor.set(0, 0.5)
  const long = 40 + setName.width
  badge.x = -long / 2 + 14
  setName.x = -long / 2 + 40
  const ofSet = new Container({ y: SHELF_Y + 136, children: [badge, setName] })
  const { text, color } = verdictOf(item, legacy)
  const verdict = fitTo(
    say(text, 0, SHELF_Y + 184, { ...bare, size: 26, color }),
    wide,
  )
  // What would be left of it.
  const melted = new Container({ y: SHELF_Y + 246 })
  const left = Object.entries(meltOf(item)) as [Material, number][]
  left.forEach(([material, count], at) => {
    const bit = createPart(materialGlass[material]).view
    bit.scale.set(0.2)
    bit.x = (at - (left.length - 1) / 2) * 96 - 18
    const words = say(`+${count}`, bit.x + 38, 0, {
      ...bare,
      size: 25,
      color: MATERIAL_COLORS[material][1],
    })
    melted.addChild(bit, words)
  })
  const mark = new Graphics()
  const about = new Container({
    children: [
      fitTo(
        say(name, 0, SHELF_Y + 54, { ...bare, size: 36, color: GOLD }),
        wide,
      ),
      fitTo(
        say(`${TIERS[item.tier]}, ${SLOT_WORDS[slot]}`, 0, SHELF_Y + 94, {
          ...bare,
          size: 26,
          color: bright,
        }),
        wide,
      ),
      ofSet,
      verdict,
      melted,
    ],
  })
  const view = new Container({ children: [mark, about, thing] })
  const hop = createSpring(0, { stiffness: 0.16, damping: 0.74 })
  let near = 0
  let hasSplashed = false
  return {
    view,
    item,
    hop: () => hop.kick(8),
    step: () => hop.step(0),
    /** Tells whether it falls into the pot just now. */
    draw(
      isChosen: boolean,
      isKept: boolean,
      melting: number,
      x: number,
      seconds: number,
    ): boolean {
      near += ((isChosen ? 1 : 0) - near) * (1 - Math.exp(-seconds * 12))
      const isDone = melting > 0
      const size = scale * mix(0.82, 1, isKept ? 1 : near)
      picture.scale.set(size)
      thing.alpha = 1
      thing.rotation = 0
      thing.position.set(0, PICTURE_Y - Math.max(0, hop.now()))
      about.alpha = isDone ? (isKept ? 1 : 0) : mix(0.62, 1, near)
      melted.alpha = isKept ? 0.25 : 1
      mark.clear()
      if (isKept) {
        mark
          .roundRect(-wide / 2, SHELF_Y + 24, wide, 256, 22)
          .stroke({ color: "#ffd24a", width: 5 })
      }
      if (!isDone || isKept) return false
      const part = Math.max(
        0,
        Math.min(1, (melting - i * FALL_AFTER) / FALL_STEPS),
      )
      // It hops off the shelf, and down it goes.
      thing.position.set(
        mix(0, POT.x - x, part),
        mix(PICTURE_Y, POT.y - 10, part ** 2) - 130 * Math.sin(part * Math.PI),
      )
      thing.rotation = part * 3 * Math.sign(POT.x - x || 1)
      picture.scale.set(size * mix(1, 0.5, part))
      thing.alpha = part >= 1 ? 0 : 1
      const splashes = part >= 1 && !hasSplashed
      hasSplashed ||= splashes
      return splashes
    },
  }
}

const HINTS_Y = 1044

/** What came home in a run, and the pot for what the family can't keep. */
export const createKeepPage = (hands: Hands): Page => {
  const surface = createSurface("keep")
  preloadGlass(Object.values(materialGlass))
  const title = say("What does the family keep?", MIDDLE, 48, { size: 58 })
  const line = say("", MIDDLE, 806, { size: 30, color: PALE })
  const table = new Container()
  const shards = createShards()
  const hints = createHints(MIDDLE, HINTS_Y)
  // The fire under the pot is too bright to read anything on it.
  const plate = new Graphics()
    .roundRect(MIDDLE - 330, HINTS_Y - 29, 660, 58, 14)
    .fill({ color: "#1b1533", alpha: 0.82 })
  const targets = new Container()
  const content = new Container({
    children: [targets, title, line, table, shards.view, plate, hints.view],
  })
  const view = new Container({ children: [surface.view, content] })
  let screen: KeepScreen | null = null
  let shown: {
    brought: readonly Item[]
    all: ReturnType<typeof createOne>[]
    apart: number
  } | null = null
  let chosen = -1
  let isLit = false
  let time = 0
  const stepsIn = createSteps()

  const placeOf = (i: number, count: number, apart: number) =>
    MIDDLE + (i - (count - 1) / 2) * apart

  const show = ({ brought }: KeepScreen, legacy: Legacy) => {
    if (shown?.brought === brought) return shown
    for (const one of [table, targets]) {
      for (const child of one.removeChildren()) {
        child.destroy({ children: true })
      }
    }
    const apart = Math.min(MOST_APART, WIDEST / brought.length)
    const all = brought.map((item, i) => {
      const one = createOne(item, i, apart, legacy)
      one.view.x = placeOf(i, brought.length, apart)
      table.addChild(one.view)
      const target = new Container({
        x: one.view.x,
        eventMode: "static",
        cursor: "pointer",
        hitArea: new Rectangle(-apart / 2, 130, apart, 620),
      })
      target.on("pointerover", () => hands.choose(i))
      target.on("pointertap", () => {
        hands.choose(i)
        hands.press("confirm")
      })
      targets.addChild(target)
      return one
    })
    shown = { brought, all, apart }
    return shown
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter() {
      isLit = false
      chosen = -1
      shown = null
      shards.clear()
      surface.glow()?.darken()
    },
    draw(game, { seconds, shown: part }) {
      time += seconds
      if (game.screen.name === "keep") screen = game.screen
      if (!screen) return
      const { all } = show(screen, game.legacy)
      const { kept, picks, doneSteps, brought } = screen
      const isDone = kept.length === picks
      const glow = surface.glow()
      if (glow && !isLit) {
        isLit = true
        const way = { from: { x: MIDDLE, y: 1000 }, speed: 1300 }
        glow.turn("wall", 0.3, way)
        glow.turn("sky", 0.8, way)
        glow.turn("frame", 0.85, way)
        glow.turn("table", 0.75, way)
        glow.turn("pot", 0.8, way)
        glow.turn("melt", 0.7, way)
        glow.turn("embers", 1, way)
      }
      if (chosen !== screen.chosen && chosen >= 0) all[screen.chosen]?.hop()
      chosen = screen.chosen
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        for (const one of all) one.step()
        shards.step(OPEN)
      }
      all.forEach((one, i) => {
        const isKept = kept.includes(i)
        const melting = isDone ? doneSteps + 1 : 0
        const x = one.view.x
        if (!one.draw(i === chosen, isKept, melting, x, seconds)) return
        const colors = MATERIALS.filter(
          (material) => material in meltOf(one.item),
        ).flatMap((material) => [...MATERIAL_COLORS[material]])
        shards.burst(POT, { count: 22, colors, vy: -11, speed: 9, size: 20 })
        glow?.flash("melt", { from: POT, speed: 500, flash: 1 })
        glow?.flash("embers", { flash: 0.4 })
      })
      shards.draw(0)
      const left = picks - kept.length
      line.text = isDone
        ? brought.length > picks
          ? "The rest goes into the pot."
          : "All of it stays."
        : left > 1
          ? "Two of these stay. The rest is melted."
          : kept.length > 0
            ? "And one more."
            : brought.length > 1
              ? "One of these stays. The rest is melted."
              : "It stays with the family."
      plate.visible = !isDone
      hints.draw(
        isDone
          ? []
          : [
              ...(brought.length > 1
                ? [["choose", "Look at another"] as const]
                : []),
              [
                "confirm",
                kept.includes(chosen) ? "Rather not" : "Keep this one",
              ],
            ],
        hands.device(),
      )
      content.alpha = part
      surface.draw(seconds, part, [
        {
          x: placeOf(chosen, brought.length, shown?.apart ?? 0),
          y: PICTURE_Y,
          reach: 330,
          color: [1, 0.86, 0.62],
          strength: 0.7,
        },
        {
          x: MIDDLE + Math.sin(time * 1.7) * 60,
          y: 1010,
          reach: 420 + 30 * Math.sin(time * 5.3),
          color: [1, 0.72, 0.36],
          strength: 0.8,
        },
      ])
    },
  }
}
