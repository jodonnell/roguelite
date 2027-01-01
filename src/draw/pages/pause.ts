import { Container, Graphics, Rectangle } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { MOST_VOLUME, VOLUME_ROWS, type VolumeRow } from "@/src/session/volume"
import { parts } from "@/src/sim/parts"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createMap } from "@/src/draw/hud/map"
import { createFindsList } from "./finds"
import { COMMON_WAYS, ownWaysOf } from "./howTo"
import { createHints, keysOf } from "./keys"
import { oddnessOf } from "./oddness"
import type { Hands, Page } from "./page"
import { FOUND_OUTLINE } from "./plates/found"
import {
  PAUSE_ASIDE,
  PAUSE_OUTLINE,
  PAUSE_ROUND,
  placeOfLevel,
} from "./plates/pause"
import { createPortrait } from "./portrait"
import { createSurface } from "./surface"
import { CREAM, fitTo, GOLD, HOW_TO_CLOSE, PALE, say, SEA } from "./text"
import { createBeads, createSetsLine } from "./worn"

const MIDDLE = STAGE_WIDTH / 2
const NAMES: Readonly<Record<VolumeRow, string>> = {
  all: "All sound",
  music: "Music",
  sounds: "Sounds",
}
const LEFT = 760
/** What only this hero can do: a key, its name, and how it is done. */
const OWN = { y: 527, apart: 53, closer: 46, keys: 806, name: 822, how: 1024 }
const NAME_WIDTH = OWN.how - OWN.name - 14
/** The words about what is odd. With more than two lines they need the room of those above. */
const ODD = { width: 740, nearly: 800, twoLines: 60, alone: 348 }
const HOW = { width: 516, sizes: [24, 23, 22, 21, 20, 19, 18], high: 52 }
/** What all can do, in one line. */
const COMMON = { y: 664, size: 21, width: 1090, between: 34 }

/** The castle as far as it is known, below the heir. */
const MAP = { x: 545, y: 576, width: 290, height: 96, most: 1.1 }

const fromLeft = (text: ReturnType<typeof say>) => {
  text.anchor.set(0, 0.5)
  return text
}

/** As large as it can be, in the two lines that there is room for. */
const createHow = (how: string, size: number) => {
  const text = say(how, OWN.how, 0, { size, wrap: HOW.width, isBare: true })
  text.style.align = "left"
  return fromLeft(text)
}

const createOwnWays = (run: Run, device: Device) => {
  const ways = ownWaysOf(run)
  const { sizes, high } = HOW
  // All are as small as the longest has to be.
  const size =
    sizes.find((one) =>
      ways.every(({ how }) => {
        const text = createHow(how, one)
        const fits = text.height <= high
        text.destroy()
        return fits
      }),
    ) ?? sizes[sizes.length - 1]
  return ways.flatMap<Container>(({ deed, name, how }, i) => {
    // Two found spells make a fifth row.
    const apart = ways.length > 4 ? OWN.closer : OWN.apart
    const y = OWN.y + (i - (ways.length - 1) / 2) * apart
    const keys = keysOf(deed, device)
    keys.position.set(OWN.keys - keys.long, y)
    const title = say(name, OWN.name, y - 1, {
      size: 26,
      color: GOLD,
      isBare: true,
    })
    const text = createHow(how, size)
    text.y = y - 1
    return [keys, fromLeft(fitTo(title, NAME_WIDTH)), text]
  })
}

const createCommonWays = (device: Device) => {
  const { y, size, width, between } = COMMON
  const row = new Container({ y })
  let x = 0
  for (const [deed, text] of COMMON_WAYS) {
    const keys = keysOf(deed, device)
    keys.scale.set(0.84)
    keys.x = x
    x += keys.long * 0.84 + 10
    const label = say(text, x, -1, { size, color: PALE, isBare: true })
    x += label.width + between
    row.addChild(keys, fromLeft(label))
  }
  row.scale.set(Math.min(1, width / (x - between)))
  row.x = MIDDLE - ((x - between) * row.scale.x) / 2
  return row
}

const createKeys = (run: Run, device: Device) =>
  new Container({
    children: [...createOwnWays(run, device), createCommonWays(device)],
  })

/** What is odd about it, in one line or more: no word may be too small to read. */
const createOdd = (blurb: string) => {
  const bare = { isBare: true, color: PALE }
  const line = say(blurb, LEFT, 358, { ...bare, size: 23 })
  if (line.width <= ODD.nearly) return fromLeft(fitTo(line, ODD.width))
  line.destroy()
  const text = say(blurb, LEFT, 362, { ...bare, size: 20, wrap: ODD.width })
  text.style.align = "left"
  return fromLeft(text)
}

