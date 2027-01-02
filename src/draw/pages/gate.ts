import { Container, Graphics, Rectangle } from "pixi.js"
import type { Screen } from "@/src/session/game"
import {
  CASTLE,
  type GateDoor,
  gateDoors,
  isGateDoor,
  partBehind,
  placeOfCandle,
  placeOfDoor,
  storeyHigh,
} from "@/src/session/places"
import { type CandleName, candleNames, candleOf } from "@/src/sim/candles"
import { harmBy, sturdinessBy } from "@/src/sim/candles/candles"
import { mostLit, openCandles } from "@/src/sim/gate"
import { type Legacy, openParts } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import { createPerson, preloadFolk } from "@/src/draw/candles/person"
import type { Light } from "@/src/draw/glass/filter"
import { arch } from "@/src/draw/glass/shapes"
import { INK } from "@/src/draw/look"
import { createShards } from "@/src/draw/glass/shards"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { doorSize, GATE_WORDS } from "./plates/gate"
import { createPointer } from "./pointer"
import { createPortrait } from "./portrait"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { CREAM, fitTo, GOLD, ROSE, say, SEA } from "./text"

const OPEN = [["empty"]] as const
const WRAP = 960
const RULE_HIGH = 94
/** Beside each door, and before the stairs that lead on. */
const LABEL = { aside: 176, wide: 226 }
/** Whoever sets out stands in a door, and fits into it. */
const standIn = (part: number) => {
  const { x, y } = placeOfDoor(part)
  return { x, y: y - 8, size: part > 0 ? 0.3 : 0.58 }
}

const colorOf = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255) as [
    number,
    number,
    number,
  ]

/** They are a little smaller than they are painted, so that all have room. */
const PERSON_SIZE = 0.84

