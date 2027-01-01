import { Container, Graphics, Rectangle, type Text } from "pixi.js"
import type { Screen } from "@/src/session/game"
import type { Heir } from "@/src/sim/heirs"
import { cutGlass } from "@/src/draw/furniture/cutGlass"
import { fan } from "@/src/draw/glass/cuts"
import { createPart } from "@/src/draw/glass/part"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { reminder } from "@/src/draw/hunter/telling"
import { mix } from "@/src/draw/between"
import { INK } from "@/src/draw/look"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createSpring } from "@/src/draw/spring"
import { createHints } from "./keys"
import { oddnessOf } from "./oddness"
import type { Hands, Page } from "./page"
import { HEIR_STANDS, HEIR_WINDOW, HEIR_WINDOWS } from "./plates/heirs"
import { createPortrait } from "./portrait"
import { createShow, SEEN_WIDE } from "@/src/draw/shows/view"
import { shows } from "@/src/draw/shows"
import { PARTS } from "@/src/draw/shows/scene"
import { lancet, starOf } from "@/src/draw/glass/shapes"
import { CELL } from "@/src/sim/grid"
import { createGauges } from "./gauges"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { whenSized } from "@/src/draw/words"
import { balance, createPurse, drawCoin, fitTo, GOLD, say, SEA } from "./text"
import type { Vow } from "@/src/sim/promises/vow"
import { pictureOfVow } from "@/src/draw/promises/picture"
import { howOf, promiseOf } from "@/src/draw/promises/words"

const MIDDLE = STAGE_WIDTH / 2
const WIDTH = 456
const BOX = { width: 400, height: 262, scale: 1.45 }

/** The chosen one stands still for so long, before it shows how it fights. */
const STANDS_STEPS = 40
const UNDER_FLOOR = 18
const STAGE_SCALE = HEIR_WINDOW.width / (SEEN_WIDE * CELL)

/** A stage in the window, on which its hero plays one thing after the other. */
const createStage = (hero: HeroName) => {
  const { width, height } = HEIR_WINDOW
  // What flies about there never covers the names under it.
  const hole = new Graphics()
    .poly([
      ...lancet(0, UNDER_FLOOR, width, height - HEIR_STANDS + UNDER_FLOOR),
    ])
    .fill("#ffffff")
  const stage = new Container({ scale: STAGE_SCALE })
  /** Each is made when its turn comes, as all at once would be felt. */
  const all: ReturnType<typeof createShow>[] = []
  const show = (at: number) => {
    if (!all[at]) {
      all[at] = createShow(hero, shows[hero][PARTS[at]])
      stage.addChild(all[at].view)
    }
    return all[at]
  }
  const view = new Container({ children: [stage, hole] })
  stage.mask = hole
  let at = 0
  return {
    view,
    step() {
      if (show(at).step()) at = (at + 1) % PARTS.length
    },
    draw() {
      const now = show(at)
      for (const one of all) one.view.visible = one === now
      now.draw(1)
    },
  }
}

/** Whoever has one goes for the first time. */
const star = cutGlass((cut) => {
  const points = starOf(0, 0, 42, 19, 5)
  cut(points, {
    colors: ["#ffe27a", "#fff0b0", "#ffd24a"],
    light: 1.35,
    cut: fan(0, 0, 10),
    lead: 7,
  })
})

/** What is told of a ringer has the room from under its feet to the sill. */
const TOLD = { from: 24, to: HEIR_STANDS - 10 }
/** The air between two things that are told. */
const AIR = { least: 5, most: 14 }
/** Long texts get no smaller than the last of these. */
const SIZES = [1, 0.94, 0.88, 0.82, 0.76]
const PICTURE = 96
const PICTURE_GAP = 20
const GAUGES = { high: 44, size: 0.86 }

type Told = Readonly<{
  view: Container
  /** Makes it so much smaller than it was written. */
  fit: (size: number) => void
  high: () => number
}>
const isStill = () => {}

/** A text that may be more than one line. */
const toldText = (text: Text, wide = WIDTH): Told => ({
  view: text,
  fit(size) {
    if (!text.style.wordWrap) return
    text.scale.set(size)
    balance(text, wide / size)
  },
  high: () => text.height,
})