/** The heir, at the top of the page. */
const createHead = ({ heir, gear: { worn } }: Run) => {
  const bare = { isBare: true }
  const box = { width: 236, height: 210, scale: 1.25 }
  const hero = createPortrait(heir.hero, box, worn)
  hero.view.position.set(PAUSE_ROUND.x, PAUSE_ROUND.y + 100)
  const name = say(heir.name, LEFT, 238, { ...bare, size: 48, color: GOLD })
  const odd = oddnessOf(heir)
  const blurb = createOdd(odd.blurb)
  const does = fromLeft(
    fitTo(
      say(heroes[heir.hero].blurb, LEFT, 324, { ...bare, size: 24 }),
      ODD.width,
    ),
  )
  // The keys below tell what a hero does, too.
  does.visible = blurb.height <= ODD.twoLines
  if (!does.visible) blurb.y = ODD.alone
  const kind = `${heroes[heir.hero].name}, ${odd.name}`
  const view = new Container({
    children: [
      hero.view,
      createBeads(worn, { ...PAUSE_ROUND, radius: PAUSE_ROUND.radius + 8 }),
      createSetsLine(worn, LEFT, 400),
      fromLeft(fitTo(name, 740)),
      fromLeft(
        fitTo(say(kind, LEFT, 286, { ...bare, size: 28, color: SEA }), 740),
      ),
      does,
      blurb,
    ],
  })
  return { view, fit: hero.fit }
}

/** Leaving is no way home, and that is said before. */
const askingOf = (run: Run | null, isKept: boolean) =>
  run && isKept
    ? `Quit the game? ${run.heir.name} waits for you at the last door, as it was then.`
    : run && run.gold > 0
      ? `Quit the game? This run ends, and its ${run.gold} gold and all that was found are lost.`
      : "Quit the game? This run ends, and all that was found in it is lost."

