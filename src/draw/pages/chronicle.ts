import {
  type ColorMatrix,
  ColorMatrixFilter,
  Container,
  Graphics,
  Rectangle,
} from "pixi.js"
import type { Screen } from "@/src/session/game"
import { DEED_PANE, placeOfDeed } from "@/src/session/places"
import { type DeedName, deedNames, deedOf, isFolly } from "@/src/sim/deeds"
import type { Reward } from "@/src/sim/deeds/deed"
import { heroes } from "@/src/sim/heroes"
import { countLine } from "@/src/draw/hunter/telling"
import type { Legacy } from "@/src/sim/legacy"
import { pictureOf } from "@/src/draw/deeds"
import { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createSpring } from "@/src/draw/spring"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { createPointer } from "./pointer"
import { DEED_PANEL } from "./plates/chronicle"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { createTurner } from "./turner"
import { CREAM, fitTo, GOLD, PALE, say, SEA } from "./text"

const OPEN = [["empty"]] as const
/** The middle of the window with the deeds. */
const TITLE_X = 701

/** A new pane is set in so long after the page has come, and then one more. */
const FIRST_AT = 0.7
const NEXT_AFTER = 0.55
const SMALL = 1.3

/** What isn't done yet is a drawing in one color: only how bright it is differs. */
const drawingIn = ([red, green, blue]: readonly number[]) => {
  const filter = new ColorMatrixFilter()
  type Row = [number, number, number, number, number]
  const row = (part: number, add: number): Row => [
    0.4 * part,
    0.5 * part,
    0.3 * part,
    0,
    add,
  ]
  const made: ColorMatrix = [
    ...row(red, 0.05),
    ...row(green, 0.05),
    ...row(blue, 0.11),
    0,
    0,
    0,
    1,
    0,
  ]
  filter.matrix = made
  return filter
}
const DRAWING = [0.44, 0.45, 0.72]

/** What a deed is good for, in a few words. */
const rewardOf = (reward: Reward): string => {
  if (reward.type === "gold") return `${reward.gold} gold for the chest`
  if (reward.type === "boon") {
    const { words, onlyFor } = reward
    return onlyFor
      ? `${words} for each ${heroes[onlyFor].name}`
      : `${words} for everybody`
  }
  return reward.type === "first"
    ? `Somebody called ${reward.name} may come along now`
    : `Some of the ringers are called ${reward.name} now`
}

/** On the wall below the window of the chosen deed. */
const UNDER_PANEL = 1040

/** Of all ringers, those who came out of the castle again. */
const homeLine = ({ family }: Legacy): string => {
  const back = family.filter((one) => one.cameHome || one.hasWon).length
  if (family.length === 0) return ""
  if (back === 0) return "Nobody has come home yet"
  return back === 1 ? "One has come home" : `${back} have come home`
}

