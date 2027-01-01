import { Container, Graphics, Rectangle, type Text } from "pixi.js"
import type { Screen } from "@/src/session/game"
import type { Ringer } from "@/src/sim/ringers"
import { cutGlass } from "@/src/draw/furniture/cutGlass"
import { fan } from "@/src/draw/glass/cuts"
import { createPart } from "@/src/draw/glass/part"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Guild } from "@/src/sim/guild"
import { reminder } from "@/src/draw/hunter/telling"
import { mix } from "@/src/draw/between"
import { INK } from "@/src/draw/look"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createSpring } from "@/src/draw/spring"
import { createHints } from "./keys"
import { oddnessOf } from "./oddness"
import type { Hands, Page } from "./page"
import { RINGER_STANDS, RINGER_WINDOW, RINGER_WINDOWS } from "./plates/ringers"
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
import { balance, createPurse, fitTo, GOLD, say, SEA } from "./text"

const MIDDLE = STAGE_WIDTH / 2
const WIDTH = 448
const BOX = { width: 430, height: 350, scale: 1.75 }

/** The chosen one stands still for so long, before it shows how it fights. */
const STANDS_STEPS = 40
const UNDER_FLOOR = 18
const STAGE_SCALE = RINGER_WINDOW.width / (SEEN_WIDE * CELL)

/** A stage in the window, on which its hero plays one thing after the other. */
const createStage = (hero: HeroName) => {
  const { width, height } = RINGER_WINDOW
  // What flies about there never covers the names under it.
  const hole = new Graphics()
    .poly([
      ...lancet(0, UNDER_FLOOR, width, height - RINGER_STANDS + UNDER_FLOOR),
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

/** What is told of a ringer has the room from under its hero's name to the sill. */
const TOLD = { from: 98, to: RINGER_STANDS - 12 }
const GAUGES_HIGH = 44
/** The air between two things that are told, and next to the line, which has twice as much. */
const AIR = { least: 9, most: 16 }
/** Long texts get no smaller than the last of these. */
const SIZES = [1, 0.94, 0.88, 0.82]

/**
 * Puts what the hero does, the gauges, the line, the name of what is odd and the text on
 * that under each other, with as much air between all of them as there is.
 */
const layOut = (
  { about, oddName, blurb }: Readonly<Record<string, Text>>,
  gauges: Container,
  line: Container,
) => {
  const high = () => about.height + GAUGES_HIGH + oddName.height + blurb.height
  /** Two on each side of the line, and one over the gauges and under the name. */
  const airs = 4
  const airAt = () => (TOLD.to - TOLD.from - high()) / airs
  for (const size of SIZES) {
    blurb.scale.set(size)
    balance(blurb, WIDTH / size)
    if (airAt() >= AIR.least) break
  }
  const air = Math.min(AIR.most, airAt())
  let y = (TOLD.from + TOLD.to - high() - airs * air) / 2
  const put = (one: Container, height: number) => {
    one.y = y + height / 2
    y += height + air
  }
  put(about, about.height)
  put(gauges, GAUGES_HIGH)
  line.y = y
  y += air
  put(oddName, oddName.height)
  put(blurb, blurb.height)
}

/** A ringer in its window. All places are from where its hero stands. */
const createRinger = (
  ringer: Ringer,
  x: number,
  y: number,
  isKnown: boolean,
) => {
  const { name, hero } = ringer
  const odd = oddnessOf(ringer)
  const portrait = createPortrait(hero, BOX)
  const bare = { isBare: true }
  const line = new Graphics()
  line.moveTo(-90, 0).lineTo(90, 0).stroke({ color: "#6a6ac0", width: 3 })
  line
    .poly([-9, 0, 0, -9, 9, 0, 0, 9])
    .fill(SEA)
    .stroke({ color: INK, width: 3 })
  // Always what the hero does, as that is what one chooses by. The tale is on the next page.
  const about = fitTo(
    say(heroes[hero].blurb, 0, 0, { ...bare, size: 25, color: "#d9d2ee" }),
    WIDTH,
  )
  const gauges = createGauges(hero)
  const oddName = fitTo(
    say(odd.name, 0, 0, { ...bare, size: 32, color: SEA }),
    WIDTH,
  )
  const blurb = say(odd.blurb, 0, 0, {
    ...bare,
    size: odd.isDouble ? 21 : 25,
    color: "#d9d2ee",
    wrap: WIDTH,
  })
  // The last one made gets its size last.
  whenSized(blurb, () => layOut({ about, oddName, blurb }, gauges, line))
  const text = new Container({
    children: [
      fitTo(
        say(heroes[hero].name, 0, 40, { ...bare, size: 44, color: GOLD }),
        WIDTH,
      ),
      say(name, 0, 76, { ...bare, size: 27 }),
      about,
      gauges,
      line,
      oddName,
      blurb,
    ],
  })
  const sign = createPart(star).view
  sign.position.set(-150, -290)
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

/** Three windows, with a ringer in each. The one that is chosen is lit. */
export const createRingersPage = (hands: Hands): Page => {
  const surface = createSurface("ringers")
  const stand = new Container()
  const purse = createPurse(1764, 58, 46)
  const hints = createHints(MIDDLE, 1050)
  /** Who has gold of theirs, if somebody does. */
  const owes = say("", MIDDLE, 104, { size: 28, color: GOLD })
  const content = new Container({
    children: [
      say("Choose your hero", MIDDLE, 48, { size: 58 }),
      owes,
      purse.view,
      stand,
      hints.view,
    ],
  })
  const view = new Container({ children: [surface.view, content] })
  let screen: Extract<Screen, { name: "ringers" }> | null = null
  let shown: {
    ringers: readonly Ringer[]
    all: ReturnType<typeof createRinger>[]
  } | null = null
  let chosen = -1
  let isLit = false
  let time = 0
  const stepsIn = createSteps()

  RINGER_WINDOWS.forEach(({ x, y }, i) => {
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

  const show = (ringers: readonly Ringer[], { ringers: before }: Guild) => {
    if (shown?.ringers === ringers) return shown.all
    for (const child of stand.removeChildren())
      child.destroy({ children: true })
    const all = ringers.map((ringer, i) => {
      const { x, y } = RINGER_WINDOWS[i]
      const made = createRinger(
        ringer,
        x,
        y - RINGER_STANDS,
        before.some(({ hero }) => hero === ringer.hero),
      )
      stand.addChild(made.view)
      return made
    })
    shown = { ringers, all }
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
      if (game.screen.name === "ringers") screen = game.screen
      if (!screen) return
      const all = show(screen.ringers, game.guild)
      const glow = surface.glow()
      const isNew = chosen !== screen.chosen
      if (isNew && chosen >= 0) all[screen.chosen]?.hop()
      if (glow && (isNew || !isLit)) {
        RINGER_WINDOWS.forEach(({ x, y }, i) => {
          const isChosen = i === screen?.chosen
          const from = { x, y: y - RINGER_STANDS }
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
        all.forEach((ringer, i) => ringer.step(i === chosen))
      }
      all.forEach((ringer, i) => ringer.draw(i === chosen, seconds))
      purse.draw(game.guild.gold, seconds)
      owes.text = reminder(game.guild.hoard, !!game.guild.hasMetHunter)
      hints.draw(
        [
          ["choose", "See another"],
          ["confirm", "Play this hero"],
        ],
        hands.device(),
      )
      content.alpha = part
      const { x, y } = RINGER_WINDOWS[chosen]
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