/** What was promised, as a picture, how that is done, and what it pays. */
const createStakes = (vow: Vow): Told => {
  const picture = pictureOfVow(vow, PICTURE)
  const wide = WIDTH - PICTURE - PICTURE_GAP
  const how = say(howOf(vow), 0, 0, { size: 25, isBare: true, wrap: wide })
  const pays = say(`+${vow.pays}`, 0, 0, {
    size: 40,
    isBare: true,
    color: "#ffe9a8",
  })
  const coin = new Graphics()
  drawCoin(coin, 0, 0, 18)
  return {
    view: new Container({ children: [picture, how, coin, pays] }),
    fit() {
      const text = Math.max(how.width, pays.width + 48)
      const left = -(PICTURE + PICTURE_GAP + text) / 2
      picture.x = left + PICTURE / 2
      const middle = left + PICTURE + PICTURE_GAP + text / 2
      how.position.set(middle, -pays.height / 2)
      pays.position.set(middle + 22, how.height / 2)
      coin.position.set(pays.x - pays.width / 2 - 26, pays.y)
    },
    high: () => Math.max(PICTURE, how.height + pays.height),
  }
}

const createLine = (): Told => {
  const line = new Graphics()
  line.moveTo(-90, 0).lineTo(90, 0).stroke({ color: "#6a6ac0", width: 3 })
  line
    .poly([-9, 0, 0, -9, 9, 0, 0, 9])
    .fill(SEA)
    .stroke({ color: INK, width: 3 })
  return { view: line, fit: isStill, high: () => 12 }
}

/** Puts all of it under each other, with as much air between as there is. */
const layOut = (all: readonly Told[]) => {
  const high = () => all.reduce((sum, one) => sum + one.high(), 0)
  const airAt = () => (TOLD.to - TOLD.from - high()) / (all.length - 1)
  for (const size of SIZES) {
    for (const one of all) one.fit(size)
    if (airAt() >= AIR.least) break
  }
  const air = Math.min(AIR.most, airAt())
  let y = (TOLD.from + TOLD.to - high() - (all.length - 1) * air) / 2
  for (const one of all) {
    one.view.y = y + one.high() / 2
    y += one.high() + air
  }
}

/** An heir in its window. All places are from where its hero stands. */
const createHeir = (heir: Heir, x: number, y: number, isKnown: boolean) => {
  const { name, hero, vow } = heir
  const odd = oddnessOf(heir)
  const portrait = createPortrait(hero, BOX)
  const bare = { isBare: true }
  const gauges = createGauges(hero)
  gauges.scale.set(GAUGES.size)
  const blurb = say(odd.blurb, 0, 0, {
    ...bare,
    size: odd.isDouble ? 19 : 22,
    color: "#d9d2ee",
    wrap: WIDTH,
  })
  const who = `${heroes[hero].name}, ${odd.name}`
  const told: Told[] = [
    // What it wants to do comes first. Who it is comes along with that.
    ...(vow
      ? [
          toldText(
            say(promiseOf(vow), 0, 0, {
              ...bare,
              size: 54,
              color: GOLD,
              wrap: WIDTH,
            }),
          ),
          createStakes(vow),
          createLine(),
        ]
      : []),
    toldText(fitTo(say(name, 0, 0, { ...bare, size: 33 }), WIDTH)),
    toldText(fitTo(say(who, 0, 0, { ...bare, size: 26, color: SEA }), WIDTH)),
    { view: gauges, fit: isStill, high: () => GAUGES.high * GAUGES.size },
    toldText(blurb),
  ]
  const text = new Container({ children: told.map((one) => one.view) })
  // The last one made gets its size last.
  whenSized(blurb, () => layOut(told))
  const sign = createPart(star).view
  sign.position.set(-150, -215)
  sign.visible = !isKnown
  const view = new Container({ x, y, children: [portrait.view, text, sign] })
  let stage: ReturnType<typeof createStage> | null = null
  let stood = 0
  let time = 0
  const hop = createSpring(0, { stiffness: 0.16, damping: 0.76 })
  let near = 0
  return {
    view,
    hop: () => hop.kick(7),
    step(isChosen: boolean) {
      hop.step(0)
      stood = isChosen ? stood + 1 : 0
      if (stood > STANDS_STEPS) {
        if (!stage) {
          stage = createStage(hero)
          view.addChildAt(stage.view, 1)
        }
        stage.step()
      } else if (stage) {
        stage.view.destroy({ children: true })
        stage = null
      }
      portrait.view.visible = !stage
    },
    draw(isChosen: boolean, seconds: number) {
      near += ((isChosen ? 1 : 0) - near) * (1 - Math.exp(-seconds * 12))
      portrait.fit()
      stage?.draw()
      time += seconds
      sign.rotation = Math.sin(time * 1.7) * 0.16
      sign.scale.set(1 + Math.sin(time * 3.4) * 0.07)
      const up = hop.now()
      portrait.view.y = Math.min(0, -up)
      const size = mix(0.94, 1, near)
      portrait.view.scale.set(size * (1 - up * 0.002), size * (1 + up * 0.004))
      const light = Math.round(mix(120, 255, near))
      const blue = Math.round(mix(172, 255, near))
      portrait.view.tint = (light << 16) | (light << 8) | blue
      text.alpha = mix(0.72, 1, near)
    },
  }
}