/** The candles before the gate. Each is somebody, and has a rule of its own. */
export const createGatePage = (hands: Hands): Page => {
  const surface = createSurface("gate")
  const people = candleNames.map((name) => {
    const person = createPerson(name)
    const { x, y } = placeOfCandle(name)
    const stand = new Container({ x, y, scale: PERSON_SIZE })
    stand.addChild(person.view)
    return { name, person, stand }
  })
  preloadFolk()
  const title = say("Light candles, for more gold?", GATE_WORDS.x, 58, {
    size: 56,
  })
  const bare = { isBare: true }
  const { x, top } = GATE_WORDS
  const name = say("", x, top + 46, { ...bare, size: 46, color: GOLD })
  const rule = say("", x, top + 116, { ...bare, size: 38, wrap: WRAP })
  const state = say("", x, top + 192, { ...bare, size: 31, color: SEA })
  const count = say("", CASTLE.x, 122, { size: 40, color: CREAM })
  const riches = say("", CASTLE.x, 178, { size: 30, color: GOLD })
  const harm = say("", CASTLE.x, 220, { size: 30, color: ROSE })
  const stand = new Container(standIn(0))
  const shards = createShards()
  const labels = parts.map(({ name: called }, part) => {
    const { x: at, y } = placeOfDoor(part)
    const label = say(called, at + LABEL.aside, y - storeyHigh(part) / 2, {
      size: part > 0 ? 27 : 32,
    })
    return { part, label: fitTo(label, LABEL.wide) }
  })
  const ring = new Graphics()
  const drawRing = (part: number) => {
    const { w, h } = doorSize(part)
    const outline = [...arch(0, -2, w + 14, h + 12)]
    ring
      .clear()
      .poly(outline)
      .stroke({ color: INK, width: 13, join: "round" })
      .poly(outline)
      .stroke({ color: "#fffbe8", width: 6, join: "round" })
  }
  // The storey that is chosen is lit, and an arrow would hide the one above it.
  const pointer = createPointer()
  /** Where it is just now. */
  const tip = { x: CASTLE.x, y: 0 }
  const goHint = createHints(CASTLE.x, 994, 30)
  const hints = createHints(GATE_WORDS.x, 1042, 26, (deed) =>
    hands.press(deed === "back" ? "back" : "confirm"),
  )
  const content = new Container({
    children: [
      title,
      ...people.map(({ stand }) => stand),
      name,
      rule,
      state,
      count,
      riches,
      harm,
      stand,
      ring,
      ...labels.map(({ label }) => label),
      goHint.view,
      shards.view,
      pointer.view,
      hints.view,
    ],
  })
  const view = new Container({ children: [surface.view, content] })

  let screen: Extract<Screen, { name: "gate" }> | null = null
  let portrait: ReturnType<typeof createPortrait> | null = null
  let isLit = false
  let refusals = 0
  let shake = 0
  let burning: readonly CandleName[] = []
  let told = ""
  let time = 0
  const stepsIn = createSteps()

  for (const choice of [...candleNames, ...gateDoors]) {
    const part = isGateDoor(choice) ? partBehind(choice) : null
    const at = isGateDoor(choice)
      ? { x: CASTLE.x, y: placeOfDoor(partBehind(choice)).y }
      : placeOfCandle(choice)
    const target = new Container({
      ...at,
      eventMode: "static",
      cursor: "pointer",
    })
    // All of a storey leads into it.
    target.hitArea =
      part === null
        ? new Rectangle(-76, -196, 152, 208)
        : new Rectangle(
            -CASTLE.wide / 2,
            -storeyHigh(part),
            CASTLE.wide,
            storeyHigh(part),
          )
    target.on("pointerover", () => hands.choose(choice))
    target.on("pointertap", () => {
      hands.choose(choice)
      hands.press("confirm")
    })
    content.addChildAt(target, 0)
  }

  const tell = (legacy: Legacy, chosen: CandleName | GateDoor) => {
    const most = mostLit(legacy)
    const { lit } = legacy
    const now = JSON.stringify([chosen, lit, most, refusals])
    if (now === told) return
    told = now
    count.text = lit.length > 0 ? `${lit.length} of ${most} lit` : ""
    const sum = lit.reduce((all, one) => all + candleOf(one).riches, 0)
    riches.text = sum > 0 ? `${Math.round(sum * 100)}% more gold` : ""
    const harder = Math.round((harmBy(lit.length) - 1) * 100)
    const sturdier = Math.round((sturdinessBy(lit.length) - 1) * 100)
    harm.text =
      harder > 0
        ? `Enemies hit ${harder}% harder, with ${sturdier}% more health`
        : ""
    fitTo(harm, CASTLE.wide)
    const isFull = lit.length >= most
    if (chosen === "go" && most === 0) {
      name.text = parts[0].name
      rule.text = "Start at the front door, and find all the treasure."
      state.text = ""
    } else if (chosen === "go") {
      name.text = lit.length > 0 ? "Your candles" : "No candles"
      rule.text =
        lit.length > 0
          ? lit.map((one) => candleOf(one).name).join(", ")
          : "Each candle makes the castle harder, and pays more gold."
      state.text =
        most < candleNames.length
          ? `You can light ${most} for now. Win with ${most} lit, and you can light ${most + 1}.`
          : ""
      state.style.fill = SEA
    } else if (isGateDoor(chosen)) {
      name.text = parts[partBehind(chosen)].name
      rule.text =
        "Start here. Enemies are stronger and carry more gold, but you miss all the treasure before it."
      state.text =
        lit.length > 0 ? "Candles only work from the front door." : ""
      state.style.fill = SEA
    } else {
      const candle = candleOf(chosen)
      name.text = candle.name
      rule.text = candle.rule
      const isOut = !lit.includes(chosen)
      const isRefused = isOut && isFull
      state.text = isRefused
        ? `You can only light ${most}. Put one out first.`
        : `${Math.round(candle.riches * 100)}% more gold`
      state.style.fill = isRefused ? ROSE : GOLD
    }
    fitTo(name, WRAP)
    // Many candles have many names.
    rule.scale.set(1)
    rule.scale.set(Math.min(1, RULE_HIGH / rule.height))
  }

  const light = (one: CandleName) => {
    const { x, y } = placeOfCandle(one)
    const from = { x, y: y - 150 }
    const { flame } = candleOf(one)
    const glow = surface.glow()
    for (const group of ["night", "steps"]) {
      glow?.flash(group, { from, speed: 1100, flash: 0.45 })
    }
    shards.star(from, 110)
    shards.burst(from, {
      count: 22,
      colors: [flame, "#fffbe0", "#ffe27a"],
      vy: -6,
      speed: 9,
      size: 16,
    })
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen, legacy }) {
      isLit = false
      told = ""
      refusals = 0
      burning = legacy.lit
      surface.glow()?.darken()
      shards.clear()
      if (screen.name !== "gate") return
      for (const child of stand.removeChildren()) {
        child.destroy({ children: true })
      }
      portrait = createPortrait(screen.heir.hero, {
        width: 250,
        height: 240,
        scale: 1.35,
      })
      stand.addChild(portrait.view)
    },
    draw(game, { seconds, shown }) {
      if (game.screen.name === "gate") screen = game.screen
      if (!screen) return
      const { legacy } = game
      const { chosen, heir } = screen
      const glow = surface.glow()
      time += seconds
      if (glow && !isLit) {
        isLit = true
        glow.turn("wall", 0.3)
        glow.turn("frame", 0.7)
        glow.turn("night", 0.75, { from: { x: 684, y: 216 }, speed: 1400 })
        glow.turn("steps", 0.7)
        glow.turn("panel", 0.8)
        glow.turn("gate", 0.75)
        glow.turn("beams", 0.7)
      }
      const open = openCandles(legacy)
      for (const one of legacy.lit) if (!burning.includes(one)) light(one)
      burning = legacy.lit
      if (screen.refusals > refusals) {
        refusals = screen.refusals
        shake = 1
        for (const { name: one, person } of people) {
          if (legacy.lit.includes(one)) person.refuse()
        }
      }
      shake = Math.max(0, shake - seconds * 2.4)
      state.x = x + Math.sin(shake * 26) * shake * 12
      const steps = stepsIn(seconds)
      people.forEach(({ name: one, person }, i) => {
        const isBurning = legacy.lit.includes(one)
        for (let step = 0; step < steps; step += 1) person.step(isBurning)
        person.draw(seconds, chosen === one)
        // Those that wait for a braver family sleep in the dark, but one sees who they are.
        if (!open.includes(one)) {
          person.view.tint = "#5a569c"
          person.view.alpha = 0.9
        } else person.view.alpha = 1
        const level = isBurning ? 1 : chosen === one ? 0.75 : 0.36
        const at = placeOfCandle(one)
        glow?.turn(`air ${i}`, open.includes(one) ? level : 0, {
          from: { x: at.x, y: at.y - 140 },
          speed: 700,
          flash: isBurning ? 0.5 : 0,
        })
      })
      for (let step = 0; step < steps; step += 1) shards.step(OPEN)
      shards.draw(0)
      const isGoing = isGateDoor(chosen)
      const behind = isGoing ? partBehind(chosen) : 0
      const ways = openParts(legacy)
      for (const { part, label } of labels) {
        const isOpen = part === 0 || ways.includes(part)
        const isHere = isGoing && part === behind
        label.visible = isOpen
        label.style.fill = isHere ? "#fffbe8" : CREAM
        const from = placeOfDoor(part)
        const light = { from: { x: from.x, y: from.y - 60 }, speed: 700 }
        glow?.turn(`storey ${part}`, isHere ? 0.9 : isOpen ? 0.55 : 0, light)
        glow?.turn(
          part > 0 ? `door ${part}` : "door",
          isHere ? 1 : isOpen ? 0.6 : 0,
          { ...light, flash: isHere ? 0.4 : 0 },
        )
      }
      ring.visible = isGoing
      if (ring.visible) {
        const to = placeOfDoor(behind)
        ring.position.set(to.x, to.y)
        drawRing(behind)
      }
      title.text =
        open.length > 0
          ? "Light candles, for more gold?"
          : "Where do you start?"
      // Whoever sets out stands in the door that it takes.
      const to = standIn(behind)
      const near = Math.min(1, seconds * 9)
      stand.x += (to.x - stand.x) * near
      stand.y += (to.y - stand.y) * near
      stand.scale.set(stand.scale.x + (to.size - stand.scale.x) * near)
      portrait?.fit()
      const [first] = heir.name.split(" ")
      goHint.draw(
        isGoing ? [["confirm", `${first} goes in`]] : [],
        hands.device(),
      )
      const isIn = !isGoing && legacy.lit.includes(chosen)
      hints.draw(
        [
          ...(isGoing
            ? []
            : ([["confirm", isIn ? "Put it out" : "Light it"]] as const)),
          ["look", "Look around"],
          ["back", "Back"],
        ],
        hands.device(),
      )
      riches.style.fill = GOLD
      tell(legacy, chosen)
      content.alpha = shown
      const at = isGoing
        ? { x: stand.x, y: stand.y - 60 }
        : { x: placeOfCandle(chosen).x, y: placeOfCandle(chosen).y - 110 }
      const pace = Math.min(1, seconds * 14)
      tip.x += (at.x - tip.x) * pace
      tip.y += (at.y - 92 - tip.y) * pace
      pointer.draw(tip.x, tip.y, seconds, !isGoing)
      const lights: Light[] = [
        { ...at, reach: 260, color: [1, 0.86, 0.6], strength: 0.75 },
        // Each flame lights the glass around it.
        ...legacy.lit.map((one): Light => {
          const { x, y } = placeOfCandle(one)
          const flicker = Math.sin(time * 9 + x) * 0.06
          return {
            x,
            y: y - 160,
            reach: 210,
            color: colorOf(candleOf(one).flame),
            strength: 0.7 + flicker,
          }
        }),
      ]
      surface.draw(seconds, shown, lights)
    },
  }
}
