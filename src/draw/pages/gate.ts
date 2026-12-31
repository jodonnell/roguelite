import { Container, Rectangle } from "pixi.js"
import type { Screen } from "@/src/session/game"
import {
  GATE_PLACE,
  type GateDoor,
  gateDoors,
  isGateDoor,
  partBehind,
  placeOfCandle,
  placeOfDoor,
} from "@/src/session/places"
import { type CandleName, candleNames, candleOf } from "@/src/sim/candles"
import { harmBy } from "@/src/sim/candles/candles"
import { mostLit, openCandles } from "@/src/sim/gate"
import type { Legacy } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import { createPerson, preloadFolk } from "@/src/draw/candles/person"
import type { Light } from "@/src/draw/glass/filter"
import { createShards } from "@/src/draw/glass/shards"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { GATE_WORDS } from "./plates/gate"
import { createPortrait } from "./portrait"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { CREAM, fitTo, GOLD, PALE, ROSE, say, SEA } from "./text"

const OPEN = [["empty"]] as const
const WRAP = 960
const DOOR = { x: GATE_PLACE.x, y: 912 }

const colorOf = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255) as [
    number,
    number,
    number,
  ]

/** Ten candles before the gate. Each is somebody, and has a rule of its own. */
export const createGatePage = (hands: Hands): Page => {
  const surface = createSurface("gate")
  const people = candleNames.map((name) => {
    const person = createPerson(name)
    const { x, y } = placeOfCandle(name)
    person.view.position.set(x, y)
    return { name, person }
  })
  preloadFolk()
  const title = say("Light a candle at the gate?", GATE_WORDS.x, 58, {
    size: 56,
  })
  const bare = { isBare: true }
  const { x, top } = GATE_WORDS
  const name = say("", x, top + 50, { ...bare, size: 42, color: GOLD })
  const rule = say("", x, top + 116, { ...bare, size: 32, wrap: WRAP })
  const state = say("", x, top + 192, { ...bare, size: 27, color: SEA })
  const count = say("", GATE_PLACE.x, 122, { size: 40, color: CREAM })
  const riches = say("", GATE_PLACE.x, 178, { size: 30, color: GOLD })
  const harm = say("", GATE_PLACE.x, 220, { size: 30, color: ROSE })
  const stand = new Container(DOOR)
  const shards = createShards()
  const goHint = createHints(DOOR.x, 980, 30)
  const hints = createHints(GATE_WORDS.x, 1050, 26)
  const content = new Container({
    children: [
      title,
      ...people.map(({ person }) => person.view),
      name,
      rule,
      state,
      count,
      riches,
      harm,
      stand,
      goHint.view,
      shards.view,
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
    const isGo = choice === "go"
    const at = isGo
      ? DOOR
      : isGateDoor(choice)
        ? placeOfDoor(partBehind(choice))
        : placeOfCandle(choice)
    const target = new Container({
      ...at,
      eventMode: "static",
      cursor: "pointer",
    })
    target.hitArea = isGo
      ? new Rectangle(-230, -560, 460, 640)
      : new Rectangle(-94, -214, 188, 226)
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
    count.text =
      lit.length === 0 ? "No candles lit" : `${lit.length} of ${most} lit`
    const sum = lit.reduce((all, one) => all + candleOf(one).riches, 0)
    riches.text = sum > 0 ? `${Math.round(sum * 100)}% more gold in there` : ""
    const harder = Math.round((harmBy(lit.length) - 1) * 100)
    harm.text = harder > 0 ? `and it hits ${harder}% harder` : ""
    const isFull = lit.length >= most
    if (chosen === "go") {
      name.text = lit.length > 0 ? "It knows you are coming" : "All as it was"
      rule.text =
        lit.length > 0
          ? lit.map((one) => candleOf(one).name).join(", ")
          : "Each candle makes the castle a little worse, and a little richer. Light as many as you dare, or none."
      state.text =
        most < candleNames.length
          ? `Win with ${most} ${most === 1 ? "candle" : "candles"} lit, and there is a match for one more.`
          : ""
      state.style.fill = SEA
    } else if (isGateDoor(chosen)) {
      name.text = parts[partBehind(chosen)].name
      rule.text =
        "Straight in there. Its foes are bold at once, and the gold and finds of all that comes before stay behind."
      state.text = lit.length > 0 ? "No candle burns on this way." : ""
      state.style.fill = SEA
    } else {
      const candle = candleOf(chosen)
      name.text = candle.name
      rule.text = candle.rule
      const isOut = !lit.includes(chosen)
      const isRefused = isOut && isFull
      state.text = isRefused
        ? `You have ${most === 1 ? "one match" : `${most} matches`}. Put another out first.`
        : `${Math.round(candle.riches * 100)}% more gold`
      state.style.fill = isRefused ? ROSE : GOLD
    }
    fitTo(name, WRAP)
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
        width: 330,
        height: 280,
        scale: 1.6,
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
        // Those that wait for a braver family are only shapes.
        if (!open.includes(one)) {
          person.view.tint = "#191740"
          person.view.alpha = 0.85
        } else person.view.alpha = 1
        const level = isBurning ? 1 : chosen === one ? 0.7 : 0.12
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
      glow?.turn("door", isGoing ? 1 : 0.3, {
        from: { x: DOOR.x, y: DOOR.y },
        speed: 1300,
        flash: isGoing ? 0.3 : 0,
      })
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
      count.style.fill = legacy.lit.length > 0 ? CREAM : PALE
      tell(legacy, chosen)
      content.alpha = shown
      const at = isGoing
        ? { x: DOOR.x, y: DOOR.y - 180 }
        : { x: placeOfCandle(chosen).x, y: placeOfCandle(chosen).y - 110 }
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