/** Three windows, with an heir in each. The one that is chosen is lit. */
export const createHeirsPage = (hands: Hands): Page => {
  const surface = createSurface("heirs")
  const stand = new Container()
  const purse = createPurse(1764, 58, 46)
  const hints = createHints(MIDDLE, 1050)
  /** Who has gold of theirs, if somebody does. */
  const owes = say("", MIDDLE, 104, { size: 28, color: GOLD })
  const content = new Container({
    children: [
      say("What is it to be this time?", MIDDLE, 48, { size: 58 }),
      owes,
      purse.view,
      stand,
      hints.view,
    ],
  })
  const view = new Container({ children: [surface.view, content] })
  let screen: Extract<Screen, { name: "heirs" }> | null = null
  let shown: {
    heirs: readonly Heir[]
    all: ReturnType<typeof createHeir>[]
  } | null = null
  let chosen = -1
  let isLit = false
  let time = 0
  const stepsIn = createSteps()

  HEIR_WINDOWS.forEach(({ x, y }, i) => {
    const target = new Container({
      x,
      y,
      eventMode: "static",
      cursor: "pointer",
    })
    target.hitArea = new Rectangle(-270, -860, 540, 880)
    target.on("pointerover", () => hands.choose(i))
    target.on("pointertap", () => {
      hands.choose(i)
      hands.press("confirm")
    })
    content.addChildAt(target, 0)
  })

  const show = (heirs: readonly Heir[], { family }: Legacy) => {
    if (shown?.heirs === heirs) return shown.all
    for (const child of stand.removeChildren())
      child.destroy({ children: true })
    const all = heirs.map((heir, i) => {
      const { x, y } = HEIR_WINDOWS[i]
      const made = createHeir(
        heir,
        x,
        y - HEIR_STANDS,
        family.some(({ hero }) => hero === heir.hero),
      )
      stand.addChild(made.view)
      return made
    })
    shown = { heirs, all }
    return all
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter() {
      isLit = false
      chosen = -1
      surface.glow()?.darken()
    },
    draw(game, { seconds, shown: part }) {
      time += seconds
      if (game.screen.name === "heirs") screen = game.screen
      if (!screen) return
      const all = show(screen.heirs, game.legacy)
      const glow = surface.glow()
      const isNew = chosen !== screen.chosen
      if (isNew && chosen >= 0) all[screen.chosen]?.hop()
      if (glow && (isNew || !isLit)) {
        HEIR_WINDOWS.forEach(({ x, y }, i) => {
          const isChosen = i === screen?.chosen
          const from = { x, y: y - HEIR_STANDS }
          const way = { from, speed: 1500, flash: isChosen ? 0.45 : 0 }
          glow.turn(`sky ${i}`, isChosen ? 1 : 0.12, way)
          glow.turn(`frame ${i}`, isChosen ? 1 : 0.15, way)
          glow.turn(`panel ${i}`, isChosen ? 1 : 0.3)
        })
        glow.turn("wall", 0.3)
        isLit = true
      }
      chosen = screen.chosen
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        all.forEach((heir, i) => heir.step(i === chosen))
      }
      all.forEach((heir, i) => heir.draw(i === chosen, seconds))
      purse.draw(game.legacy.gold, seconds)
      owes.text = reminder(game.legacy.hoard, !!game.legacy.hasMetHunter)
      hints.draw(
        [
          ["choose", "Hear another"],
          ["confirm", "Send this one"],
        ],
        hands.device(),
      )
      content.alpha = part
      const { x, y } = HEIR_WINDOWS[chosen]
      surface.draw(seconds, part, [
        {
          x: x + Math.sin(time * 0.6) * 150,
          y: y - 640 + Math.cos(time * 0.8) * 90,
          reach: 420,
          color: [1, 0.86, 0.62],
          strength: 0.4,
        },
      ])
    },
  }
}
