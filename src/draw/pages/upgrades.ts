import { Container, Graphics, Rectangle } from "pixi.js"
import { GO_PLACE, TAIL } from "@/src/session/feathers"
import { DOOR_PLACES, isHenDoor } from "@/src/session/doors"
import type { Game, Screen } from "@/src/session/game"
import { heroes } from "@/src/sim/heroes"
import { affordable, costOf, type Legacy } from "@/src/sim/legacy"
import { statsOf } from "@/src/sim/heirs"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { NUMBERS, sayNumber } from "@/src/sim/upgrades/numbers"
import { branchOf, heroOf, PLUMES, priceOf } from "@/src/sim/upgrades/tree"
import type { Plume, Upgrade } from "@/src/sim/upgrades/upgrade"
import type { Light } from "@/src/draw/glass/filter"
import { arch } from "@/src/draw/glass/shapes"
import { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { BRANCH_COLORS } from "@/src/draw/upgrades/colors"
import { createDemoStage } from "@/src/draw/upgrades/demos/stage"
import { createPicture, SHADE } from "@/src/draw/upgrades/picture"
import { whenSized } from "@/src/draw/words"
import {
  atFrame,
  createHenCamera,
  isSeenWhole,
  onPage,
  WINDOW,
} from "./hen/camera"
import { EYE_REACH, type Feather } from "./hen/feather"
import { createTail } from "./hen/tail"
import { createHenDoors, tellDoor } from "./henDoors"
import { createHints } from "./keys"
import { hintOf, runsLine } from "./needs"
import { oddnessOf } from "./oddness"
import type { Hands, Page } from "./page"
import { createPointer } from "./pointer"
import { createPortrait } from "./portrait"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import {
  CREAM,
  createPurse,
  drawCoin,
  fitTo,
  GOLD,
  PALE,
  say,
  SEA,
} from "./text"

type Choice = Extract<Screen, { name: "upgrades" }>["chosen"]

const names = Object.keys(upgrades) as UpgradeName[]
const PANEL = { x: 1640, width: 380 }
/** Where it says what is odd about who goes: under its name, and over the tale. */
const ODD = { top: 604, middle: 636, gap: 6 }
/**
 * A mouse has to stay on a feather for so long to choose it. The way to what the
 * panel says goes over other feathers.
 */
const POINTING_SECONDS = 0.09
/** How long the light of a purchase takes to go. */
const FLARE_SECONDS = 0.9
/** For so long the number that was bought pops out. */
const POP_SECONDS = 0.45
/** Its shock goes through the other feathers so many pixels in a second. */
const SHOCK = { speed: 1500, reach: 560 }
/** Splinters fall through the page without landing. */
const OPEN = [["empty"]] as const

/** The middle of the window in which it is shown what an upgrade does. */
const DEMO_Y = 281

/** A number as it is now, and as it would be: "Health 62 > 70". */
const numbersOf = (word: string, now: string, next: string | null) => {
  const { x } = PANEL
  const bare = { isBare: true }
  const label = say(word, x, 572, { ...bare, size: 24, color: PALE })
  if (next === null) {
    return [label, say(now, x, 612, { ...bare, size: 46, color: SEA })]
  }
  const arrow = new Graphics()
    .poly([x - 9, 600, x + 11, 613, x - 9, 626])
    .fill(CREAM)
  return [
    label,
    say(now, x - 84, 612, { ...bare, size: 40, color: CREAM }),
    arrow,
    say(next, x + 88, 612, { ...bare, size: 50, color: GOLD }),
  ]
}

const BAR = { y: 759, width: 300, height: 14 }

/** How much of the price is there, from 0 to 1. */
const nearness = (part: number) => {
  const { y, width, height } = BAR
  const x = PANEL.x - width / 2
  return new Graphics()
    .rect(x, y, width, height)
    .fill("#120e24")
    .stroke({ color: INK, width: 5 })
    .rect(x, y, width * Math.max(0.02, part), height)
    .fill(GOLD)
}

/** The hen's tail, where the gold of those who fell goes. */
export const createUpgradesPage = (hands: Hands): Page => {
  const surface = createSurface("upgrades")
  const purse = createPurse(PANEL.x, 76, 58)
  const pointer = createPointer()
  const ring = new Graphics()
  ring.circle(0, 0, EYE_REACH + 3).stroke({ color: INK, width: 12 })
  ring.circle(0, 0, EYE_REACH + 3).stroke({ color: "#fffbe8", width: 6 })
  const shards = createShards()
  const beyond = new Graphics()
  const tail = createTail(shards)
  const camera = createHenCamera()
  /** Behind what is chosen, which alone has a glow. */
  const glowing = new Graphics()
  glowing.blendMode = "add"
  /** The light that comes in through a feather as it is paid for. */
  const rays = new Graphics()
  rays.blendMode = "add"
  const panel = new Container()
  /** A hero does what the chosen one brings, over and over. */
  const demo = createDemoStage(hands.comfort)
  demo.view.position.set(PANEL.x, DEMO_Y)
  const doorName = say("Enter the castle", GO_PLACE.x, GO_PLACE.y - 22, {
    size: 42,
  })
  const setsOut = say("", GO_PLACE.x, GO_PLACE.y + 34, { size: 27 })
  const goHint = createHints(GO_PLACE.x, GO_PLACE.y + 36, 27)
  const buyHint = createHints(PANEL.x, 782)
  buyHint.view.hitArea = new Rectangle(-130, -36, 260, 72)
  buyHint.view.cursor = "pointer"
  buyHint.view.on("pointertap", () => hands.press("confirm"))
  const henDoors = createHenDoors(
    (door) => {
      pointed = door && { choice: door, seconds: 0 }
    },
    (door) => {
      hands.choose(door)
      hands.press("confirm")
    },
  )
  // In the corner beside the window, where nothing else is.
  const lookHint = createHints(178, 52, 25)
  /** Where she is. It is seen through the window, and moves behind it. */
  const targets = new Container()
  const world = new Container({
    children: [
      tail.back,
      glowing,
      tail.eyes,
      rays,
      ring,
      tail.tags,
      shards.view,
      targets,
    ],
  })
  const { x: middle, foot, width, height } = WINDOW
  const outline = [...arch(middle, foot, width, height)]
  const opening = new Graphics().poly(outline).fill("#ffffff")
  const land = new Container({ children: [opening, world], mask: opening })
  const edge = new Graphics().poly(outline)
  edge.stroke({ color: INK, width: 9, join: "round" })
  const content = new Container({
    children: [
      land,
      edge,
      beyond,
      pointer.view,
      demo.view,
      panel,
      doorName,
      setsOut,
      goHint.view,
      buyHint.view,
      lookHint.view,
      purse.view,
      henDoors.view,
    ],
  })
  const view = new Container({ children: [surface.view, content] })

  let screen: Extract<Screen, { name: "upgrades" }> | null = null
  let shown: {
    key: string
    portrait: ReturnType<typeof createPortrait> | null
  } | null = null
  /** From 0 to 1, as what the panel says comes in. */
  let fresh = 0
  let isLit = false
  let levels: Legacy["levels"] = {}
  let refusals = 0
  let time = 0
  let glowColor = ""
  /** The feather that was chosen last. */
  let last: UpgradeName | null = null
  /** What was just bought, until it has been shown off. */
  let bought: { name: UpgradeName; level: number; isFresh: boolean } | null =
    null
  /** The number that it has come to, which pops out as it does. */
  let popped: Container | null = null
  let popAge = POP_SECONDS
  let flare: { x: number; y: number; age: number; big: number } | null = null
  const stepsIn = createSteps()
  const springs = [TAIL.x, TAIL.y].map((start) =>
    createSpring(start, { stiffness: 0.3, damping: 0.62 }),
  )

  /** What the mouse is on, and for how long. */
  let pointed: { choice: Choice; seconds: number } | null = null

  const listenAt = (choice: Choice, target: Container) => {
    target.eventMode = "static"
    target.cursor = "pointer"
    target.on("pointerover", () => {
      pointed = { choice, seconds: 0 }
    })
    target.on("pointerout", () => {
      if (pointed?.choice === choice) pointed = null
    })
    target.on("pointertap", () => {
      hands.choose(choice)
      hands.press("confirm")
    })
  }
  const door = new Container({ ...GO_PLACE })
  door.hitArea = new Rectangle(-220, -98, 440, 190)
  listenAt("go", door)
  content.addChildAt(door, 0)
  /** What a mouse can point at, for each feather that has grown. */
  const pointers = new Map<UpgradeName, Container>()
  const fitTargets = () => {
    for (const [name, target] of pointers) {
      if (tail.feathers.has(name)) continue
      target.destroy()
      pointers.delete(name)
    }
    for (const [name, { place, size }] of tail.feathers) {
      if (pointers.has(name)) continue
      const target = new Container({ ...place })
      const reach = EYE_REACH * size
      target.hitArea = new Rectangle(-reach, -reach, reach * 2, reach * 2 + 34)
      listenAt(name, target)
      targets.addChild(target)
      pointers.set(name, target)
    }
  }
  const placeOf = (name: UpgradeName) => tail.feathers.get(name)?.place ?? TAIL
  const onStage = (place: Readonly<{ x: number; y: number }>) =>
    onPage(place, camera.now())

  const levelOf = (name: UpgradeName) => levels[name] ?? 0
  /** How much of what has a last level is lit. */
  const shareOf = () => {
    const ending = names.filter(
      (name) => (upgrades[name] as Upgrade).levels < 99,
    )
    const most = ending.reduce((sum, name) => sum + upgrades[name].levels, 0)
    return ending.reduce((sum, name) => sum + levelOf(name), 0) / most
  }

  /** The sky gets lighter with all that the family owns. The light comes from her. */
  const light = (place: Readonly<{ x: number; y: number }>, flash = 0) => {
    const glow = surface.glow()
    if (!glow) return
    const share = Math.sqrt(shareOf())
    const way = { from: onStage(place), speed: 1500, flash }
    glow.turn("wall", 0.3)
    glow.turn("frame", 0.55 + 0.45 * share, way)
    glow.turn("panel", 0.8)
    glow.turn("sky", 0.3 + 0.7 * share, way)
  }

  const celebrate = (name: UpgradeName) => {
    const at = placeOf(name)
    const isDone = levelOf(name) === upgrades[name].levels
    light(at, isDone ? 0.8 : 0.4)
    flare = { ...at, age: 0, big: isDone ? 1.5 : 1 }
    const colors = ["#ffffff", "#ffe27a", ...BRANCH_COLORS[branchOf(name)]]
    shards.star(at, isDone ? 190 : 140)
    shards.burst(at, {
      count: isDone ? 70 : 40,
      colors,
      vy: -7,
      speed: isDone ? 17 : 13,
      size: 21,
    })
    tail.feathers.get(name)?.light()
    fresh = Math.min(fresh, 0.5)
    bought = { name, level: levelOf(name), isFresh: true }
    popAge = 0
  }

  /** A feather springs out of the hen, or what was dark opens: both with splinters. */
  const herald = ({ name, place, kick }: Feather, what: "grows" | "opens") => {
    const isOpening = what === "opens"
    const colors = isOpening
      ? ["#4a4490", "#8f8fd0", "#ffffff", ...BRANCH_COLORS[branchOf(name)]]
      : ["#2a2560", "#4a4490", "#8f8fd0"]
    shards.star(place, isOpening ? 130 : 90)
    shards.burst(place, {
      count: isOpening ? 34 : 18,
      colors,
      vy: -5,
      speed: isOpening ? 12 : 9,
      size: 22,
    })
    surface.glow()?.flash("sky", {
      from: onStage(place),
      speed: 1300,
      flash: isOpening ? 0.5 : 0.35,
    })
    kick()
    if (isOpening && name === screen?.chosen) fresh = 0
  }

  const tell = (game: Game, choice: Choice) => {
    const { legacy } = game
    if (!screen) return
    const { heir } = screen
    const cost =
      choice === "go" || isHenDoor(choice) ? null : costOf(legacy, choice)
    const canPay = cost !== null && cost <= legacy.gold
    if (bought && !bought.isFresh && !demo.isShowingOff()) bought = null
    if (bought && bought.name !== choice) bought = null
    const key = JSON.stringify([
      heir,
      choice,
      bought?.level ?? null,
      cost,
      canPay,
      legacy.gold,
      tail.feathers.get(choice as UpgradeName)?.isDark(),
    ])
    if (shown?.key === key) return
    const isOther = !shown?.key.startsWith(
      JSON.stringify([heir, choice]).slice(0, -1),
    )
    if (isOther) fresh = 0
    for (const child of panel.removeChildren())
      child.destroy({ children: true })
    shown = { key, portrait: null }
    popped = null
    const { x, width } = PANEL
    const bare = { isBare: true }
    if (isHenDoor(choice)) {
      demo.show(null, 0, { heir, levels })
      tellDoor(panel, legacy, choice, PANEL)
      return
    }
    if (choice === "go") {
      demo.show(null, 0, { heir, levels })
      const portrait = createPortrait(heir.hero, {
        width: 330,
        height: 230,
        scale: 1.35,
      })
      portrait.view.position.set(x, 430)
      shown.portrait = portrait
      const odd = oddnessOf(heir)
      const blurb = say(odd.blurb, x, ODD.middle, {
        ...bare,
        size: odd.isDouble ? 21 : 26,
        wrap: width - 20,
      })
      const tale = say(heir.tale ?? "", x, 746, {
        ...bare,
        size: 23,
        color: "#d9d2ee",
        wrap: width - 30,
      })
      // Some have so much to say that it would reach up into the name of it.
      const fitBlurb = () => {
        const lowest = tale.y - tale.height / 2 - ODD.gap
        blurb.scale.set(1)
        blurb.scale.set(Math.min(1, (lowest - ODD.top) / blurb.height))
        blurb.y = Math.max(ODD.middle, ODD.top + blurb.height / 2)
      }
      whenSized(blurb, fitBlurb)
      whenSized(tale, fitBlurb)
      panel.addChild(
        portrait.view,
        fitTo(
          say(heir.name, x, 486, { ...bare, size: 42, color: GOLD }),
          width,
        ),
        say(heroes[heir.hero].name, x, 530, { ...bare, size: 28 }),
        fitTo(say(odd.name, x, 584, { ...bare, size: 30, color: SEA }), width),
        blurb,
        tale,
      )
      return
    }
    const {
      name,
      does,
      joke,
      brings,
      shows,
      levels: most,
    }: Upgrade = upgrades[choice]
    const onlyFor = heroOf(choice)
    const isClosed = tail.feathers.get(choice)?.isDark()
    const level = legacy.levels[choice] ?? 0
    const branch = onlyFor
      ? heroes[onlyFor].name
      : PLUMES[branchOf(choice) as Plume]
    const [, , branchColor] = BRANCH_COLORS[branchOf(choice)]
    // What was just bought is shown first, and only then the step after it.
    const from = bought ? level - 1 : level
    const next = Math.min(from + 1, most)
    const isShown = demo.show(
      isClosed ? null : choice,
      next,
      { heir, levels: legacy.levels },
      bought?.isFresh,
    )
    if (bought) bought.isFresh = false
    if (!isShown) {
      panel.addChild(
        say(branch, x, 176, { ...bare, size: 27, color: branchColor }),
      )
      const picture = createPicture(choice, 186)
      picture.position.set(x, DEMO_Y)
      if (isClosed) picture.tint = SHADE
      panel.addChild(picture)
    }
    if (isClosed) {
      panel.addChild(
        say("Still in the dark", x, 440, { ...bare, size: 40, color: PALE }),
        say(hintOf(legacy, choice), x, 570, {
          ...bare,
          size: 29,
          wrap: width - 20,
        }),
      )
      return
    }
    panel.addChild(
      fitTo(say(name, x, 430, { ...bare, size: 38, color: GOLD }), width),
    )
    if (most === Infinity) {
      const often =
        level === 0 ? "There is no end to it" : `Bought ${level} times`
      const said = level === 1 ? "Bought once" : often
      panel.addChild(say(said, x, 466, { ...bare, size: 24, color: SEA }))
    } else if (most > 1) {
      const pips = new Graphics()
      for (let i = 0; i < most; i += 1) {
        const at = x + (i - (most - 1) / 2) * 38
        pips.poly([at, 453, at + 13, 466, at, 479, at - 13, 466])
        pips
          .fill(i < level ? "#ffd24a" : "#3a3a78")
          .stroke({ color: INK, width: 4, join: "round" })
      }
      panel.addChild(pips)
    }
    // What it does comes first, and as large as there is room for.
    panel.addChild(say(does, x, 520, { ...bare, size: 34, wrap: width }))
    if (shows) {
      const { deeds } = legacy
      const at = (one: number) =>
        sayNumber(
          shows,
          statsOf(heir, { ...legacy.levels, [choice]: one }, { deeds }),
        )
      const hasNext = bought || cost !== null
      const numbers = numbersOf(
        NUMBERS[shows].word,
        at(from),
        hasNext ? at(next) : null,
      )
      panel.addChild(...numbers)
      if (bought) popped = numbers.at(-1) ?? null
    } else if (brings) {
      const line = say(brings[next - 1], x, 602, {
        ...bare,
        size: 25,
        color: cost === null && !bought ? PALE : GOLD,
        wrap: width - 16,
      })
      panel.addChild(line)
      if (bought) popped = line
    }
    const aside = { ...bare, size: 21, color: PALE, wrap: width }
    panel.addChild(
      bought
        ? say("It is yours!", x, 658, { ...bare, size: 30, color: SEA })
        : say(joke, x, 658, aside),
    )
    if (cost === null) {
      panel.addChild(
        say(
          upgrades[choice].hatches ? "Hatched" : "Complete, for good",
          x,
          726,
          {
            ...bare,
            size: 32,
            color: SEA,
          },
        ),
      )
      return
    }
    const price = say(String(cost), 0, 0, {
      ...bare,
      size: 46,
      color: canPay ? "#ffe9a8" : PALE,
    })
    price.anchor.set(0, 0.5)
    const coin = new Graphics()
    drawCoin(coin, 0, 2, 22)
    const long = 56 + price.width
    coin.position.set(x - long / 2 + 22, 706)
    price.position.set(x - long / 2 + 56, 706)
    panel.addChild(coin, price)
    if (level + 1 < most) {
      const text = `The step after it costs ${priceOf(choice, level + 1)}`
      panel.addChild(say(text, x, 744, { ...bare, size: 22, color: PALE }))
    }
    if (!canPay) {
      const missing = cost - legacy.gold
      const runs = runsLine(legacy, missing)
      const text = `${missing} more gold${runs ? `: ${runs}` : " needed"}`
      panel.addChild(
        nearness(legacy.gold / cost),
        fitTo(say(text, x, 789, { ...bare, size: 24, color: CREAM }), width),
      )
    }
  }

  const drawGlow = (name: UpgradeName) => {
    const [, color] = BRANCH_COLORS[branchOf(name)]
    if (color === glowColor) return
    glowColor = color
    glowing.clear()
    for (let reach = 164; reach > 66; reach -= 7) {
      glowing.circle(0, 0, reach).fill({ color, alpha: 0.055 })
    }
  }

  /** Gold shines at the frame where something can be bought beyond it. */
  const drawBeyond = (legacy: Legacy) => {
    beyond.clear()
    const view = camera.now()
    for (const { name, place, size, isOut } of tail.feathers.values()) {
      if (!isOut() || isSeenWhole(place, view, size)) continue
      const cost = costOf(legacy, name)
      if (cost === null || cost > legacy.gold) continue
      const { x, y } = atFrame(place, view, 30)
      const big = 23 + 3 * Math.sin(time * 4)
      beyond.poly([x, y - big, x + big, y, x, y + big, x - big, y])
      beyond.fill("#ffc93c").stroke({ color: INK, width: 6, join: "round" })
      beyond.circle(x - 4, y - 6, 5).fill("#fff3c4")
    }
  }

  const drawRays = () => {
    rays.clear()
    if (!flare) return
    const { x, y, age, big } = flare
    const part = age / FLARE_SECONDS
    const far = (160 + 520 * (1 - (1 - part) ** 3)) * big
    for (let i = 0; i < 14; i += 1) {
      const turn = (i / 14) * Math.PI * 2 + part * 0.35 + (i % 3) * 0.12
      const long = far * (i % 2 ? 0.6 : 1)
      const wide = (i % 2 ? 7 : 13) * (1 - part)
      const right = Math.cos(turn)
      const down = Math.sin(turn)
      const [fromX, fromY] = [x + right * 46, y + down * 46]
      // Spikes, one in another, so that they are brightest along their middle
      for (const size of [1, 0.55]) {
        rays.poly([
          fromX - down * wide * size,
          fromY + right * wide * size,
          x + right * long * (0.5 + size / 2),
          y + down * long * (0.5 + size / 2),
          fromX + down * wide * size,
          fromY - right * wide * size,
        ])
        rays.fill({ color: "#ffb648", alpha: 0.6 * (1 - part) })
      }
    }
    rays.circle(x, y, 60 + 90 * part * big)
    rays.fill({ color: "#fff0c0", alpha: 0.5 * (1 - part) ** 3 })
  }

  const lightsNow = (): Light[] => {
    const lights = henDoors.lights(time)
    if (flare) {
      const left = 1 - flare.age / FLARE_SECONDS
      lights.push({
        ...onStage(flare),
        reach: (300 + 700 * (1 - left)) * flare.big,
        color: [1, 0.86, 0.56],
        strength: 3 * left ** 2,
      })
    }
    const isGoing = screen?.chosen === "go"
    const { x, y } = isGoing ? GO_PLACE : onStage(ring)
    lights.push(
      { x, y, reach: 270, color: [1, 0.82, 0.5], strength: 0.85 },
      // Something goes by outside, and the lead glints.
      {
        x: TAIL.x + Math.cos(time * 0.31) * 480,
        y: 430 + Math.sin(time * 0.47) * 280,
        reach: 520,
        color: [0.75, 0.85, 1],
        strength: 0.34,
      },
    )
    return lights
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ legacy }) {
      isLit = false
      levels = { ...legacy.levels }
      refusals = 0
      pointed = null
      shown = null
      camera.reset()
      shards.clear()
      flare = null
      bought = null
      surface.glow()?.darken()
    },
    draw(game, { seconds, shown: part }) {
      time += seconds
      if (game.screen.name === "upgrades") screen = game.screen
      if (!screen) return
      if (pointed) {
        // One slow picture alone is no reason.
        pointed.seconds += Math.min(seconds, POINTING_SECONDS / 3)
        if (pointed.seconds >= POINTING_SECONDS) {
          hands.choose(pointed.choice)
          pointed = null
        }
      }
      const { chosen, heir } = screen
      const { legacy } = game
      const isAtDoor = chosen === "go" || isHenDoor(chosen)
      if (!isLit && surface.glow()) {
        isLit = true
        light(TAIL)
      }
      for (const name of names) {
        if ((legacy.levels[name] ?? 0) === levelOf(name)) continue
        levels = { ...legacy.levels }
        celebrate(name)
      }
      if (screen.refusals > refusals) {
        refusals = screen.refusals
        const feather = isAtDoor ? null : tail.feathers.get(chosen)
        if (!feather?.isDark()) purse.shake()
        feather?.kick()
      }
      const isGoing = chosen === "go"
      surface.glow()?.turn("door", isGoing ? 1 : 0.35, {
        from: { x: GO_PLACE.x, y: GO_PLACE.y + 90 },
        speed: 1500,
        flash: isGoing ? 0.3 : 0,
      })

      henDoors.draw(legacy, chosen, time)
      const steps = stepsIn(seconds)
      tail.draw(
        legacy,
        seconds,
        steps,
        ({ place, size }) => isSeenWhole(place, camera.now(), size),
        herald,
      )
      fitTargets()
      if (!isAtDoor) last = chosen
      const at = last ? placeOf(last) : TAIL
      camera.step(seconds, tail.places(), at, tail.news())
      const { x: atX, y: atY, zoom } = camera.now()
      const corner = onPage({ x: 0, y: 0 }, { x: atX, y: atY, zoom })
      world.position.set(corner.x, corner.y)
      world.scale.set(zoom)

      for (let i = 0; i < steps; i += 1) {
        springs[0].step(at.x)
        springs[1].step(at.y)
        shards.step(OPEN)
      }
      const [x, y] = springs.map((spring) => spring.now())
      const size = isAtDoor ? 1 : (tail.feathers.get(chosen)?.size ?? 1)
      ring.position.set(x, y)
      ring.visible = !isAtDoor
      ring.scale.set(size * (1 + 0.03 * Math.sin(time * 5)))
      glowing.visible = !isAtDoor
      glowing.position.set(x, y)
      glowing.scale.set(size)
      if (!isAtDoor) drawGlow(chosen)
      const tip = isGoing
        ? { x: GO_PLACE.x, y: GO_PLACE.y - 90 }
        : isHenDoor(chosen)
          ? { x: DOOR_PLACES[chosen].x, y: DOOR_PLACES[chosen].y - 36 }
          : onStage({ x, y: y - EYE_REACH * size })
      pointer.draw(tip.x, tip.y, seconds)
      shards.draw(0)
      if (flare) {
        const from = flare.age * SHOCK.speed
        flare.age += seconds
        const to = Math.min(SHOCK.reach, flare.age * SHOCK.speed)
        for (const { place, nudge } of tail.feathers.values()) {
          const far = Math.hypot(place.x - flare.x, place.y - flare.y)
          if (far > from && far <= to) nudge()
        }
        if (flare.age > FLARE_SECONDS) flare = null
      }
      drawRays()
      drawBeyond(legacy)

      purse.draw(legacy.gold, seconds)
      tell(game, chosen)
      fresh = Math.min(1, fresh + seconds * 7)
      demo.draw(steps)
      demo.view.alpha = fresh
      panel.alpha = fresh
      popAge += seconds
      const pop = Math.max(0, 1 - popAge / POP_SECONDS)
      popped?.scale.set(1 + 0.5 * pop ** 2)
      panel.y = (1 - fresh) * 14
      shown?.portrait?.fit()
      const [first] = heir.name.split(" ")
      // Whoever is offered something has to see how to go on without it.
      const isOffered = !isGoing && affordable(legacy).length > 0
      setsOut.text = isGoing || isOffered ? "" : `${first} is waiting`
      goHint.draw(
        isGoing
          ? [["confirm", `${first} sets out`]]
          : isOffered
            ? [["pause", "Keep the gold"]]
            : [],
        hands.device(),
      )
      doorName.style.fill = isGoing ? "#fffbe8" : CREAM

      const cost = isAtDoor ? null : costOf(legacy, chosen)
      const canPay = cost !== null && cost <= legacy.gold
      const does = canPay ? "Buy" : isHenDoor(chosen) ? "Go in" : null
      buyHint.view.eventMode = does ? "static" : "none"
      buyHint.draw(does ? [["confirm", does]] : [], hands.device())
      lookHint.draw([["look", "Look around"]], hands.device())
      content.alpha = part
      surface.draw(seconds, part, lightsNow())
    },
  }
}
