import { Container, Graphics, Sprite, Texture } from "pixi.js"
import type { Game } from "@/src/session/game"
import { type FoeName, foes } from "@/src/sim/foes"
import { type Opening, openingOf } from "@/src/sim/foes/opening"
import type { Run } from "@/src/sim/state"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { isWaiting } from "@/src/sim/loot"
import { createArrival } from "./hunter/arrival"
import { barLine } from "./hunter/telling"
import { createBar, panesFor } from "./hud/bar"
import { createDeedsNote } from "./hud/deeds"
import { createCandleRow } from "./hud/candles"
import { type Corner, createClearing } from "./hud/clear"
import { createCoach } from "./hud/coach"
import { createFindsRow } from "./hud/finds"
import { createLordBars } from "./hud/lords"
import { createMeetingSign } from "./hud/meeting"
import { createMap } from "./hud/map"
import { mapColors } from "./hud/mapColors"
import { createWholeMap } from "./hud/wholeMap"
import { createFoundPlate } from "./hud/found"
import { createSetsRow } from "./hud/sets"
import { createSpellSign, SIGN_REACH } from "./hud/spell"
import { createDayWheel } from "./hud/dayWheel"
import { createPurseSign } from "./hud/purse"
import { createQuiet } from "./hud/quiet"
import type { Hands } from "./pages/page"
import { PALE, say } from "./pages/text"
import { OWN_SCALE } from "./size"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"

type Hud = Readonly<{
  view: Container
  /** Has painted what every run begins with. */
  prepare: () => void
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: Corner) => void
  draw: (game: Game, seconds: number, seen: Corner) => void
}>

const LEFT = 36
const TOP = 32
const HEALTH = { width: 30, height: 34, most: 20 }
const HEALTH_COLORS = ["#e42038", "#f03044", "#d41a34"]
const HEALTH_GLOW = { deep: "#6a1040", high: "#ff5a5a" }
/** With less than this part of its health, a hero is in danger. */
const LOW = 0.3
const BOSS = { width: 54, height: 26, most: 16 }
/** Two that fight together have a shorter one each, with a gap between them. */
const PAIR = { width: 41, height: 26, most: 10 }
const PAIR_GAP = 64
const BOSS_Y = 1020
const BOSS_COLORS = ["#f08a2e", "#ffa03e", "#e07a28"]
const BOSS_GLOW = { deep: "#8a2e2a", high: "#ffb84e" }
const FIREFLY = {
  reach: 19,
  dark: "#2c3a34",
  waits: "#7f9a50",
  ready: "#dcff7a",
}
const LEAD = "#120e24"
const PURSE = { x: LEFT + 14, y: TOP + 70 }
/** The gauge is beside the gold, and no nearer to it than this, however much that is. */
const GAUGE_OFF = 62
const GAUGE_FROM = 196
/** The found spell is under what is safe at home, and under the candles. */
const SIGN_Y = TOP + 188
const CANDLES_HIGH = 50
const signY = ({ candles }: Run) =>
  SIGN_Y + (candles.lit.length > 0 ? CANDLES_HIGH : 0)
/**
 * The wheel is right of the tip of the health, as beside the gold each hero has a gauge. An
 * egg and a firefly come first.
 */
const WHEEL_OFF = 74
const WHEEL_AFTER = 56
const WHEEL_HALF = 33
const MAP_SCALE = 1.4
/** The arrows out of its rooms still lie on its ground. */
const MAP_AROUND = 28
const MAP_SWELLS_SECONDS = 1.6
const LORD_BOX = {
  left: (STAGE_WIDTH - BOSS.width * BOSS.most) / 2,
  right: (STAGE_WIDTH + BOSS.width * BOSS.most) / 2,
  top: BOSS_Y - 52,
  bottom: STAGE_HEIGHT,
}

const panesOf = (most: number) => panesFor(most, HEALTH.most)

/** Where the hero's own health and gold are. */
const ownBox = (run: Run) => ({
  left: 0,
  right: OWN_SCALE * (LEFT + panesOf(run.stats.health) * HEALTH.width + 140),
  top: 0,
  bottom: OWN_SCALE * (run.spell ? signY(run) + SIGN_REACH : TOP + 126),
})

/** Red at the edges of the picture, and nothing in its middle. */
const createDanger = () => {
  const canvas = document.createElement("canvas")
  canvas.width = 192
  canvas.height = 108
  const context = canvas.getContext("2d")
  if (context) {
    context.scale(1, 108 / 192)
    const red = context.createRadialGradient(96, 96, 62, 96, 96, 134)
    red.addColorStop(0, "rgba(214, 24, 52, 0)")
    red.addColorStop(1, "rgba(214, 24, 52, 1)")
    context.fillStyle = red
    context.fillRect(0, 0, 192, 192)
  }
  const danger = new Sprite(Texture.from(canvas))
  danger.setSize(STAGE_WIDTH, STAGE_HEIGHT)
  danger.alpha = 0
  return danger
}

