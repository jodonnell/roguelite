import { Container, Graphics, Rectangle } from "pixi.js"
import { GO_PLACE, placeOfFeather, TAIL } from "@/src/session/feathers"
import { DOOR_PLACES, isHenDoor } from "@/src/session/doors"
import type { Game, Screen } from "@/src/session/game"
import { heroes } from "@/src/sim/heroes"
import { costOf, isOpen, type Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import type { Light } from "@/src/draw/glass/filter"
import { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { emblemOf } from "@/src/draw/upgrades"
import { type Atlas, SHADE } from "./atlas"
import { createHenDoors, tellDoor } from "./henDoors"
import { createHints } from "./keys"
import { hintOf } from "./needs"
import { oddnessOf } from "./oddness"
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
  ROSE,
  say,
  SEA,
} from "./text"

type Choice = Extract<Screen, { name: "upgrades" }>["chosen"]

const names = Object.keys(upgrades) as UpgradeName[]
const PANEL = { x: 1640, width: 380 }
const EYE_REACH = 68
/**
 * A mouse has to stay on a feather for so long to choose it. The way to what the
 * panel says goes over other feathers.
 */
const POINTING_SECONDS = 0.09
/** After this time, one that has opened shows itself. */
const OPENING_SECONDS = 0.7
/** How long the light of a purchase takes to go. */
const FLARE_SECONDS = 0.9
/** Splinters fall through the page without landing. */
const OPEN = [["empty"]] as const

const placeOf = (name: UpgradeName) => placeOfFeather(upgrades[name].feather)

/** What the next level costs, below the eye of its feather. */
const createTag = (name: UpgradeName) => {
  const { x, y } = placeOf(name)
  const plate = new Graphics()
  const price = say("", 0, 0, { size: 25, isBare: true })
  const view = new Container({ x, y: y + 84, children: [plate, price] })
  const spring = createSpring(1, { stiffness: 0.2, damping: 0.74 })
  let drawn = ""
  return {
    view,
    kick: () => spring.kick(0.16),
    step: () => view.scale.set(spring.step(1)),
    draw(legacy: Legacy) {
      const cost = costOf(legacy, name)
      const canPay = cost !== null && cost <= legacy.gold
      const isClosed = !isOpen(legacy, name)
      const now = `${cost} ${canPay} ${isClosed}`
      if (now === drawn) return
      drawn = now
      plate.clear()
      price.text = cost === null ? "" : String(cost)
      if (isClosed) return
      if (cost === null) {
        const star = Array.from({ length: 10 }, (_, i) => {
          const far = i % 2 ? 6.5 : 15
          const turn = (i / 10) * Math.PI * 2 - Math.PI / 2
          return [Math.cos(turn) * far, Math.sin(turn) * far]
        }).flat()
        plate
          .poly(star)
          .fill("#ffe27a")
          .stroke({ color: INK, width: 4, join: "round", alignment: 0 })
        return
      }
      const half = Math.max(29, price.width / 2 + 13)
      plate.roundRect(-half, -17, half * 2, 34, 10).fill(INK)
      plate
        .roundRect(-half + 3, -14, half * 2 - 6, 28, 7)
        .fill(canPay ? "#ffc93c" : "#34346e")
      if (canPay)
        plate.roundRect(-half + 6, -12, half * 2 - 12, 9, 4).fill("#ffe48c")
      price.style.fill = canPay ? INK : "#a3a3d2"
    },
  }
}

/** Lies over the picture of an upgrade that is closed, so that it is only a shape. */
const createVeil = (name: UpgradeName) => {
  const { x, y } = placeOf(name)
  const dark = new Graphics().circle(0, 0, EYE_REACH + 1)
  dark.fill({ color: "#0e0b24", alpha: 0.6 })
  // It stands where the price will be.
  const sign = say("?", 0, 86, { size: 40, color: "#a3a3e2" })
  const view = new Container({ x, y, children: [dark, sign], visible: false })
  let isClosed: boolean | null = null
  let waited = 0
  return {
    view,
    kick: () => {
      sign.scale.set(1.35)
    },
    /** Tells whether it breaks just now. */
    draw(legacy: Legacy, seconds: number): boolean {
      const isNow = !isOpen(legacy, name)
      isClosed ??= isNow
      sign.scale.set(1 + (sign.scale.x - 1) * Math.exp(-seconds * 9))
      // What opened while the family was away breaks when they can see it.
      waited = isClosed && !isNow ? waited + seconds : 0
      const isBreaking = waited > OPENING_SECONDS
      if (isBreaking || isNow) isClosed = isNow
      view.visible = isClosed
      return isBreaking
    },
  }
}

/** The hen's tail, where the gold of those who fell goes. */
export const createUpgradesPage = (hands: Hands, atlas: Atlas): Page => {
  const surface = createSurface("upgrades")
  const purse = createPurse(PANEL.x, 76, 58)
  const tags = new Map(names.map((name) => [name, createTag(name)]))
  const veils = new Map(names.map((name) => [name, createVeil(name)]))
  const ring = new Graphics()
  ring.circle(0, 0, EYE_REACH + 3).stroke({ color: INK, width: 12 })
  ring.circle(0, 0, EYE_REACH + 3).stroke({ color: "#fffbe8", width: 6 })
  const shards = createShards()
  /** The light that comes in through a feather as it is paid for. */
  const rays = new Graphics()
  rays.blendMode = "add"
  const panel = new Container()
  const doorName = say("Up to the belfry", GO_PLACE.x, GO_PLACE.y - 22, {
    size: 42,
  })
  const setsOut = say("", GO_PLACE.x, GO_PLACE.y + 34, { size: 27 })
  const goHint = createHints(GO_PLACE.x, GO_PLACE.y + 36, 27)
  const buyHint = createHints(PANEL.x, 756)
  buyHint.view.hitArea = new Rectangle(-130, -36, 260, 72)
  buyHint.view.cursor = "pointer"
  buyHint.view.on("pointertap", () => hands.press("confirm"))
  const hints = createHints(700, 1006, 25)
  const henDoors = createHenDoors(
    (door) => {
      pointed = door && { choice: door, seconds: 0 }
    },
    (door) => {
      hands.choose(door)
      hands.press("confirm")
    },
  )
  const content = new Container({
    children: [
      ...[...veils.values()].map(({ view }) => view),
      rays,
      ring,
      ...[...tags.values()].map(({ view }) => view),
      panel,
      doorName,
      setsOut,
      goHint.view,
      buyHint.view,
      hints.view,
      purse.view,
      henDoors.view,
      shards.view,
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
  let flare: { x: number; y: number; age: number; big: number } | null = null
  const stepsIn = createSteps()
  const springs = [GO_PLACE.x, GO_PLACE.y].map((start) =>
    createSpring(start, { stiffness: 0.3, damping: 0.62 }),
  )

  /** What the mouse is on, and for how long. */
  let pointed: { choice: Choice; seconds: number } | null = null

  for (const choice of [...names, "go"] as const) {
    const { x, y } = choice === "go" ? GO_PLACE : placeOf(choice)
    const target = new Container({
      x,
      y,
      eventMode: "static",
      cursor: "pointer",
    })
    target.hitArea =
      choice === "go"
        ? new Rectangle(-220, -98, 440, 190)
        : new Rectangle(
            -EYE_REACH,
            -EYE_REACH,
            EYE_REACH * 2,
            EYE_REACH * 2 + 34,
          )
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

  const levelOf = (name: UpgradeName) => levels[name] ?? 0
  const shareOf = () => {
    const most = names.reduce((sum, name) => sum + upgrades[name].levels, 0)
    return names.reduce((sum, name) => sum + levelOf(name), 0) / most
  }

  /** Lights what has been bought. The light comes from the hen. */
  const light = (from: { x: number; y: number }, flash = 0) => {
    const glow = surface.glow()
    if (!glow) return
    const share = shareOf()
    const way = { from, speed: 1500, flash }
    glow.turn("wall", 0.3)
    glow.turn("frame", 0.55 + 0.45 * share, way)
    glow.turn("panel", 0.8)
    glow.turn("sky", 0.45 + 0.55 * share, way)
    glow.turn("land", 0.45 + 0.55 * share, way)
    glow.turn("hen", 0.8 + 0.2 * share, way)
    glow.turn("buds", 0.3 + 0.6 * share, way)
    for (const name of names) {
      const level = levelOf(name)
      const part = level / upgrades[name].levels
      glow.turn(`${name} vane`, level ? 0.45 + 0.55 * part : 0, way)
      glow.turn(`${name} eye`, level ? 0.5 + 0.5 * part : 0, way)
      glow.turn(`${name} emblem`, level ? 0.8 + 0.2 * part : 0, way)
      for (let i = 0; i < level; i += 1) glow.turn(`${name} ${i}`, 1, way)
    }
  }

  const celebrate = (name: UpgradeName) => {
    const at = placeOf(name)
    const isDone = levelOf(name) === upgrades[name].levels
    light(at, 0.4)
    const glow = surface.glow()
    const near = { from: at, speed: 900 }
    for (const part of ["vane", "eye", "emblem"]) {
      glow?.flash(`${name} ${part}`, { ...near, flash: 1 })
    }
    glow?.flash(`${name} ${levelOf(name) - 1}`, { flash: 1 })
    for (const group of ["sky", "buds", "hen"]) {
      glow?.flash(group, { from: at, speed: 1300, flash: isDone ? 0.8 : 0.4 })
    }
    flare = { ...at, age: 0, big: isDone ? 1.5 : 1 }
    const colors = ["#ffffff", "#ffe27a", ...emblemOf(name).feather]
    shards.star(at, isDone ? 190 : 140)
    shards.burst(at, {
      count: isDone ? 70 : 40,
      colors,
      vy: -7,
      speed: isDone ? 17 : 13,
      size: 21,
    })
    tags.get(name)?.kick()
    fresh = Math.min(fresh, 0.5)
  }

  /** The veil comes off in splinters, and there is light for a moment. */
  const unveil = (name: UpgradeName) => {
    const at = placeOf(name)
    const glow = surface.glow()
    for (const part of ["vane", "eye", "emblem"]) {
      glow?.flash(`${name} ${part}`, { from: at, speed: 900, flash: 0.9 })
    }
    shards.star(at, 130)
    shards.burst(at, {
      count: 34,
      colors: ["#2a2560", "#4a4490", "#8f8fd0", "#ffffff"],
      vy: -5,
      speed: 12,
      size: 22,
    })
    tags.get(name)?.kick()
    fresh = 0
  }

  const tell = (game: Game, choice: Choice) => {
    const { legacy } = game
    if (!screen) return
    const { heir } = screen
    const cost =
      choice === "go" || isHenDoor(choice) ? null : costOf(legacy, choice)
    const canPay = cost !== null && cost <= legacy.gold
    const key = JSON.stringify([
      heir,
      choice,
      cost,
      canPay,
      legacy.gold,
      atlas.isReady(),
      veils.get(choice as UpgradeName)?.view.visible,
    ])
    if (shown?.key === key) return
    const isOther = !shown?.key.startsWith(
      JSON.stringify([heir, choice]).slice(0, -1),
    )
    if (isOther) fresh = 0
    for (const child of panel.removeChildren())
      child.destroy({ children: true })
    shown = { key, portrait: null }
    const { x, width } = PANEL
    const bare = { isBare: true }
    if (isHenDoor(choice)) {
      tellDoor(panel, legacy, choice, PANEL)
      return
    }
    if (choice === "go") {
      const portrait = createPortrait(heir.hero, {
        width: 330,
        height: 230,
        scale: 1.35,
      })
      portrait.view.position.set(x, 430)
      shown.portrait = portrait
      const odd = oddnessOf(heir)
      panel.addChild(
        portrait.view,
        fitTo(
          say(heir.name, x, 486, { ...bare, size: 42, color: GOLD }),
          width,
        ),
        say(heroes[heir.hero].name, x, 530, { ...bare, size: 28 }),
        fitTo(say(odd.name, x, 584, { ...bare, size: 30, color: SEA }), width),
        say(odd.blurb, x, odd.isDouble ? 646 : 636, {
          ...bare,
          size: odd.isDouble ? 21 : 26,
          wrap: width - 20,
        }),
        say(heir.tale ?? "", x, 746, {
          ...bare,
          size: 23,
          color: "#d9d2ee",
          wrap: width - 30,
        }),
      )
      return
    }
    const {
      name,
      blurb,
      brings,
      levels: most,
      onlyFor,
    }: Upgrade = upgrades[choice]
    const isClosed = veils.get(choice)?.view.visible
    const level = legacy.levels[choice] ?? 0
    const picture = atlas.put(panel, choice, x, 324)
    if (picture && isClosed) picture.tint = SHADE
    if (isClosed) {
      const hint = hintOf(legacy, choice)
      panel.addChild(
        say("Still in the dark", x, 462, { ...bare, size: 40, color: PALE }),
        say(hint, x, 590, { ...bare, size: 29, wrap: width - 20 }),
      )
      return
    }
    panel.addChild(
      fitTo(say(name, x, 462, { ...bare, size: 44, color: GOLD }), width),
    )
    const pips = new Graphics()
    for (let i = 0; i < most; i += 1) {
      const at = x + (i - (most - 1) / 2) * 38
      pips.poly([at, 498, at + 13, 511, at, 524, at - 13, 511])
      pips
        .fill(i < level ? "#ffd24a" : "#3a3a78")
        .stroke({ color: INK, width: 4, join: "round" })
    }
    panel.addChild(
      pips,
      say(blurb, x, onlyFor ? 580 : 566, {
        ...bare,
        size: 25,
        color: "#d9d2ee",
        wrap: width - 20,
      }),
      // What is to be had for the price, or was last.
      say(brings[Math.min(level, most - 1)], x, 640, {
        ...bare,
        size: 27,
        color: cost === null ? CREAM : GOLD,
        wrap: width - 16,
      }),
    )
    if (onlyFor) {
      const text = `Only for the ${heroes[onlyFor].name}`
      panel.addChild(say(text, x, 542, { ...bare, size: 21, color: SEA }))
    }
    if (cost === null) {
      panel.addChild(
        say("Complete, for good", x, 704, { ...bare, size: 32, color: SEA }),
      )
      return
    }
    const price = say(String(cost), 0, 0, {
      ...bare,
      size: 46,
      color: canPay ? "#ffe9a8" : ROSE,
    })
    price.anchor.set(0, 0.5)
    const coin = new Graphics()
    drawCoin(coin, 0, 2, 22)
    const long = 56 + price.width
    coin.position.set(x - long / 2 + 22, 696)
    price.position.set(x - long / 2 + 56, 696)
    panel.addChild(coin, price)
    if (!canPay) {
      const text = `${cost - legacy.gold} more gold needed`
      panel.addChild(say(text, x, 754, { ...bare, size: 26, color: PALE }))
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
        x: flare.x,
        y: flare.y,
        reach: (300 + 700 * (1 - left)) * flare.big,
        color: [1, 0.86, 0.56],
        strength: 3 * left ** 2,
      })
    }
    const [x, y] = springs.map((spring) => spring.now())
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
      shards.clear()
      flare = null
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
        const veil = veils.get(chosen as UpgradeName)
        if (veil?.view.visible) veil.kick()
        else purse.shake()
        tags.get(chosen as UpgradeName)?.kick()
      }
      const isGoing = chosen === "go"
      surface.glow()?.turn("door", isGoing ? 1 : 0.35, {
        from: { x: GO_PLACE.x, y: GO_PLACE.y + 90 },
        speed: 1500,
        flash: isGoing ? 0.3 : 0,
      })

      // The way in and the doors have no eye that a ring could go around.
      const isAtDoor = isGoing || isHenDoor(chosen)
      const target = isGoing
        ? GO_PLACE
        : isAtDoor
          ? DOOR_PLACES[chosen]
          : placeOf(chosen)
      henDoors.draw(legacy, chosen, time, surface.glow())
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        springs[0].step(target.x)
        springs[1].step(target.y)
        shards.step(OPEN)
        for (const tag of tags.values()) tag.step()
      }
      const [x, y] = springs.map((spring) => spring.now())
      ring.position.set(x, y)
      const far = Math.hypot(x - target.x, y - target.y)
      ring.alpha = isAtDoor ? Math.min(1, far / 400) * 0.6 : 1
      ring.scale.set(1 + 0.03 * Math.sin(time * 5))
      shards.draw(0)
      if (flare) {
        flare.age += seconds
        if (flare.age > FLARE_SECONDS) flare = null
      }
      drawRays()

      for (const tag of tags.values()) tag.draw(legacy)
      for (const [name, veil] of veils) {
        if (veil.draw(legacy, seconds)) unveil(name)
      }
      purse.draw(legacy.gold, seconds)
      tell(game, chosen)
      fresh = Math.min(1, fresh + seconds * 7)
      panel.alpha = fresh
      panel.y = (1 - fresh) * 14
      shown?.portrait?.fit()
      const [first] = heir.name.split(" ")
      setsOut.text = isGoing ? "" : `${first} is waiting`
      goHint.draw(
        isGoing ? [["confirm", `${first} sets out`]] : [],
        hands.device(),
      )
      doorName.style.fill = isGoing ? "#fffbe8" : CREAM

      const cost = isAtDoor ? null : costOf(legacy, chosen)
      const canPay = cost !== null && cost <= legacy.gold
      const does = canPay ? "Buy" : isHenDoor(chosen) ? "Go in" : null
      buyHint.view.eventMode = does ? "static" : "none"
      buyHint.draw(does ? [["confirm", does]] : [], hands.device())
      hints.draw([["look", "Look around"]], hands.device())
      content.alpha = part
      surface.draw(seconds, part, lightsNow())
    },
  }
}