/** A window of all that the family has done. */
export const createChroniclePage = (hands: Hands): Page => {
  const surface = createSurface("chronicle")
  const title = say("The chronicle", TITLE_X, 62, { size: 56 })
  const total = say("", DEED_PANEL.x, 76, { size: 40, color: GOLD })
  /** How many went into the castle, and came out again. */
  const home = say("", DEED_PANEL.x, DEED_PANEL.top + 786, {
    size: 27,
    color: PALE,
  })
  /** What the hunter has had of them, and who took it back. */
  const owed = say("", DEED_PANEL.x, UNDER_PANEL, {
    size: 25,
    color: GOLD,
    wrap: 500,
  })
  const panes = new Container()
  /** Those that aren't done: all go through one filter at once. */
  const drawings = new Container({ filters: [drawingIn(DRAWING)] })
  const pointer = createPointer()
  const ring = new Graphics()
  const { width: w, height: h } = DEED_PANE
  for (const [color, width] of [
    [INK, 12],
    ["#fffbe8", 6],
  ] as const) {
    ring.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 6)
    ring.stroke({ color, width })
  }
  const shards = createShards()
  const panel = new Container()
  const hints = createHints(TITLE_X, 1040, 27)
  const content = new Container({
    children: [
      title,
      total,
      drawings,
      panes,
      ring,
      pointer.view,
      shards.view,
      panel,
      home,
      owed,
      hints.view,
    ],
  })
  const view = new Container({
    children: [surface.view, createTurner(hands), content],
  })

  let made: {
    name: DeedName
    view: Container
    picture: Container
    sign: Container
    hop: ReturnType<typeof createSpring>
  }[] = []
  let screen: Extract<Screen, { name: "chronicle" }> | null = null
  let isLit = false
  let time = 0
  let told = ""
  /** Those of the new ones that are in their panes already. */
  let set = 0
  const stepsIn = createSteps()
  const springs = [0, 0].map(() =>
    createSpring(0, { stiffness: 0.32, damping: 0.62 }),
  )

  for (const name of deedNames) {
    const target = new Container({
      ...placeOfDeed(name),
      eventMode: "static",
      cursor: "pointer",
    })
    target.hitArea = new Rectangle(-w / 2, -h / 2, w, h)
    target.on("pointerover", () => hands.choose(name))
    target.on("pointertap", () => hands.choose(name))
    content.addChildAt(target, 0)
  }

  /** Its pictures are made when the page is seen for the first time. */
  const make = () => {
    if (made.length > 0) return
    made = deedNames.map((name) => {
      const picture = pictureOf(name)
      picture.scale.set(SMALL)
      const sign = say("?", 0, 0, { size: 54, color: "#8a5a94" })
      const view = new Container({
        ...placeOfDeed(name),
        children: [picture, sign],
      })
      drawings.addChild(view)
      const hop = createSpring(0, { stiffness: 0.2, damping: 0.7 })
      return { name, view, picture, sign, hop }
    })
  }

  const tell = (name: DeedName, isDone: boolean) => {
    const now = `${name} ${isDone}`
    if (told === now) return
    told = now
    for (const child of panel.removeChildren()) {
      child.destroy({ children: true })
    }
    const { x, top, width } = DEED_PANEL
    const deed = deedOf(name)
    const isSecret = isFolly(name) && !isDone
    const bare = { isBare: true }
    const wrap = width - 50
    const picture = isSecret
      ? say("?", 0, 0, { ...bare, size: 150, color: "#ee8abc" })
      : pictureOf(name)
    if (!isSecret) picture.scale.set(2.3)
    if (!isDone && !isSecret) picture.filters = [drawingIn(DRAWING)]
    picture.position.set(x, top + 158)
    panel.addChild(
      picture,
      say(deed.name, x, top + 356, {
        ...bare,
        size: 42,
        color: isDone ? GOLD : CREAM,
        wrap,
      }),
      say(
        isSecret ? "You will know it when it happens." : deed.how,
        x,
        top + 486,
        { ...bare, size: 30, wrap },
      ),
      fitTo(
        say(isDone ? "Done, and worth" : "Worth", x, top + 632, {
          ...bare,
          size: 25,
          color: PALE,
        }),
        wrap,
      ),
      say(
        isSecret ? "a laugh, and a little more" : rewardOf(deed.reward),
        x,
        top + 696,
        { ...bare, size: 30, color: SEA, wrap },
      ),
    )
  }

  /** The light comes through one more pane. */
  const setIn = (name: DeedName) => {
    const at = placeOfDeed(name)
    const glow = surface.glow()
    glow?.turn(name, 1, { from: at, speed: 500, flash: 1 })
    shards.star(at, 130)
    shards.burst(at, {
      count: 26,
      colors: ["#ffffff", "#ffe27a", "#ff9ccc", "#7fe0d0"],
      vy: -6,
      speed: 11,
      size: 17,
    })
    made.find((one) => one.name === name)?.hop.kick(0.24)
    told = ""
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen, legacy }) {
      if (screen.name !== "chronicle") return
      make()
      time = 0
      set = 0
      isLit = false
      told = ""
      shards.clear()
      surface.glow()?.darken()
      const { x, y } = placeOfDeed(screen.chosen)
      springs[0].set(x)
      springs[1].set(y)
      title.text =
        screen.fresh.length > 0 ? "New in the chronicle" : "The chronicle"
      total.text = `${legacy.deeds.length} of ${deedNames.length}`
      home.text = homeLine(legacy)
      owed.text = countLine(legacy.hoard)
    },
    draw(game, { seconds, shown }) {
      if (game.screen.name === "chronicle") screen = game.screen
      if (!screen) return
      const { chosen, fresh } = screen
      const done = game.legacy.deeds
      const glow = surface.glow()
      time += seconds
      if (glow && !isLit) {
        isLit = true
        glow.turn("wall", 0.3)
        glow.turn("frame", 0.75)
        glow.turn("panel", 0.8)
        for (const name of done) {
          if (fresh.includes(name)) continue
          const way = { from: { x: 700, y: 560 }, speed: 1500, flash: 0.2 }
          glow.turn(name, 0.78, way)
        }
      }
      while (set < fresh.length && time > FIRST_AT + set * NEXT_AFTER) {
        setIn(fresh[set])
        set += 1
      }
      const isIn = (name: DeedName) => {
        const at = fresh.indexOf(name)
        return done.includes(name) && (at < 0 || at < set)
      }
      const to = placeOfDeed(chosen)
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        springs[0].step(to.x)
        springs[1].step(to.y)
        shards.step(OPEN)
        for (const { hop } of made) hop.step(0)
      }
      shards.draw(0)
      ring.position.set(springs[0].now(), springs[1].now())
      ring.scale.set(1 + 0.02 * Math.sin((time * STEPS_PER_SECOND) / 12))
      pointer.draw(ring.x, ring.y - h / 2 + 8, seconds)
      for (const { name, view: pane, picture, sign, hop } of made) {
        const has = isIn(name)
        const isSecret = isFolly(name) && !done.includes(name)
        picture.visible = !isSecret
        sign.visible = isSecret
        const layer = has ? panes : drawings
        if (pane.parent !== layer) layer.addChild(pane)
        const size = SMALL * (1 + hop.now() + (name === chosen ? 0.08 : 0))
        picture.scale.set(size)
      }
      // Whoever has just done it is told at once, also if it was a secret.
      tell(chosen, done.includes(chosen))
      hints.draw(
        [
          ["look", "Look around"],
          ["back", "Back"],
        ],
        hands.device(),
      )
      content.alpha = shown
      surface.draw(seconds, shown, [
        {
          x: springs[0].now(),
          y: springs[1].now(),
          reach: 240,
          color: [1, 0.86, 0.6],
          strength: 0.7,
        },
      ])
    },
  }
}