/** The run stands still behind it, and nothing happens there. */
export const createPausePage = (hands: Hands): Page => {
  const { volume } = hands
  const surface = createSurface("pause")
  surface.view.x = -PAUSE_ASIDE
  // Only the panels hide the run: the one for finds only if there are any.
  const shape = new Graphics()
  surface.view.mask = shape
  const edge = new Graphics()
  const outline = (hasFinds: boolean) => {
    const found = FOUND_OUTLINE.map((at, i) => (i % 2 ? at : at - PAUSE_ASIDE))
    shape.clear()
    edge.clear()
    for (const points of [PAUSE_OUTLINE, ...(hasFinds ? [found] : [])]) {
      shape.poly([...points]).fill("#ffffff")
      edge.poly([...points])
      edge.stroke({ color: "#120e24", width: 10, join: "round" })
    }
  }
  const shade = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: INK, alpha: 0.72 })
  shade.eventMode = "static"
  shade.on("pointertap", () => hands.press("pause"))
  const wall = new Container({ eventMode: "static" })
  wall.hitArea = new Rectangle(330, 110, 1260, 880)

  const head = new Container()
  const keys = new Container()
  const map = createMap({
    lay({ width, height }) {
      const { x, y, most } = MAP
      const scale = Math.min(most, MAP.width / width, MAP.height / height)
      return { x: x - (width * scale) / 2, y: y - (height * scale) / 2, scale }
    },
  })
  const where = say("", MAP.x, MAP.y - MAP.height / 2 - 22, {
    size: 25,
    isBare: true,
    color: PALE,
  })
  const marker = new Graphics().poly([-10, -12, 10, 0, -10, 12]).fill(GOLD)
  marker.stroke({ color: INK, width: 4, join: "round", alignment: 0 })
  const rows = VOLUME_ROWS.map((row, i) => {
    const { x, y } = placeOfLevel(i, 0)
    const name = say(NAMES[row], x - 34, y - 20, { size: 32, isBare: true })
    name.anchor.set(1, 0.5)
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    const { x: last, width } = placeOfLevel(i, MOST_VOLUME - 1)
    target.hitArea = new Rectangle(x - 30, y - 66, last + width - x + 60, 78)
    const turnTo = (at: number) => {
      const part = (at - x) / (last + width - x)
      const level = Math.max(0, Math.min(10, Math.ceil(part * MOST_VOLUME)))
      if (volume.levels[row] !== level) volume.set(row, level)
    }
    let isHeld = false
    target.on("pointerdown", (event) => {
      isHeld = true
      turnTo(event.getLocalPosition(target).x)
    })
    target.on("globalpointermove", (event) => {
      if (isHeld) turnTo(event.getLocalPosition(target).x)
    })
    for (const end of ["pointerup", "pointerupoutside"] as const) {
      target.on(end, () => {
        isHeld = false
      })
    }
    return { row, name, target, y: y - 20 }
  })
  const muted = say("Muted", 1502, rows[0].y, {
    size: 25,
    isBare: true,
    color: PALE,
  })
  const hints = createHints(MIDDLE, 930, 26, (deed) => {
    if (deed === "goOn") hands.press("pause")
    else if (deed === "enter") hands.press("confirm")
    else if (deed === "mute" || deed === "clear") hands.press(deed)
  })
  /** Below the panel. */
  const leaving = say("", MIDDLE, 1034, { size: 28 })
  const content = new Container({
    children: [
      wall,
      say("A bookmark", MIDDLE, 172, { size: 52, isBare: true }),
      head,
      keys,
      map.view,
      where,
      ...rows.flatMap(({ name, target }) => [target, name]),
      marker,
      muted,
      hints.view,
      leaving,
    ],
  })
  const found = new Container({ x: -PAUSE_ASIDE, eventMode: "static" })
  found.hitArea = new Rectangle(1335, 110, 570, 880)
  const panel = new Container({
    children: [surface.view, shape, edge, content, found],
  })
  const view = new Container({ children: [shade, panel] })
  let fit = () => {}
  let shownFor: Device | null = null
  let foundLights: readonly number[] = []

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen }) {
      if (screen.name !== "run") return
      surface.glow()?.darken()
      for (const child of head.removeChildren()) {
        child.destroy({ children: true })
      }
      const made = createHead(screen.run)
      fit = made.fit
      head.addChild(made.view)
      where.text = parts[screen.run.part].name
      for (const child of found.removeChildren()) {
        child.destroy({ children: true })
      }
      const list = createFindsList(screen.run)
      if (list) found.addChild(list.view)
      foundLights = list?.lights ?? []
      found.visible = list !== null
      outline(list !== null)
      panel.x = list ? PAUSE_ASIDE : 0
      shownFor = null
    },
    draw({ screen }, { seconds, shown }) {
      const device = hands.device()
      if (screen.name === "run" && shownFor !== device) {
        shownFor = device
        for (const child of keys.removeChildren()) {
          child.destroy({ children: true })
        }
        keys.addChild(createKeys(screen.run, device))
      }
      fit()
      if (screen.name === "run") map.draw(screen.run, seconds, 1)
      const { levels, chosen, isMuted } = volume
      for (const { row, name, y } of rows) {
        const isChosen = row === chosen
        name.style.fill = isChosen ? GOLD : CREAM
        if (isChosen) marker.position.set(name.x - name.width - 26, y + 1)
      }
      muted.visible = isMuted
      const glow = surface.glow()
      if (glow) {
        glow.turn("panel", 0.9)
        glow.turn("frame", 0.8)
        glow.turn("round", 0.75)
        if (foundLights.length > 0) glow.turn("found", 0.85)
        foundLights.forEach((light, row) => glow.turn(`found ${row}`, light))
        for (const row of VOLUME_ROWS) {
          for (let level = 0; level < MOST_VOLUME; level += 1) {
            const lit = isMuted ? 0.3 : 1
            const isOn = level < levels[row]
            glow.turn(`${row} ${level}`, isOn ? lit : 0, {
              flash: isOn && !isMuted ? 0.5 : 0,
            })
          }
        }
      }
      const { quitting } = hands.menu
      const isAsked = quitting === "asked"
      const isDebug = screen.name === "run" && !!screen.debug
      leaving.visible = quitting !== null
      leaving.text = isAsked
        ? askingOf(
            screen.name === "run" ? screen.run : null,
            screen.name === "run" && !!screen.isKept,
          )
        : HOW_TO_CLOSE
      hints.draw(
        [
          ["goOn", "Go on"],
          ["enter", "Settings"],
          ["mute", isMuted ? "Sound on" : "Mute"],
          ["clear", isAsked ? "Yes, quit" : isDebug ? "Debug page" : "Quit"],
        ],
        device,
      )
      view.alpha = shown
      // It is put in from above, as a bookmark is.
      panel.y = -46 * (1 - shown) ** 2
      surface.draw(seconds, shown, [])
    },
  }
}
