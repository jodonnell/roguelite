import { Container, Graphics, Rectangle } from "pixi.js"
import { changeRow, setRow, SLOT_WORDS } from "@/src/draw/gear/card"
import {
  MATERIAL_COLORS,
  SET_COLORS,
  TIER_COLORS,
} from "@/src/draw/gear/colors"
import { createFramed } from "@/src/draw/gear/framed"
import { badgeOf, pictureOf } from "@/src/draw/gear/index"
import { materialGlass } from "@/src/draw/gear/materials"
import type { Light } from "@/src/draw/glass/filter"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { GO_PLACE } from "@/src/session/feathers"
import type { Screen } from "@/src/session/game"
import {
  CABINET,
  HEN_PLACE,
  placeInCabinet,
  placeOfPeg,
  placeOfPiece,
  shelfOf,
  type WardrobeChoice,
  wardrobePlaces,
} from "@/src/session/wardrobe"
import { foes } from "@/src/sim/foes"
import {
  countOf,
  type PieceName,
  pieceNames,
  pieceOf,
  setNames,
  setOf,
  sets,
  SOME,
} from "@/src/sim/gear"
import { compare } from "@/src/sim/gear/compare"
import { leaversOf, type Material, MATERIALS } from "@/src/sim/gear/materials"
import { SLOTS } from "@/src/sim/gear/piece"
import { TIERS } from "@/src/sim/gear/tiers"
import {
  goalOfGear,
  MOST_PEGS,
  type Order,
  orderOf,
  outfitOf,
  readinessOf,
} from "@/src/sim/gear/wardrobe"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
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

const PANEL = { x: 1640, width: 384, left: 1448 }
const PICTURE = 0.5
/** A mouse goes over others on its way to the panel. */
const POINTING_SECONDS = 0.09
const FLARE_SECONDS = 0.8
const OPEN = [["empty"]] as const
const BAR = { width: 108, height: 12, y: 53 }
/** So nearly there, a bar is worth looking at. */
const NEARLY = 0.6
const POUCH = { x: 892, y: 966, apart: 92 }
const bare = { isBare: true }

/** How much of what it takes is there: a bar that fills, and is gold when full. */
const createBar = () => {
  const view = new Graphics()
  let drawn = ""
  return {
    view,
    draw(part: number | null, isGoal: boolean) {
      const now = `${part?.toFixed(2)} ${isGoal}`
      if (now === drawn) return
      drawn = now
      view.clear()
      if (part === null) return
      const { width, height } = BAR
      const isFull = part >= 1
      const color = isFull ? "#ffd24a" : isGoal ? "#ffb04a" : "#8f8fd0"
      view.roundRect(-width / 2 - 4, -4, width + 8, height + 8, 9).fill(INK)
      view.roundRect(-width / 2, 0, width, height, 5).fill("#2c2c62")
      if (part > 0.03) {
        const long = Math.max(8, width * part)
        view.roundRect(-width / 2, 0, long, height, 5)
        view.fill({ color, alpha: isFull || part > NEARLY ? 1 : 0.7 })
      }
      if (!isFull) return
      // An arrow: it can go up now.
      view
        .poly([-15, 9, 0, -15, 15, 9, 6, 9, 6, 20, -6, 20, -6, 9])
        .fill("#ffe58a")
        .stroke({ color: INK, width: 5, join: "round", alignment: 0 })
    },
  }
}

