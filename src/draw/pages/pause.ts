import { Container, Graphics, Rectangle } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { MOST_VOLUME, VOLUME_ROWS, type VolumeRow } from "@/src/session/volume"
import { heroes } from "@/src/sim/heroes"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createMap } from "@/src/draw/hud/map"
import { createFindsList } from "./finds"
import { createHints, type Deed, keysOf } from "./keys"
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
const KEYS_TOP = 446
const KEYS_HEIGHT = 60
/** Five rows are closer, so that the lines under the last end above the bar. */
const KEYS_CLOSER = 52
const LABEL_WIDTH = 270
const BLURB = { sizes: [21, 20, 19, 18, 17, 16], wrap: 262, high: 52 }

/** Its knack has the key of the spell, if it has one. */
const spellOf = (knack = "", fireflies = 0): [Deed, string][] => {
  if (knack) return [["spell", knack.split(",")[0]]]
  return fireflies > 0 ? [["spell", "Send out fireflies"]] : []
}

/** What this hero can do, with its keys. */
const ownDeeds = ({ stats, heir, weapon }: Run): [Deed, string][] => [
  ["move", "Move"],
  ["jump", "Jump"],
  // What it has found is swung as all do.
  ["attack", (!weapon && heroes[heir.hero].attack) || "Attack"],
  ["plunge", "Plunge, in the air"],
  ["drop", "Drop through a floor"],
  ["take", "Take or open"],
  ...(stats.dashes > 0
    ? ([["dash", heroes[heir.hero].dash ?? "Dash"]] as [Deed, string][])
    : []),
  ...spellOf(heroes[heir.hero].knack, stats.fireflies),
]

type Row = Readonly<{ deed: Deed; text: string; blurb?: string }>

/** Each found spell comes last in its column, as there is room for a line under it. */
const deedsOf = (run: Run): readonly Row[] => {
  const rows: Row[] = ownDeeds(run).map(([deed, text]) => ({ deed, text }))
  const [first, second] = [run.spell, run.pocket].map((held): Row[] => {
    if (!held) return []
    const { name, blurb } = spells[held.name]
    return [{ deed: "conjure", text: name, blurb }]
  })
  if (second.length === 0) return [...rows, ...first]
  const left = Math.ceil((rows.length + 2) / 2) - 1
  return [...rows.slice(0, left), ...first, ...rows.slice(left), ...second]
}

/** What a found spell does, under its name: smaller, until it fits there. */
const createBlurb = (blurb: string, x: number, y: number) => {
  const { sizes, wrap, high } = BLURB
  const at = (size: number) => {
    const text = say(blurb, x, y, { size, wrap, color: PALE, isBare: true })
    text.style.align = "left"
    text.anchor.set(0, 0)
    return text
  }
  let text = at(sizes[0])
  for (const size of sizes.slice(1)) {
    if (text.height <= high) break
    text.destroy()
    text = at(size)
  }
  return text
}

/** The castle as far as it is known, below the heir. */
const MAP = { x: 560, y: 596, width: 340, height: 160, most: 1.1 }

const fromLeft = (text: ReturnType<typeof say>) => {
  text.anchor.set(0, 0.5)
  return text
}

const createKeys = (run: Run, device: Device) => {
  const deeds = deedsOf(run)
  const rows = Math.ceil(deeds.length / 2)
  // Fewer of them stand in the middle of the same place.
  const high = rows > 4 ? KEYS_CLOSER : KEYS_HEIGHT
  const top = KEYS_TOP + ((4 - rows) * high) / 2
  const labels = deeds.map(({ text }) =>
    fitTo(say(text, 0, 0, { size: 25, isBare: true }), LABEL_WIDTH),
  )
  // All are as small as the longest has to be.
  const scale = Math.min(...labels.map((label) => label.scale.x))
  return new Container({
    children: deeds.flatMap<Container>(({ deed, blurb }, i) => {
      const y = top + (i % rows) * high
      // The keys end where their words begin.
      const middle = i < rows ? 920 : 1290
      const keys = keysOf(deed, device)
      keys.position.set(middle - 14 - keys.long, y)
      const label = labels[i]
      label.position.set(middle, y - 1)
      label.scale.set(scale)
      if (!blurb) return [keys, fromLeft(label)]
      return [keys, fromLeft(label), createBlurb(blurb, middle, y + 14)]
    }),
  })
}

/** The heir, at the top of the page. */
const createHead = ({ heir, gear: { worn } }: Run) => {
  const bare = { isBare: true }
  const box = { width: 236, height: 210, scale: 1.25 }
  const hero = createPortrait(heir.hero, box, worn)
  hero.view.position.set(PAUSE_ROUND.x, PAUSE_ROUND.y + 100)
  const name = say(heir.name, LEFT, 256, { ...bare, size: 48, color: GOLD })
  const odd = oddnessOf(heir)
  const blurb = odd.isDouble
    ? say(odd.blurb, LEFT, 352, { ...bare, size: 21, wrap: 740 })
    : say(odd.blurb, LEFT, 346, { ...bare, size: 25 })
  blurb.style.align = "left"
  const kind = `${heroes[heir.hero].name}, ${odd.name}`
  const view = new Container({
    children: [
      hero.view,
      createBeads(worn, { ...PAUSE_ROUND, radius: PAUSE_ROUND.radius + 8 }),
      createSetsLine(worn, LEFT, 392),
      fromLeft(fitTo(name, 740)),
      fromLeft(
        fitTo(say(kind, LEFT, 304, { ...bare, size: 28, color: SEA }), 740),
      ),
      fromLeft(fitTo(blurb, 740)),
    ],
  })
  return { view, fit: hero.fit }
}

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
    if (
      deed === "pause" ||
      deed === "mute" ||
      deed === "confirm" ||
      deed === "clear"
    ) {
      hands.press(deed)
    }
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
      leaving.visible = quitting !== null
      leaving.text = isAsked
        ? "Quit the game? This run ends, but its gold is kept."
        : HOW_TO_CLOSE
      hints.draw(
        [
          ["pause", "Go on"],
          ["confirm", "Options"],
          ["mute", isMuted ? "Sound on" : "Mute"],
          ["clear", isAsked ? "Yes, quit" : "Quit"],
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