/** The bar of a boss, with its name over it, around `x`. */
/** What a lord may lose while it lies open, if it doesn't say that itself. */
const USUAL_LOSS = 0.1
/** So much of that shines until the very end. */
const LEAST_OPEN = 0.15

const createLordBar = (look: typeof BOSS, x: number) => {
  const bar = createBar({ ...look, colors: BOSS_COLORS, glow: BOSS_GLOW })
  bar.view.position.set(x - (look.width * look.most) / 2, BOSS_Y)
  const title = say("", x, BOSS_Y - 34, { size: 32 })
  // Ledges may lie behind it.
  const plate = new Graphics()
  const view = new Container({ children: [plate, bar.view, title] })
  return {
    view,
    prepare: bar.prepare,
    draw(
      kind: FoeName,
      name: string,
      health: number,
      seconds: number,
      opening: Opening | null,
    ) {
      if (title.text !== name) {
        title.text = name
        const half = title.width / 2 + 18
        plate.clear().roundRect(x - half, BOSS_Y - 56, half * 2, 46, 14)
        plate.fill({ color: LEAD, alpha: 0.96 })
      }
      const all = foes[kind].health
      const open = opening
        ? ((opening.most ?? all * USUAL_LOSS) / all) *
          Math.max(LEAST_OPEN, opening.left / opening.of)
        : 0
      bar.draw(look.most, health / all, seconds, open)
      // The name of one that has fallen fades.
      const wanted = health > 0 ? 1 : 0.4
      view.alpha += (wanted - view.alpha) * (1 - Math.exp(-seconds * 4))
    },
  }
}

