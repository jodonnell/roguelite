import { Container, Graphics, Rectangle } from "pixi.js"
import { printOf } from "@/src/draw/gear/blueprint"
import { changeRow, setRow, SLOT_WORDS } from "@/src/draw/gear/card"
import { BLUES, SET_COLORS, TIER_COLORS } from "@/src/draw/gear/colors"
import { createFramed } from "@/src/draw/gear/framed"
import { badgeOf, pictureOf } from "@/src/draw/gear/index"
import type { Light } from "@/src/draw/glass/filter"
import { createPart } from "@/src/draw/glass/part"
import { createShards } from "@/src/draw/glass/shards"
import { clamp01 } from "@/src/draw/between"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { GO_PLACE } from "@/src/session/feathers"
import type { Screen } from "@/src/session/game"
import {
  CABINET,
  isRackPlace,
  placeInRack,
  RACK,
  RACK_CELL,
  RACK_PLACES,
  type RackPlace,
  weaponAt,
  HEN_PLACE,
  placeInCabinet,
  placeOfPiece,
  shelfOf,
  type WardrobeChoice,
  wardrobePlaces,
} from "@/src/session/wardrobe"
import {
  countOf,
  type PieceName,
  pieceNames,
  pieceOf,
  type SetName,
  setNames,
  setOf,
  sets,
  SOME,
} from "@/src/sim/gear"
import { weaponFor } from "@/src/sim/gear/arms"
import { compare } from "@/src/sim/gear/compare"
import { feltIn } from "@/src/sim/gear/felt"
import { SLOTS } from "@/src/sim/gear/piece"
import { TIERS } from "@/src/sim/gear/tiers"
import { type Offer, offerOf, outfitOf } from "@/src/sim/gear/wardrobe"
import { type Heir, statsOf } from "@/src/sim/heirs"
import { foes } from "@/src/sim/foes"
import { heroes } from "@/src/sim/heroes"
import { tierOf } from "@/src/sim/weapons/rack"
import type { Legacy } from "@/src/sim/legacy"
import { whenSized } from "@/src/draw/words"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { createPointer } from "./pointer"
import { createPortrait } from "./portrait"
import { createRackCell, lookAtRack, pictureOfWeapon } from "./rack"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { createHalo, createTag } from "./tag"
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
const PICTURE = 0.44
/** How far over the name of a set its sign is. */
const SIGN_UP = 72
/** A mouse goes over others on its way to the panel. */
const POINTING_SECONDS = 0.09
const FLARE_SECONDS = 0.8
const OPEN = [["empty"]] as const
const bare = { isBare: true }
/** How brightly a place is lit, by what is in it. Worn things shine the most. */
const LIT = { empty: 0, known: 0.07, ready: 0.34, made: 0.24, worn: 1 }
/** What is worn is the largest, and in front of all else. */
const WORN = 1.16
/** How clear the picture is: what is worn, then what can be had now, then the rest. */
const CLEAR = {
  worn: "#ffffff",
  ready: "#f2f2ff",
  made: "#b3b1d0",
  later: "#7f83b4",
}

/** All that a place shows: what is there, what it costs, and whether it is worn. */
const lookOf = (legacy: Legacy, name: PieceName) => {
  const { has, outfit } = legacy.gear
  const offer = offerOf(legacy, name)
  return {
    tier: has[name],
    offer,
    isReady: offer !== null && offer.gold <= legacy.gold,
    isWorn: outfit[pieceOf(name).slot] === name,
  }
}

/** What a press does there, or null if there is nothing to do. */
const doesOf = ({ tier, isReady, isWorn }: ReturnType<typeof lookOf>) => {
  if (isReady) return tier === undefined ? "Make it" : "Make it better"
  if (tier !== undefined) return isWorn ? "Take it off" : "Put it on"
  return null
}