const createCell = (name: PieceName) => {
  const { x, y } = placeOfPiece(name)
  const picture = new Container({ y: -8 })
  picture.scale.set(PICTURE)
  const bar = createBar()
  bar.view.y = BAR.y - BAR.height / 2
  const hook = new Graphics()
  const view = new Container({ x, y, children: [picture, bar.view, hook] })
  const spring = createSpring(1, { stiffness: 0.2, damping: 0.7 })
  let shown = ""
  return {
    view,
    kick: (by = 0.14) => spring.kick(by),
    step: () => picture.scale.set(PICTURE * spring.step(1)),
    draw(legacy: Legacy, goal: string | undefined) {
      const { has, known, outfit } = legacy.gear
      const tier = has[name]
      const isKnown = known.includes(setOf(name)) || tier !== undefined
      const isWorn = outfit[pieceOf(name).slot] === name
      bar.draw(readinessOf(legacy, name), goal === name)
      const now = `${tier} ${isKnown} ${isWorn}`
      if (now === shown) return
      shown = now
      for (const child of picture.removeChildren()) {
        child.destroy({ children: true })
      }
      picture.addChild(
        createPart(pictureOf({ piece: name, tier: tier ?? 0 })).view,
      )
      // What isn't there is only a shape.
      picture.tint =
        tier !== undefined ? "#ffffff" : isKnown ? "#4c4c92" : "#17153a"
      picture.alpha = isKnown ? 1 : 0.75
      hook.clear()
      if (tier === undefined) return
      const [bright] = TIER_COLORS[tier]
      const { width, height } = CABINET
      // Its metal around the arch, and a tag on what goes along.
      hook
        .roundRect(-width / 2 + 9, -height / 2 + 6, width - 18, height - 13, 26)
        .stroke({ color: bright, width: isWorn ? 6 : 3, alpha: 0.95 })
      if (!isWorn) return
      hook
        .circle(width / 2 - 24, -height / 2 + 24, 17)
        .fill("#ffd24a")
        .stroke({ color: INK, width: 5 })
      hook
        .moveTo(width / 2 - 32, -height / 2 + 24)
        .lineTo(width / 2 - 26, -height / 2 + 31)
        .lineTo(width / 2 - 16, -height / 2 + 17)
        .stroke({ color: INK, width: 5, cap: "round", join: "round" })
    },
  }
}

/** The sign of a set and its name, over its column. */
const createSign = (column: number) => {
  const set = setNames[column]
  const { x } = placeInCabinet(column, 0)
  const badge = createPart(badgeOf(set)).view
  badge.scale.set(0.27)
  const [, pale] = SET_COLORS[set]
  const name = say(sets[set].name, 22, 0, { size: 25, color: pale })
  fitTo(name, CABINET.width - 66)
  const view = new Container({
    x,
    y: CABINET.y - 43,
    children: [badge, name],
  })
  badge.x = -CABINET.width / 2 + 32
  return { view, name, set }
}

const createPouch = (material: Material, i: number) => {
  const picture = createPart(materialGlass[material]).view
  picture.scale.set(0.27)
  picture.y = -12
  const [, pale] = MATERIAL_COLORS[material]
  const count = say("", 0, 32, { size: 28, color: pale })
  const view = new Container({
    x: POUCH.x + i * POUCH.apart,
    y: POUCH.y,
    children: [picture, count],
  })
  return { view, count, material }
}

/** Has everybody who leaves this in a few words. */
const whoLeaves = (material: Material): string => {
  if (material === "glass") return "Nearly everybody leaves glass."
  const names = leaversOf(material)
    .filter((name) => !("isBoss" in foes[name] && foes[name].isBoss))
    .map((name) => foes[name].name)
  const last = names.pop()
  const all = names.length > 0 ? `${names.join(", ")} or ${last}` : last
  return `More ${material}: ${all}.`
}