/** What has to be known in a fight, around the edge of the picture. */
/** `gauge` shows how it stands with the knack of the hero. */
export const createHud = (hands: Hands, gauge: Container): Hud => {
  const danger = createDanger()
  const bar = createBar({
    ...HEALTH,
    colors: HEALTH_COLORS,
    glow: HEALTH_GLOW,
  })
  bar.view.position.set(LEFT, TOP)
  const own = new Container({ scale: OWN_SCALE })
  // How it stands with the hero is still to be read in a fight.
  const clearOwn = createClearing(own, 0.45)
  /** What is kept of the honey lies over the panes, and is lost first. */
  const honey = new Graphics({ x: LEFT, y: TOP })
  const amount = say("", LEFT + 14, TOP + 16, { size: 25, color: "#ffffff" })
  amount.anchor.set(0, 0.5)
  const purse = createPurseSign()
  purse.view.position.copyFrom(PURSE)
  /** What is left of the gold for being quick, seen only while that counts. */
  const wheel = createDayWheel()
  wheel.view.y = TOP + HEALTH.height / 2
  const firefly = new Graphics()
  const sign = createSpellSign()
  const plate = createFoundPlate()
  const worn = createSetsRow()
  worn.view.position.set(LEFT + 374, TOP + 66)
  sign.view.x = LEFT + SIGN_REACH - 4
  const egg = new Graphics({ y: TOP + HEALTH.height / 2 })
  const shell = [
    0, -22, 10, -14, 16, 2, 12, 15, 0, 20, -12, 15, -16, 2, -10, -14,
  ]
  egg.poly(shell).fill("#fff2d8")
  egg.stroke({ color: LEAD, width: 7, join: "round", alignment: 0 })
  egg.poly([-10, -2, -4, 4, 1, -3, 6, 4, 11, -1]).fill("#c8b08c")
  const map = createMap({
    reach: { x: 2, y: 1 },
    lay: ({ width }) => ({
      x: STAGE_WIDTH - 14 - MAP_AROUND - width * MAP_SCALE,
      y: 14 + MAP_AROUND,
      scale: MAP_SCALE,
    }),
  })
  /** Dark glass behind it, as walls have colors of their own. */
  const mapGround = new Graphics()
  const mapAll = new Container({ children: [mapGround, map.view] })
  const clearMap = createClearing(mapAll, 0.2)
  const mapShown = new Container({ children: [mapAll] })
  let grounded = ""
  const drawMapGround = ({ part }: Run) => {
    const { left, right, top, bottom } = map.box()
    const now = [left, right, top, bottom, part].join()
    if (now === grounded) return
    grounded = now
    const lay = () =>
      mapGround.roundRect(
        left - MAP_AROUND,
        top - MAP_AROUND,
        right - left + MAP_AROUND * 2,
        bottom - top + MAP_AROUND * 2,
        16,
      )
    mapGround.clear()
    lay().fill({ color: LEAD, alpha: 0.8 })
    // The frame that the large map has, but as quiet as a corner is
    lay().stroke({ color: LEAD, width: 12 })
    lay().stroke({ color: mapColors(part).deep, width: 5 })
  }
  const wholeMap = createWholeMap()
  /** Without a map there is nothing to unroll. */
  const drawWholeMap = (run: Run, isHeld: boolean, seconds: number) => {
    const { left, right, top, bottom } = map.box()
    const small = {
      left: left - MAP_AROUND,
      right: right + MAP_AROUND,
      top: top - MAP_AROUND,
      bottom: bottom + MAP_AROUND,
    }
    const open = wholeMap.draw(run, isHeld && run.hasMap, small, seconds)
    mapShown.alpha = 1 - open
    if (isHeld) coach.learn("map")
  }
  const coach = createCoach()
  const coaching = new Container({ children: [coach.view] })
  const clearCoach = createClearing(coaching, 0.2)

  const found = createFindsRow()

  const aside = (PAIR.width * PAIR.most + PAIR_GAP) / 2
  const single = [createLordBar(BOSS, STAGE_WIDTH / 2)]
  const pair = [-aside, aside].map((by) =>
    createLordBar(PAIR, STAGE_WIDTH / 2 + by),
  )
  const lord = new Container({
    children: [...single, ...pair].map(({ view }) => view),
    alpha: 0,
    visible: false,
  })
  /** The hunter may come into any room, and so a lord's bar is kept ready in all of them. */
  const prepare = () => {
    for (const one of [...single, ...pair, bar]) one.prepare()
  }

  const deeds = createDeedsNote()
  const candles = createCandleRow()
  const arrival = createArrival()
  /** What nobody needs in a fight. It comes back when the room is won. */
  const rest = new Container({
    children: [candles.view, worn.view],
  })
  const quiet = createQuiet()
  candles.view.position.set(LEFT + 8, TOP + 176)
  own.addChild(
    bar.view,
    honey,
    amount,
    purse.view,
    wheel.view,
    firefly,
    egg,
    gauge,
    sign.view,
    rest,
  )
  const lordly = new Container({ children: [lord] })
  const clearLord = createClearing(lordly, 0.7)

  const debugSign = say("Debug run", LEFT, STAGE_HEIGHT - 30, {
    size: 24,
    color: PALE,
  })
  debugSign.anchor.set(0, 0.5)

  const meeting = createMeetingSign()

  let drawnFor: Run | null = null
  /** Every boss that was in this fight, also when it has fallen. */
  const lordBars = createLordBars()
  let time = 0
  /** For how long the hero has had the map, if it was found in this run. */
  let mapSeconds = Infinity

  const begin = (run: Run) => {
    drawnFor = run
    lordBars.clear()
    mapSeconds = Infinity
  }

  /** The map swells for a moment when it has just been found. */
  const drawFoundMap = ({ hasMap }: Run, seconds: number) => {
    mapSeconds = hasMap ? mapSeconds + seconds : 0
    mapShown.visible = hasMap
    const part = Math.min(1, mapSeconds / MAP_SWELLS_SECONDS)
    const swell = Math.sin(part * Math.PI)
    mapShown.pivot.x = STAGE_WIDTH
    mapShown.position.set(STAGE_WIDTH - swell * 120, swell * 60)
    mapShown.scale.set(1 + swell * 1.1)
  }

  /** Whoever has an egg left sees it beside the health. */
  const drawEgg = ({ hero, stats }: Run) => {
    egg.visible = hero.eggs > 0
    const after = stats.fireflies > 0 ? 116 : 62
    egg.x = LEFT + panesOf(stats.health) * HEALTH.width + after
  }

  const drawFirefly = ({ hero, stats }: Run) => {
    firefly.clear()
    if (stats.fireflies === 0) return
    const { reach, dark, waits, ready } = FIREFLY
    const part = Math.max(
      0,
      Math.min(1, 1 - hero.spellRest / stats.fireflyRest),
    )
    const x = LEFT + panesOf(stats.health) * HEALTH.width + 66
    const y = TOP + HEALTH.height / 2
    const isReady = part >= 1
    if (isReady) {
      const glow = 0.24 + 0.08 * Math.sin(time * 4)
      firefly.circle(x, y, reach + 9).fill({ color: ready, alpha: glow })
    }
    firefly.circle(x, y, reach + 4).fill(LEAD)
    firefly.circle(x, y, reach).fill(isReady ? ready : dark)
    if (!isReady && part > 0) {
      const top = -Math.PI / 2
      firefly.moveTo(x, y).arc(x, y, reach, top, top + part * Math.PI * 2)
      firefly.closePath().fill(waits)
    }
    // A spark of light
    const points = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => {
      const far = i % 2 ? 4 : 13
      const turn = (i / 8) * Math.PI * 2
      return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
    })
    firefly.poly(points).fill(isReady ? "#ffffff" : "#c4d0a8")
    firefly.stroke({ color: LEAD, width: 2.5, join: "round", alignment: 0 })
  }

  return {
    prepare,
    view: new Container({
      children: [
        danger,
        own,
        mapShown,
        found.view,
        found.flying,
        lordly,
        coaching,
        wholeMap.view,
        deeds.view,
        arrival.view,
        plate.view,
        debugSign,
        meeting.view,
      ],
    }),
    step(run, seen) {
      if (run.events.some(({ type }) => type === "room")) prepare()
      coach.step(run)
      found.step(run, seen)
      deeds.step(run)
      plate.step(run)
      worn.step(run)
      wheel.step(run)
      arrival.step(run)
    },
    draw(game, seconds, seen) {
      const { screen } = game
      if (screen.name !== "run") return
      const { run } = screen
      const monster = screen.debug?.monster
      debugSign.visible = !!screen.debug && !monster
      meeting.draw(monster, hands.device())
      time += seconds
      if (drawnFor !== run) begin(run)
      const { hero, stats } = run
      const part = hero.health / stats.health
      // All of it shines beside a cake that waits, as it is full.
      const isFull = run.rooms[run.at].loot.some((one) => isWaiting(run, one))
      bar.draw(panesOf(stats.health), part, seconds, isFull ? 1 : 0)
      const isLow = part > 0 && part < LOW
      const beat = 0.5 + 0.5 * Math.sin(time * 6)
      amount.text = `${Math.max(0, Math.ceil(hero.health))} / ${stats.health}`
      amount.style.fill = isLow ? "#ffd45e" : "#ffffff"
      bar.view.alpha = isLow ? 0.78 + 0.22 * beat : 1
      const wanted = isLow ? 0.24 + 0.14 * beat : 0
      danger.alpha += (wanted - danger.alpha) * (1 - Math.exp(-seconds * 8))
      danger.visible = danger.alpha > 0.01

      if (purse.draw(run, game.legacy, seconds)) quiet.showGold()
      gauge.x = Math.max(GAUGE_FROM, PURSE.x + purse.wide() + GAUGE_OFF)
      sign.view.y = signY(run)
      const { all, purse: ofPurse } = quiet.step(run, seconds)
      rest.alpha = found.view.alpha = all
      // One has to see what comes for it, also in a fight.
      purse.view.alpha = hunterOf(run)?.mood === "hunts" ? 1 : ofPurse
      arrival.draw(run, game.legacy)
      const others = Number(stats.fireflies > 0) + Number(hero.eggs > 0)
      wheel.view.x =
        LEFT +
        panesOf(stats.health) * HEALTH.width +
        WHEEL_OFF +
        others * WHEEL_AFTER
      const mapLeft = (map.box().left - MAP_AROUND) / OWN_SCALE
      wheel.draw(run, seconds, mapLeft - wheel.view.x)
      drawFirefly(run)
      sign.draw(run, hands.device(), seconds)
      drawEgg(run)
      candles.draw(run)
      deeds.draw()
      map.draw(run, seconds)
      drawMapGround(run)
      drawFoundMap(run, seconds)
      drawWholeMap(run, !!screen.isMapOpen, seconds)
      found.draw(run, seconds, seen)
      plate.draw()
      worn.draw()
      clearMap(run, map.box(), seconds, seen)
      clearOwn(run, ownBox(run), seconds, seen)
      clearCoach(run, coach.box(), seconds, seen)
      clearLord(run, LORD_BOX, seconds, seen)
      coach.draw(game, hands.device(), seconds, seen, {
        health: OWN_SCALE * (wheel.view.x + WHEEL_HALF),
        map: map.box().left - MAP_AROUND,
      })

      const { here, names: lords, alpha } = lordBars.draw(run, seconds)
      lord.alpha = alpha
      lord.visible = lord.alpha > 0
      lord.y = 24 * (1 - lord.alpha) ** 2
      if (!lord.visible) return
      const shown = lords.length > 1 ? pair : single
      for (const { view } of [...single, ...pair]) view.visible = false
      lords.slice(0, shown.length).forEach((kind, i) => {
        // The hunter keeps its wounds, and may only have left.
        const gone = kind === "vespergilt" ? hunterOf(run)?.foe : undefined
        const foe = here.find((one) => one.kind === kind) ?? gone
        const health = foe?.health ?? 0
        shown[i].view.visible = true
        const name = kind === "vespergilt" ? barLine(run) : foes[kind].name
        const opening = foe ? openingOf(foe, run) : null
        shown[i].draw(kind, name, health, seconds, opening)
      })
    },
  }
}