const MOST_FELT = 1
/** How many lines there is room for, with those. */
const MOST_ROWS = 3
/** What a piece does goes into one line up to so many letters. It takes the room of a row else. */
const ONE_LINE = 30
/** So long the blueprint is turned over, until the piece itself is there. */
const TURN_SECONDS = 0.5

const times = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`

/** What somebody can count in a fight, in plain words. */
const FELT_WORDS: Readonly<
  Record<ReturnType<typeof feltIn>[number]["what"], (now: number) => string>
> = {
  blows: (now) => `dies in ${times(now, "hit")}`,
  hits: (now) => `kills you in ${times(now, "hit")}`,
  fromBehind: (now) => `dies in ${times(now, "hit")} from behind`,
  dashes: (now) => `dies in ${times(now, "dash", "dashes")}`,
  plunges: (now) => `dies in ${times(now, "plunge")}`,
}

/** What the next heir feels of it, and whether it is for the better. */
const feltLines = (...[before, after, part]: Parameters<typeof feltIn>) =>
  feltIn(before, after, part).map(({ what, foe, was, now }) => {
    const before = was === Infinity ? "" : `, not ${was}`
    return {
      isBetter: what === "hits" ? now > was : now < was,
      words: `${foes[foe].name} ${FELT_WORDS[what](now)}${before}`,
    }
  })

/** Whether the family has anything of a set, be it a blueprint. */
const isSeen = ({ gear }: Legacy, set: SetName) =>
  pieceNames.some((name) => setOf(name) === set && name in gear.prints)

const createCell = (name: PieceName) => {
  const { x, y } = placeOfPiece(name)
  const picture = new Container({ y: -14 })
  picture.scale.set(PICTURE)
  const halo = createHalo(CABINET.width / 2 - 12, CABINET.height / 2 - 10)
  const frame = new Graphics()
  const tag = new Container({ x, y })
  const view = new Container({ x, y, children: [halo, picture, frame] })
  const spring = createSpring(1, { stiffness: 0.2, damping: 0.7 })
  let shown = ""
  let isReady = false
  let large = PICTURE
  return {
    view,
    /** What it costs, which lies over all rings. */
    tag,
    kick: (by = 0.14) => spring.kick(by),
    step: () => picture.scale.set(large * spring.step(1)),
    draw(legacy: Legacy, time: number) {
      // What can be made now beats a little.
      tag.scale.set(isReady ? 1 + 0.045 * Math.sin(time * 4.4) : 1)
      const look = lookOf(legacy, name)
      const now = JSON.stringify(look)
      if (now === shown) return
      shown = now
      isReady = look.isReady
      for (const child of [
        ...picture.removeChildren(),
        ...tag.removeChildren(),
      ]) {
        child.destroy({ children: true })
      }
      const { tier, offer, isWorn } = look
      const isSeen = tier !== undefined || offer !== null
      const item = { piece: name, tier: tier ?? offer?.tier ?? 0 }
      const isPrint = tier === undefined && offer !== null
      picture.addChild(
        createPart(isPrint ? printOf(item) : pictureOf(item)).view,
      )
      // Nobody has found it: an empty place, in which it would fit.
      const seenAs = isWorn
        ? "worn"
        : isPrint
          ? isReady
            ? "ready"
            : "later"
          : "made"
      picture.tint = isSeen ? CLEAR[seenAs] : "#17153a"
      picture.alpha = isSeen ? 1 : 0.3
      large = PICTURE * (isWorn ? WORN : 1)
      halo.visible = isWorn
      if (offer) tag.addChild(createTag(offer, isReady, !isPrint))
      frame.clear()
      if (tier === undefined) return
      const [bright] = TIER_COLORS[tier]
      const { width, height } = CABINET
      // Its metal around the arch, and a tick on what is worn.
      frame
        .roundRect(-width / 2 + 9, -height / 2 + 6, width - 18, height - 13, 26)
        .stroke({
          color: isWorn ? "#ffd24a" : bright,
          width: isWorn ? 9 : 3,
          alpha: isWorn ? 1 : 0.5,
        })
      if (!isWorn) return
      frame
        .circle(width / 2 - 25, -height / 2 + 25, 20)
        .fill("#ffd24a")
        .stroke({ color: INK, width: 5 })
        .moveTo(width / 2 - 35, -height / 2 + 25)
        .lineTo(width / 2 - 27, -height / 2 + 33)
        .lineTo(width / 2 - 15, -height / 2 + 17)
        .stroke({ color: INK, width: 6, cap: "round", join: "round" })
    },
  }
}

/** The sign of a set and its name, over its column. */
const createSign = (column: number) => {
  const set = setNames[column]
  const { x } = placeInCabinet(column, 0)
  const badge = createPart(badgeOf(set)).view
  badge.scale.set(0.29)
  const [, pale] = SET_COLORS[set]
  const name = say(sets[set].name, 0, 0, {
    size: 24,
    color: pale,
    wrap: CABINET.width - 24,
  })
  const view = new Container({
    x,
    y: CABINET.y - 43,
    children: [badge, name],
  })
  // It stands on the cabinet, right over its column.
  badge.y = -SIGN_UP
  return { view, name, set }
}

/** Where the family's things hang, and its blueprints with what they cost. */
export const createWardrobePage = (hands: Hands): Page => {
  const surface = createSurface("wardrobe")
  const purse = createPurse(PANEL.x, 76, 58)
  const cells = new Map(pieceNames.map((name) => [name, createCell(name)]))
  const rack = new Map(RACK_PLACES.map((name) => [name, createRackCell(name)]))
  const signs = setNames.map((_, i) => createSign(i))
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
  const ring = new Graphics()
  const pointer = createPointer()
  const shards = createShards()
  const panel = new Container()
  const doorName = say("Enter the castle", GO_PLACE.x, GO_PLACE.y - 22, {
    size: 42,
  })
  const goHint = createHints(GO_PLACE.x, GO_PLACE.y + 36, 27)
  const doHint = createHints(PANEL.x, 768, 28)
  doHint.view.hitArea = new Rectangle(-180, -25, 360, 50)
  doHint.view.on("pointertap", () => hands.press("confirm"))
  doHint.view.cursor = "pointer"
  const content = new Container({
    children: [
      ...shelves,
      ...signs.map(({ view }) => view),
      ...[...cells.values()].map(({ view }) => view),
      say("weapon", 92, placeInRack("ownWeapon").y - 46, {
        size: 27,
        color: PALE,
      }),
      ...[...rack.values()].map(({ view }) => view),
      say("Hen", HEN_PLACE.x, HEN_PLACE.y + 4, { size: 29 }),
      ring,
      ...[...cells.values()].map(({ tag }) => tag),
      panel,
      doorName,
      goHint.view,
      doHint.view,
      pointer.view,
      purse.view,
      shards.view,
    ],
  })
  const view = new Container({ children: [surface.view, content] })

  let screen: Extract<Screen, { name: "wardrobe" }> | null = null
  let shown = ""
  let portrait: ReturnType<typeof createPortrait> | null = null
  let fresh = 0
  let isLit = false
  let has: Legacy["gear"]["has"] = {}
  let armed = 0
  let refusals = 0
  let time = 0
  /** The blueprint that was just paid for, as it turns into the piece. */
  let turned: {
    name: PieceName
    from: Container
    to: Container | null
    size: number
    age: number
  } | null = null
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
  }
  const { width, height } = CABINET
  const rackBox = new Rectangle(
    -RACK_CELL / 2,
    -RACK.height / 2,
    RACK_CELL,
    RACK.height,
  )
  const cellBox = new Rectangle(-width / 2, -height / 2, width, height)
  for (const [name, { x, y }] of wardrobePlaces) {
    if (name === "go") aim(name, x, y, new Rectangle(-220, -98, 440, 190))
    else if (name === "hen") aim(name, x, y, new Rectangle(-50, -60, 100, 120))
    else aim(name, x, y, isRackPlace(name) ? rackBox : cellBox)
  }

  /** Lights what the family has, from the way that it came. */
  const light = (
    legacy: Legacy,
    { hero }: Heir,
    from: { x: number; y: number },
  ) => {
    const glow = surface.glow()
    if (!glow) return
    const way = { from, speed: 1700 }
    const worn = outfitOf(legacy.gear)
    glow.turn("wall", 0.3)
    glow.turn("wood", 0.4, way)
    glow.turn("gilt", 0.45, way)
    glow.turn("frame", 0.8, way)
    glow.turn("panel", 0.8)
    for (const set of setNames) {
      const isOn = countOf(worn, set) > 0
      glow.turn(`${set} sign`, isSeen(legacy, set) ? (isOn ? 1 : 0.4) : 0, way)
    }
    for (const name of RACK_PLACES) {
      const { state, isReady } = lookAtRack(legacy, hero, name)
      const ofPrint = isReady ? LIT.ready : LIT.known
      glow.turn(`${name} cell`, state === "print" ? ofPrint : LIT[state], way)
    }
    for (const name of pieceNames) {
      const { tier, offer, isReady, isWorn } = lookOf(legacy, name)
      const ofPrint = isReady ? LIT.ready : offer ? LIT.known : LIT.empty
      const ofPiece = isWorn ? LIT.worn : LIT.made
      const level = tier === undefined ? ofPrint : ofPiece
      glow.turn(`${name} cell`, level, way)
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

  /** What it costs, and how much is missing. */
  const addPrice = (
    { gold }: Pick<Offer, "gold">,
    purseHas: number,
    y: number,
  ) => {
    const isEnough = gold <= purseHas
    const count = say(gold.toLocaleString("en"), PANEL.x + 24, y, {
      ...bare,
      size: 46,
      color: isEnough ? "#ffe9a8" : "#a3a3d2",
    })
    const coin = new Graphics({ y })
    drawCoin(coin, 0, 0, 24)
    whenSized(count, () => {
      coin.x = count.x - count.width / 2 - 34
    })
    panel.addChild(coin, count)
    if (isEnough) return
    const missing = `${(gold - purseHas).toLocaleString("en")} gold short`
    panel.addChild(
      say(missing, PANEL.x, y + 40, { ...bare, size: 25, color: PALE }),
    )
  }

  const tellGo = (legacy: Legacy, heir: Heir) => {
    const worn = outfitOf(legacy.gear)
    portrait = createPortrait(
      heir.hero,
      { width: 330, height: 300, scale: 1.6 },
      worn,
      weaponFor(legacy.arms, heir.hero),
    )
    portrait.view.position.set(PANEL.x, 496)
    const { health, damage, speed } = statsOf(heir, legacy.levels, {
      worn,
      deeds: legacy.deeds,
    })
    const own = statsOf(heir, legacy.levels, { deeds: legacy.deeds })
    const gains = [
      health > own.health ? `+${health - own.health} health` : "",
      damage > own.damage
        ? `+${Math.round((damage / own.damage - 1) * 100)}% damage`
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
        gains.length > 0 ? gains.join("   ") : "No gear on yet",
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

  const tellNone = (name: PieceName) => {
    const { x, width: wide } = PANEL
    panel.addChild(
      say("Nothing here yet", x, 340, { ...bare, size: 40, color: PALE }),
      say(SLOT_WORDS[pieceOf(name).slot], x, 384, { ...bare, size: 26 }),
      say(
        "Not found yet. Look for blueprints in treasure rooms, or beat champions, ambushes and bosses.",
        x,
        520,
        { ...bare, size: 28, wrap: wide - 30 },
      ),
    )
  }

  const tellPiece = (legacy: Legacy, heir: Heir, name: PieceName) => {
    const { gear } = legacy
    const set = setOf(name)
    const { tier, offer } = lookOf(legacy, name)
    const { x, width: wide, left } = PANEL
    const shownTier = offer?.tier ?? tier
    if (shownTier === undefined) {
      tellNone(name)
      return
    }
    const next = { piece: name, tier: shownTier }
    const isMade = tier !== undefined
    const wearsIt = gear.outfit[pieceOf(name).slot] === name
    const picture = isMade
      ? createFramed(next, 150)
      : createPart(printOf(next)).view
    if (!isMade) picture.scale.set(0.66)
    picture.position.set(x, 232)
    panel.addChild(picture)
    if (turned?.name === name) {
      turned.to = picture
      turned.size = picture.scale.x
      panel.addChild(turned.from)
    }
    const { name: title, slot, does: deed } = pieceOf(name)
    const metal = TIERS[shownTier]
    const worn = outfitOf(gear)
    const other = worn[slot]
    const under =
      isMade && offer
        ? `from ${TIERS[tier]} to ${metal}`
        : other && !wearsIt
          ? `in place of the ${pieceOf(other.piece).name}`
          : `${metal}, ${SLOT_WORDS[slot]}`
    const color = isMade ? TIER_COLORS[shownTier][0] : BLUES[1]
    panel.addChild(
      fitTo(say(title, x, 344, { ...bare, size: 38, color: GOLD }), wide),
      fitTo(say(under, x, 380, { ...bare, size: 25, color }), wide),
    )
    // What is different with it: beside what is worn there now, or beside nothing there.
    const without = { ...worn }
    if (wearsIt && !offer) delete without[slot]
    const statsIn = (outfit: typeof worn) =>
      statsOf(heir, legacy.levels, { worn: outfit, deeds: legacy.deeds })
    const felt = feltLines(
      statsIn(without),
      statsIn({ ...without, [slot]: next }),
      Math.min(legacy.deepest, shownTier),
    )
    const told = say(deed, x, 0, { ...bare, size: 29, wrap: wide + 6 })
    panel.addChild(told)
    whenSized(told, () => {
      told.y = 404 + told.height / 2
    })
    const lines = deed.length > ONE_LINE ? 2 : 1
    let y = 430 + lines * 34
    for (const { words, isBetter } of felt.slice(0, MOST_FELT)) {
      const line = say(words, x, y, {
        ...bare,
        size: 27,
        color: isBetter ? CREAM : PALE,
      })
      panel.addChild(fitTo(line, wide - 10))
      y += 34
    }
    if (felt.length > 0) y += 6
    const { changes, sets: ofSets } = compare(
      { heir, levels: legacy.levels, gear: { worn: without } },
      next,
    )
    const rows = new Container({ x: left - 14, y })
    const count = MOST_ROWS + 1 - lines - Math.min(MOST_FELT, felt.length)
    changes.slice(0, count).forEach((change, i) => {
      rows.addChild(...changeRow(change, i * 34, wide + 20))
    })
    panel.addChild(rows)
    y += Math.min(count, changes.length) * 34 + 8
    const { before = 0, after = 0 } =
      ofSets.find((one) => one.set === set) ?? {}
    const row = new Container({
      x: left - 14,
      y,
      children: setRow(set, wearsIt ? after : before, after, 0, wide + 20),
    })
    const { two, four } = sets[set]
    const does = say(after <= SOME ? `2: ${two}` : `4: ${four}`, x, 0, {
      ...bare,
      size: 24,
      wrap: wide + 14,
    })
    y += 22
    whenSized(does, () => {
      does.y = y + does.height / 2
    })
    panel.addChild(row, does)
    if (offer) addPrice(offer, legacy.gold, 690)
    else if (wearsIt) {
      // Whoever sets out next has it on already.
      portrait = createPortrait(
        heir.hero,
        { width: 200, height: Math.min(104, 672 - y), scale: 0.9 },
        worn,
        weaponFor(legacy.arms, heir.hero),
      )
      portrait.view.position.set(x, 740)
      panel.addChild(portrait.view)
    }
  }

  /** What a weapon does for the heir who is about to set out. */
  const tellWeapon = (legacy: Legacy, { hero }: Heir, place: RackPlace) => {
    const { x, width: wide } = PANEL
    const look = lookAtRack(legacy, hero, place)
    const { name, blurb, state, gold, isReady: _ } = look
    const whose = say(`for the ${heroes[hero].name} alone`, x, 384, {
      ...bare,
      size: 26,
      color: state === "empty" ? CREAM : BLUES[1],
    })
    if (state === "empty") {
      panel.addChild(
        say("Nothing here yet", x, 340, { ...bare, size: 40, color: PALE }),
        whose,
        say("Not found yet. Look for blueprints.", x, 500, {
          ...bare,
          size: 28,
          wrap: wide - 30,
        }),
      )
      return
    }
    const picture = pictureOfWeapon(hero, weaponAt(place, hero) ?? null, {
      isPrint: state === "print",
      width: 320,
      height: 150,
    })
    picture.position.set(x, 234)
    panel.addChild(
      picture,
      fitTo(say(name, x, 344, { ...bare, size: 38, color: GOLD }), wide),
      whose,
      say(blurb, x, 500, { ...bare, size: 34, wrap: wide - 30 }),
    )
    if (state === "print") addPrice({ gold }, legacy.gold, 660)
  }

  const tell = (legacy: Legacy, choice: WardrobeChoice, heir: Heir) => {
    const { gold, gear, arms } = legacy
    const key = JSON.stringify([choice, heir, gold, gear, arms])
    if (key === shown) return
    if (!shown.startsWith(JSON.stringify([choice, heir]).slice(0, -1)))
      fresh = 0
    shown = key
    portrait = null
    if (turned) {
      // Whoever looks at something else has seen enough of it.
      panel.removeChild(turned.from)
      if (turned.name !== choice) {
        turned.from.destroy({ children: true })
        turned = null
      }
    }
    for (const child of panel.removeChildren())
      child.destroy({ children: true })
    if (choice === "go") tellGo(legacy, heir)
    else if (choice === "hen") {
      panel.addChild(
        say("Back to the hen", PANEL.x, 400, {
          ...bare,
          size: 42,
          color: GOLD,
        }),
        say("Buy upgrades there.", PANEL.x, 490, {
          ...bare,
          size: 28,
          wrap: PANEL.width - 40,
        }),
      )
    } else if (isRackPlace(choice)) tellWeapon(legacy, heir, choice)
    else tellPiece(legacy, heir, choice)
  }

  /** The ring lies around whatever is chosen, in its own shape. */
  const isRound = (choice: WardrobeChoice) => choice === "hen"
  const drawRing = (choice: WardrobeChoice) => {
    ring.clear()
    if (choice === "go") return
    const isCell = !isRound(choice)
    const [wideCell, highCell] = isRackPlace(choice)
      ? [RACK_CELL - 8, RACK.height - 18]
      : [width - 4, height]
    for (const [color, wide] of [
      [INK, 17],
      ["#fffbe8", 9],
    ] as const) {
      if (isCell) {
        ring.roundRect(-wideCell / 2, -highCell / 2, wideCell, highCell, 26)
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
    const { gear, arms } = legacy
    if (arms.has.length > armed && screen) {
      const { hero } = screen.heir
      const made = arms.has.at(-1)
      const place = RACK_PLACES.find((one) => weaponAt(one, hero) === made)
      if (place && made) {
        celebrate(placeInRack(place), tierOf(made), `${place} cell`)
        rack.get(place)?.kick(0.3)
      }
    }
    armed = arms.has.length
    for (const name of pieceNames) {
      const tier = gear.has[name]
      if (tier === undefined || tier === has[name]) continue
      celebrate(placeOfPiece(name), tier, `${name} cell`)
      turned?.from.destroy({ children: true })
      const from = createPart(printOf({ piece: name, tier })).view
      from.position.set(PANEL.x, 232)
      turned = { name, from, to: null, size: 1, age: 0 }
      cells.get(name)?.kick(0.3)
    }
    has = { ...gear.has }
  }

  /** It is turned over like a card, and what is on its other side is the piece. */
  const turn = (seconds: number) => {
    if (!turned?.to) return
    const before = turned.age
    turned.age += seconds
    const { from, to, size, age } = turned
    const half = TURN_SECONDS / 2
    from.visible = age < half
    to.visible = age >= half
    from.scale.set(0.66 * Math.cos(clamp01(age / half) * (Math.PI / 2)), 0.66)
    const part = clamp01((age - half) / half)
    const swell = 1 + 0.5 * Math.sin(part * Math.PI) * (1 - part)
    to.scale.set(size * Math.sin(part * (Math.PI / 2)) * swell, size * swell)
    if (before < half && age >= half) {
      const at = { x: PANEL.x, y: 232 }
      shards.star(at, 150)
      shards.burst(at, {
        count: 22,
        colors: ["#ffffff", ...BLUES],
        vy: -5,
        speed: 11,
        size: 18,
      })
    }
    if (age < TURN_SECONDS) return
    to.scale.set(size)
    from.destroy({ children: true })
    turned = null
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ legacy }) {
      isLit = false
      has = { ...legacy.gear.has }
      armed = legacy.arms.has.length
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
      notice(legacy)
      if (!isLit && surface.glow()) {
        isLit = true
        light(legacy, heir, { x: 740, y: 1000 })
      } else if (isLit) {
        light(legacy, heir, wardrobePlaces.get(chosen) ?? GO_PLACE)
      }
      if (screen.refusals > refusals) {
        refusals = screen.refusals
        purse.shake()
        if (isRackPlace(chosen)) rack.get(chosen)?.kick(-0.1)
        else if (chosen !== "go" && chosen !== "hen") {
          cells.get(chosen)?.kick(-0.1)
        }
      }
      const isGoing = chosen === "go"
      surface.glow()?.turn("door", isGoing ? 1 : 0.35, {
        from: { x: GO_PLACE.x, y: GO_PLACE.y + 90 },
        speed: 1500,
        flash: isGoing ? 0.3 : 0,
      })
      surface.glow()?.turn("hen", chosen === "hen" ? 1 : 0.8)

      const place = wardrobePlaces.get(chosen) ?? GO_PLACE
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        springs[0].step(place.x)
        springs[1].step(place.y)
        shards.step(OPEN)
        for (const cell of cells.values()) cell.step()
        for (const cell of rack.values()) cell.step()
      }
      const [x, y] = springs.map((spring) => spring.now())
      drawRing(chosen)
      ring.position.set(x, y)
      ring.scale.set(1 + 0.015 * Math.sin(time * 5))
      const over =
        place === GO_PLACE ? 90 : isRound(chosen) ? 46 : height / 2 - 6
      // The ring is enough around a place, and the arrow would hide the price over it.
      pointer.draw(x, y - over, seconds, isGoing || chosen === "hen")
      shards.draw(0)
      if (flare) {
        flare.age += seconds
        if (flare.age > FLARE_SECONDS) flare = null
      }

      for (const cell of cells.values()) cell.draw(legacy, time)
      for (const cell of rack.values()) cell.draw(legacy, heir.hero, time)
      for (const { name, set, view: sign } of signs) {
        const isKnown = isSeen(legacy, set)
        sign.alpha = isKnown ? 1 : 0.4
        name.text = isKnown ? sets[set].name : "?"
      }

      purse.draw(legacy.gold, seconds)
      tell(legacy, chosen, heir)
      turn(seconds)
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
      const does =
        chosen === "hen"
          ? "Go back"
          : chosen === "go"
            ? null
            : isRackPlace(chosen)
              ? lookAtRack(legacy, heir.hero, chosen).does
              : doesOf(lookOf(legacy, chosen))
      doHint.view.eventMode = does ? "static" : "none"
      doHint.draw(does ? [["confirm", does]] : [], hands.device())
      content.alpha = part
      surface.draw(seconds, part, lightsNow())
    },
  }
}