/** Where the family's things hang, and get finer. */
export const createWardrobePage = (hands: Hands): Page => {
  const surface = createSurface("wardrobe")
  preloadGlass(Object.values(materialGlass))
  const purse = createPurse(PANEL.x, 76, 58)
  const cells = new Map(pieceNames.map((name) => [name, createCell(name)]))
  const signs = setNames.map((_, i) => createSign(i))
  const pouches = MATERIALS.map(createPouch)
  const shelves = SLOTS.map((slot) =>
    say(
      {
        head: "head",
        body: "body",
        hand: "hand",
        feet: "feet",
        keepsake: "keep\nsake",
      }[slot],
      92,
      placeInCabinet(0, shelfOf(slot)).y,
      { size: 27, color: PALE },
    ),
  )
  const pegs = new Container()
  const pegBar = createBar()
  const pegWords = say("", 0, 0, { size: 40, color: "#a3a3e2" })
  const ring = new Graphics()
  const shards = createShards()
  const panel = new Container()
  const doorName = say("Up to the belfry", GO_PLACE.x, GO_PLACE.y - 22, {
    size: 42,
  })
  const goHint = createHints(GO_PLACE.x, GO_PLACE.y + 36, 27)
  const wearHint = createHints(PANEL.x, 716, 26)
  const makeHint = createHints(PANEL.x, 764, 26)
  wearHint.view.hitArea = new Rectangle(-180, -23, 360, 46)
  makeHint.view.hitArea = new Rectangle(-180, -23, 360, 46)
  wearHint.view.on("pointertap", () => hands.press("confirm"))
  makeHint.view.on("pointertap", () =>
    hands.press(isOwned ? "attack" : "confirm"),
  )
  for (const { view } of [wearHint, makeHint]) view.cursor = "pointer"
  const content = new Container({
    children: [
      ...shelves,
      ...signs.map(({ view }) => view),
      ...[...cells.values()].map(({ view }) => view),
      pegs,
      pegWords,
      pegBar.view,
      ...pouches.map(({ view }) => view),
      say("Hen", HEN_PLACE.x, HEN_PLACE.y + 4, { size: 29 }),
      ring,
      panel,
      doorName,
      goHint.view,
      wearHint.view,
      makeHint.view,
      purse.view,
      shards.view,
    ],
  })
  const view = new Container({ children: [surface.view, content] })

  let screen: Extract<Screen, { name: "wardrobe" }> | null = null
  let isOwned = false
  let shown = ""
  let portrait: ReturnType<typeof createPortrait> | null = null
  let fresh = 0
  let isLit = false
  let has: Legacy["gear"]["has"] = {}
  let pegCount = 0
  let pegsShown = ""
  let refusals = 0
  let time = 0
  let flare: { x: number; y: number; age: number } | null = null
  let pointed: { choice: WardrobeChoice; seconds: number } | null = null
  const stepsIn = createSteps()
  const springs = [GO_PLACE.x, GO_PLACE.y].map((start) =>
    createSpring(start, { stiffness: 0.3, damping: 0.62 }),
  )

  const aim = (
    choice: WardrobeChoice,
    x: number,
    y: number,
    box: Rectangle,
  ) => {
    const target = new Container({
      x,
      y,
      eventMode: "static",
      cursor: "pointer",
      hitArea: box,
    })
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
    content.addChildAt(target, 0)
    return target
  }
  const { width, height } = CABINET
  const cellBox = new Rectangle(-width / 2, -height / 2, width, height)
  for (const [name, { x, y }] of wardrobePlaces(0)) {
    if (name === "go") aim(name, x, y, new Rectangle(-220, -98, 440, 190))
    else if (name === "hen") aim(name, x, y, new Rectangle(-50, -60, 100, 120))
    else if (name !== "peg") aim(name, x, y, cellBox)
  }
  const pegTarget = aim("peg", 0, 0, new Rectangle(-50, -50, 100, 100))

  /** Lights what the family has, and the pegs, from the way that it came. */
  const light = ({ gear }: Legacy, from: { x: number; y: number }) => {
    const glow = surface.glow()
    if (!glow) return
    const way = { from, speed: 1700 }
    glow.turn("wall", 0.3)
    glow.turn("wood", 0.85, way)
    glow.turn("gilt", 0.9, way)
    glow.turn("rail", 0.7, way)
    glow.turn("frame", 0.8, way)
    glow.turn("panel", 0.8)
    for (const set of setNames) {
      glow.turn(`${set} sign`, gear.known.includes(set) ? 0.85 : 0, way)
    }
    for (const name of pieceNames) {
      const tier = gear.has[name]
      const isWorn = gear.outfit[pieceOf(name).slot] === name
      const known = gear.known.includes(setOf(name)) ? 0.16 : 0
      const level = tier === undefined ? known : isWorn ? 1 : 0.42 + tier * 0.05
      glow.turn(`${name} cell`, level, way)
    }
    for (let peg = 0; peg < MOST_PEGS; peg += 1) {
      glow.turn(`peg ${peg}`, peg < gear.pegs ? 0.9 : 0, way)
    }
  }

  const celebrate = (
    at: { x: number; y: number },
    tier: number,
    group: string,
  ) => {
    flare = { ...at, age: 0 }
    const colors = ["#ffffff", ...TIER_COLORS[tier]]
    shards.star(at, 110 + tier * 26)
    const count = 26 + tier * 14
    shards.burst(at, { count, colors, vy: -7, speed: 12 + tier * 2, size: 20 })
    const glow = surface.glow()
    glow?.flash(group, { from: at, speed: 900, flash: 1 })
    for (const one of ["gilt", "wood"]) {
      glow?.flash(one, { from: at, speed: 1500, flash: 0.25 })
    }
    fresh = Math.min(fresh, 0.5)
  }

  const drawPegs = ({ gear }: Legacy) => {
    const now = JSON.stringify([gear.outfit, gear.has, gear.pegs])
    if (now === pegsShown) return
    pegsShown = now
    for (const child of pegs.removeChildren()) child.destroy({ children: true })
    const worn = Object.values(outfitOf(gear))
    for (let peg = 0; peg < gear.pegs; peg += 1) {
      const { x, y } = placeOfPeg(peg)
      const item = worn[peg]
      if (item) {
        const picture = createPart(pictureOf(item)).view
        picture.scale.set(0.34)
        picture.position.set(x, y)
        pegs.addChild(picture)
      } else {
        const knob = new Graphics().circle(x, y, 9).fill("#ffd564")
        knob.stroke({ color: INK, width: 5 })
        pegs.addChild(knob)
      }
    }
  }

  /** What it costs: each thing with how much of it there is. */
  const addOrder = (legacy: Legacy, order: Order, y: number) => {
    const wanted = [
      ...MATERIALS.flatMap((what) => {
        const need = order.materials[what] ?? 0
        return need > 0
          ? [{ what, need, have: legacy.gear.materials[what] }]
          : []
      }),
      { what: "gold" as const, need: order.gold, have: legacy.gold },
    ]
    const apart = PANEL.width / wanted.length
    wanted.forEach(({ what, need, have }, i) => {
      const x = PANEL.left + (i + 0.5) * apart
      const isEnough = have >= need
      if (what === "gold") {
        const coin = new Graphics({ x: x - 38, y })
        drawCoin(coin, 0, 0, 19)
        panel.addChild(coin)
      } else {
        const picture = createPart(materialGlass[what]).view
        picture.scale.set(0.24)
        picture.position.set(x - 38, y)
        panel.addChild(picture)
      }
      const text = isEnough || what === "gold" ? `${need}` : `${have} / ${need}`
      const count = say(text, x - 12, y, {
        size: 29,
        color: isEnough ? "#ffe9a8" : "#a3a3d2",
      })
      count.anchor.set(0, 0.5)
      panel.addChild(count)
    })
  }

  const tellGo = (legacy: Legacy, heir: Heir) => {
    const worn = outfitOf(legacy.gear)
    portrait = createPortrait(
      heir.hero,
      { width: 330, height: 300, scale: 1.6 },
      worn,
    )
    portrait.view.position.set(PANEL.x, 496)
    const { health, damage, speed } = statsOf(
      heir,
      legacy.levels,
      null,
      worn,
      legacy.deeds,
    )
    const own = statsOf(heir, legacy.levels, null, {}, legacy.deeds)
    const gains = [
      health > own.health ? `+${health - own.health} health` : "",
      damage > own.damage
        ? `+${Math.round((damage / own.damage - 1) * 100)}% blows`
        : "",
      speed > own.speed
        ? `+${Math.round((speed / own.speed - 1) * 100)}% speed`
        : "",
    ].filter(Boolean)
    panel.addChild(
      portrait.view,
      fitTo(
        say(heir.name, PANEL.x, 546, { ...bare, size: 40, color: GOLD }),
        PANEL.width,
      ),
      say(heroes[heir.hero].name, PANEL.x, 586, { ...bare, size: 27 }),
      say(
        gains.length > 0 ? gains.join("   ") : "Nothing hangs on the pegs.",
        PANEL.x,
        640,
        { ...bare, size: 27, color: gains.length > 0 ? SEA : PALE },
      ),
    )
    const woken = setNames.filter((set) => countOf(worn, set) >= SOME)
    woken.slice(0, 2).forEach((set, i) => {
      const rows = setRow(set, 0, countOf(worn, set), 0, PANEL.width)
      const row = new Container({ children: rows })
      row.position.set(PANEL.left, 692 + i * 42)
      panel.addChild(row)
    })
  }

  const tellPeg = (legacy: Legacy) => {
    const { pegs: count } = legacy.gear
    const order = orderOf(legacy.gear, "peg")
    panel.addChild(
      say("One more peg", PANEL.x, 330, { ...bare, size: 44, color: GOLD }),
      say(
        `An heir can set out in as many pieces as there are pegs. Now that is ${count}.`,
        PANEL.x,
        440,
        { ...bare, size: 28, wrap: PANEL.width - 30 },
      ),
    )
    if (order) addOrder(legacy, order, 600)
  }

  const tellPiece = (legacy: Legacy, heir: Heir, name: PieceName) => {
    const { gear } = legacy
    const set = setOf(name)
    const tier = gear.has[name]
    const { x, width: wide, left } = PANEL
    const [bright] = TIER_COLORS[tier ?? 0]
    if (tier === undefined && !gear.known.includes(set)) {
      panel.addChild(
        say("Nobody has seen it", x, 370, { ...bare, size: 38, color: PALE }),
        say(
          "Once an heir finds something of this set, the workshop can make the rest of it.",
          x,
          480,
          { ...bare, size: 28, wrap: wide - 30 },
        ),
      )
      return
    }
    const picture = createFramed({ piece: name, tier: tier ?? 0 }, 150)
    picture.position.set(x, 238)
    if (tier === undefined) picture.alpha = 0.6
    const { name: title, slot } = pieceOf(name)
    const under =
      tier === undefined
        ? `not made yet, ${SLOT_WORDS[slot]}`
        : `${TIERS[tier]}, ${SLOT_WORDS[slot]}`
    panel.addChild(
      picture,
      fitTo(say(title, x, 342, { ...bare, size: 38, color: GOLD }), wide),
      say(under, x, 378, { ...bare, size: 25, color: bright }),
    )
    // What it does now, or what one tier more would add.
    const order = orderOf(gear, name)
    const isMade = tier !== undefined
    const worn = isMade && order ? { [slot]: { piece: name, tier } } : {}
    const next = { piece: name, tier: isMade && order ? tier + 1 : (tier ?? 0) }
    const { changes } = compare(
      { heir, levels: legacy.levels, weapon: null, gear: { worn } },
      next,
    )
    const rows = new Container({ x: left - 14, y: 416 })
    changes.slice(0, 3).forEach((change, i) => {
      rows.addChild(...changeRow(change, i * 32, wide + 20))
    })
    panel.addChild(rows)
    let y = 416 + Math.min(3, changes.length) * 32 + 8
    const count = countOf(outfitOf(gear), set)
    const row = new Container({
      x: left - 14,
      y,
      children: setRow(set, count, count, 0, wide + 20),
    })
    const { two, four } = sets[set]
    const does = say(count < SOME ? `2: ${two}` : `4: ${four}`, x, 0, {
      ...bare,
      size: 24,
      wrap: wide + 14,
    })
    y += 22
    does.y = y + does.height / 2
    panel.addChild(row, does)
    if (!order) {
      const text =
        tier === TIERS.length - 1 ? "None is finer" : "Only a castle has finer"
      panel.addChild(say(text, x, 676, { ...bare, size: 26, color: SEA }))
      return
    }
    addOrder(legacy, order, 672)
    const [lacks] = MATERIALS.filter(
      (one) => (order.materials[one] ?? 0) > gear.materials[one],
    )
    if (lacks) {
      panel.addChild(
        say(whoLeaves(lacks), x, isMade ? 764 : 738, {
          ...bare,
          size: 21,
          color: PALE,
          wrap: wide - 30,
        }),
      )
    }
  }

  const tell = (legacy: Legacy, choice: WardrobeChoice, heir: Heir) => {
    const key = JSON.stringify([choice, heir, legacy.gold, legacy.gear])
    if (key === shown) return
    if (!shown.startsWith(JSON.stringify([choice, heir]).slice(0, -1)))
      fresh = 0
    shown = key
    portrait = null
    for (const child of panel.removeChildren())
      child.destroy({ children: true })
    if (choice === "go") tellGo(legacy, heir)
    else if (choice === "peg") tellPeg(legacy)
    else if (choice === "hen") {
      panel.addChild(
        say("Back to the hen", PANEL.x, 400, {
          ...bare,
          size: 42,
          color: GOLD,
        }),
        say("She has feathers left, and wants your gold too.", PANEL.x, 490, {
          ...bare,
          size: 28,
          wrap: PANEL.width - 40,
        }),
      )
    } else tellPiece(legacy, heir, choice)
  }

  /** The ring lies around whatever is chosen, in its own shape. */
  const drawRing = (choice: WardrobeChoice) => {
    ring.clear()
    if (choice === "go") return
    const isCell = choice !== "peg" && choice !== "hen"
    for (const [color, wide] of [
      [INK, 13],
      ["#fffbe8", 6],
    ] as const) {
      if (isCell) {
        ring.roundRect(-width / 2 + 2, -height / 2, width - 4, height, 28)
      } else ring.circle(0, 0, 52)
      ring.stroke({ color, width: wide })
    }
  }

  const lightsNow = (): Light[] => {
    const [x, y] = springs.map((spring) => spring.now())
    const lights: Light[] = [
      { x, y, reach: 250, color: [1, 0.82, 0.5], strength: 0.75 },
      {
        x: 740 + Math.cos(time * 0.29) * 520,
        y: 480 + Math.sin(time * 0.43) * 300,
        reach: 480,
        color: [0.75, 0.85, 1],
        strength: 0.32,
      },
    ]
    if (flare) {
      const part = flare.age / FLARE_SECONDS
      lights.push({
        x: flare.x,
        y: flare.y,
        reach: 260 + 560 * part,
        color: [1, 0.88, 0.62],
        strength: 2.6 * (1 - part) ** 2,
      })
    }
    return lights
  }

  /** What was made since the last picture, and what was put on or taken off. */
  const notice = (legacy: Legacy) => {
    const { gear } = legacy
    for (const name of pieceNames) {
      const tier = gear.has[name]
      if (tier === undefined || tier === has[name]) continue
      celebrate(placeOfPiece(name), tier, `${name} cell`)
      cells.get(name)?.kick(0.3)
    }
    if (gear.pegs > pegCount) {
      celebrate(placeOfPeg(gear.pegs - 1), 1, `peg ${gear.pegs - 1}`)
    }
    has = { ...gear.has }
    pegCount = gear.pegs
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ legacy }) {
      isLit = false
      has = { ...legacy.gear.has }
      pegCount = legacy.gear.pegs
      refusals = 0
      shown = ""
      pointed = null
      flare = null
      shards.clear()
      surface.glow()?.darken()
      const start = [GO_PLACE.x, GO_PLACE.y]
      springs.forEach((spring, i) => spring.set(start[i]))
    },
    draw(game, { seconds, shown: part }) {
      time += seconds
      if (game.screen.name === "wardrobe") screen = game.screen
      if (!screen) return
      if (pointed) {
        pointed.seconds += Math.min(seconds, POINTING_SECONDS / 3)
        if (pointed.seconds >= POINTING_SECONDS) {
          hands.choose(pointed.choice)
          pointed = null
        }
      }
      const { chosen, heir } = screen
      const { legacy } = game
      const { gear } = legacy
      notice(legacy)
      if (!isLit && surface.glow()) {
        isLit = true
        light(legacy, { x: 740, y: 1000 })
      } else if (isLit) {
        light(legacy, wardrobePlaces(gear.pegs).get(chosen) ?? GO_PLACE)
      }
      if (screen.refusals > refusals) {
        refusals = screen.refusals
        purse.shake()
        if (chosen !== "go" && chosen !== "hen" && chosen !== "peg") {
          cells.get(chosen)?.kick(-0.1)
        }
      }
      const isGoing = chosen === "go"
      surface.glow()?.turn("door", isGoing ? 1 : 0.35, {
        from: { x: GO_PLACE.x, y: GO_PLACE.y + 90 },
        speed: 1500,
        flash: isGoing ? 0.3 : 0,
      })
      surface.glow()?.turn("hen", chosen === "hen" ? 1 : 0.45)

      const place = wardrobePlaces(gear.pegs).get(chosen) ?? GO_PLACE
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        springs[0].step(place.x)
        springs[1].step(place.y)
        shards.step(OPEN)
        for (const cell of cells.values()) cell.step()
      }
      const [x, y] = springs.map((spring) => spring.now())
      drawRing(chosen)
      ring.position.set(x, y)
      ring.scale.set(1 + 0.015 * Math.sin(time * 5))
      shards.draw(0)
      if (flare) {
        flare.age += seconds
        if (flare.age > FLARE_SECONDS) flare = null
      }

      const goal = goalOfGear(legacy)?.what
      for (const cell of cells.values()) cell.draw(legacy, goal)
      for (const { name, set, view: sign } of signs) {
        const isKnown = gear.known.includes(set)
        sign.alpha = isKnown ? 1 : 0.4
        name.text = isKnown ? sets[set].name : "?"
      }
      for (const { count, material } of pouches) {
        count.text = String(gear.materials[material])
      }
      drawPegs(legacy)
      const isMore = gear.pegs < MOST_PEGS
      const next = placeOfPeg(gear.pegs)
      pegWords.text = isMore ? "+" : ""
      pegWords.position.set(next.x, next.y - 6)
      pegBar.view.position.set(next.x, next.y + 30)
      pegBar.view.scale.set(0.8)
      pegBar.draw(isMore ? readinessOf(legacy, "peg") : null, false)
      pegTarget.position.set(next.x, next.y)
      pegTarget.eventMode = isMore ? "static" : "none"

      purse.draw(legacy.gold, seconds)
      tell(legacy, chosen, heir)
      fresh = Math.min(1, fresh + seconds * 7)
      panel.alpha = fresh
      panel.y = (1 - fresh) * 14
      portrait?.fit()

      const [first] = heir.name.split(" ")
      goHint.draw(
        isGoing ? [["confirm", `${first} sets out`]] : [],
        hands.device(),
      )
      doorName.style.fill = isGoing ? "#fffbe8" : CREAM
      const isPiece = !isGoing && chosen !== "hen"
      const ready = isPiece ? readinessOf(legacy, chosen) : null
      isOwned = isPiece && chosen !== "peg" && gear.has[chosen] !== undefined
      const isWorn =
        isOwned && Object.values<string>(gear.outfit).includes(chosen)
      const canMake = ready !== null && ready >= 1
      wearHint.view.eventMode = isOwned ? "static" : "none"
      makeHint.view.eventMode = canMake ? "static" : "none"
      const isFull =
        isOwned &&
        !isWorn &&
        chosen !== "go" &&
        chosen !== "hen" &&
        chosen !== "peg" &&
        !gear.outfit[pieceOf(chosen).slot] &&
        Object.keys(gear.outfit).length >= gear.pegs
      const wearing = isWorn
        ? "Leave it here"
        : isFull
          ? "No peg is free"
          : "Take it along"
      wearHint.draw(
        isOwned
          ? [["confirm", wearing]]
          : chosen === "hen"
            ? [["confirm", "Go back"]]
            : [],
        hands.device(),
      )
      wearHint.view.alpha = isFull ? 0.5 : 1
      makeHint.draw(
        canMake
          ? [isOwned ? ["attack", "Make it finer"] : ["confirm", "Make it"]]
          : [],
        hands.device(),
      )
      content.alpha = part
      surface.draw(seconds, part, lightsNow())
    },
  }
}
