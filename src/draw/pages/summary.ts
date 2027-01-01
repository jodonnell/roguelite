import { roomsSeen } from "@/src/sim/entrance"
import { Container, Graphics } from "pixi.js"
import { ordinalOf } from "@/src/draw/parts"
import { heroes } from "@/src/sim/heroes"
import { parts } from "@/src/sim/parts"
import { isHome, type Legacy } from "@/src/sim/legacy"
import { LIGHT_STEPS } from "@/src/session/game"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Feller } from "@/src/sim/feller"
import type { Sworn } from "@/src/sim/promises/vow"
import type { Run } from "@/src/sim/state"
import type { Light } from "@/src/draw/glass/filter"
import { createPart } from "@/src/draw/glass/part"
import { washing } from "@/src/draw/furniture/washBasket"
import { kinMore, kinTitle } from "@/src/draw/kin/ends"
import { createShards } from "@/src/draw/glass/shards"
import { INK } from "@/src/draw/look"
import { createRays } from "@/src/draw/moments/rays"
import { isRecord } from "@/src/session/record"
import { whenSized } from "@/src/draw/words"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createSpring } from "@/src/draw/spring"
import { createHints } from "./keys"
import { oddnessOf } from "./oddness"
import { feathersOf } from "@/src/session/feathers"
import { preloadPictures } from "@/src/draw/upgrades/picture"
import { createOutlook } from "./outlook"
import { BLUES } from "@/src/draw/gear/colors"
import { createBroughtPrints, tellPrints } from "./broughtPrints"
import { createFeller } from "./feller"
import { featOf } from "./feat"
import { wordOf } from "@/src/draw/promises/words"
import { deedLine, lordName } from "@/src/draw/revenge/names"
import { deedOf } from "@/src/sim/revenge/memory"
import { homeLine, lineOf, wonLine } from "./felledLines"
import { whatDidIt } from "./whatDidIt"
import type { Hands, Page } from "./page"
import {
  FAMILY_PANES,
  FAMILY_ROW,
  LAST_STANDS,
  LAST_WINDOW,
  OUTLOOK,
  placeOfPane,
} from "./plates/family"
import { createPortrait } from "./portrait"
import { createHeaps } from "./heaps"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { createTurner } from "./turner"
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

const MIDDLE = STAGE_WIDTH / 2
/** When the light sets out for the new pane, and when it gets there. */
const SETS_OUT = 0.9
const ARRIVES = LIGHT_STEPS / STEPS_PER_SECOND
const FLARE_SECONDS = 0.8
/** After this, all glass is painted, and stands as it will. */
const FITTED_SECONDS = 3
const OPEN = [["empty"]] as const
const STARS = ["#ffffff", "#ffe27a", "#ffc23e"]

/** How large the mark on the pane of a fallen heir is. */
const BADGE = 29
/** The picture of what felled the last one, and the line beside it. */
const FELLER = 92
const FELLED_WIDE = 330
const GAP = 18
/** Lines on the glass below the hero are at most so wide. */
const WIDE = 470
/** Where its gold is, below all lines. */
const HEAPS_AT = 244
const BROUGHT_AT = 276

type Ancestor = Legacy["family"][number]

/** How many of the oldest have moved up and out of the window, in full rows. */
const countGone = (count: number) =>
  Math.max(0, Math.ceil((count - FAMILY_PANES) / FAMILY_ROW)) * FAMILY_ROW

const createPane = (
  { hero, name, hasWon, cameHome, felledBy, lords = 0 }: Ancestor,
  pane: number,
) => {
  const { x, y } = placeOfPane(pane)
  const portrait = createPortrait(hero, { width: 108, height: 128, scale: 0.6 })
  portrait.view.y = -9
  const label = say(name.split(" ")[0], 0, 19, {
    size: 23,
    isBare: true,
    color: hasWon ? GOLD : "#d9d2ee",
  })
  const view = new Container({
    x,
    y,
    children: [portrait.view, fitTo(label, 132)],
  })
  if (hasWon) {
    // A star in the top of the pane, for whoever has quieted the bell
    const points = Array.from({ length: 10 }, (_, i) => {
      const far = i % 2 ? 7 : 16
      const turn = (i / 10) * Math.PI * 2 - Math.PI / 2
      return [44 + Math.cos(turn) * far, -140 + Math.sin(turn) * far]
    }).flat()
    const star = new Graphics().poly(points).fill("#ffe27a")
    star.stroke({ color: INK, width: 4, join: "round", alignment: 0 })
    view.addChild(star)
  }
  // A drop of gold for each lord that it has beaten on its way
  for (let i = 0; i < lords && !hasWon; i += 1) {
    const drop = new Graphics().circle(-46 + i * 19, -146, 8).fill("#ffcf4a")
    drop.stroke({ color: INK, width: 4 })
    view.addChild(drop)
  }
  if (cameHome) {
    // Whoever came home is alive, and there is a light on for it.
    const mark = new Container({ x: 44, y: -20 })
    const disc = new Graphics().circle(0, 0, BADGE).fill("#ffe2a0")
    disc.stroke({ color: INK, width: 4 })
    const basket = createPart(washing).view
    basket.scale.set(0.3)
    basket.y = 21
    mark.addChild(disc, basket)
    view.addChild(mark)
  }
  if (felledBy) {
    // And what got the others, on a dark pane of its own
    const mark = new Container({ x: 44, y: -20 })
    const disc = new Graphics().circle(0, 0, BADGE).fill("#40367c")
    disc.stroke({ color: INK, width: 4 })
    mark.addChild(disc, createFeller(felledBy, BADGE * 1.5))
    view.addChild(mark)
  }
  return { view, fit: portrait.fit }
}

/** What felled an heir: its picture, and a line beside it. */
const createEnd = (by: Feller | null, says: string, isNamed: boolean) => {
  const line = say(says, 0, 0, {
    // What a lord did is what the next one has to know.
    size: isNamed ? 31 : 27,
    color: isNamed ? GOLD : CREAM,
    // Without a picture beside it there is more room.
    wrap: by ? FELLED_WIDE : WIDE,
    isBare: true,
  })
  const view = new Container()
  view.addChild(line)
  if (!by) return { view, high: () => line.height }
  const picture = createFeller(by, FELLER)
  view.addChild(picture)
  whenSized(line, () => {
    const left = -(FELLER + GAP + line.width) / 2
    picture.x = left + FELLER / 2
    line.x = left + FELLER + GAP + line.width / 2
  })
  // Its picture has a glow that is larger than itself.
  return { view, high: () => Math.max(line.height, FELLER) }
}

/** What became of the purse of who lives, in one line. */
const purseOf = ({ gold: carried }: Run, { family }: Legacy) => {
  // This one is the last of the family by now.
  const { gold } = family[family.length - 1]
  const isMost = isRecord(gold, family.slice(0, -1))
  // The first of all has something in its boots, so that there is a first upgrade.
  const boots = gold - carried
  const says =
    boots > 0
      ? `brought home, ${boots} of it in its boots`
      : isMost
        ? "The most that anybody ever brought home"
        : gold > 0
          ? "brought home, for all who come after"
          : "Not a coin came along, but somebody did"
  return { gold, isMost, says }
}

/** That purse, with its line below it. */
const createBrought = (run: Run, legacy: Legacy) => {
  const { gold, isMost, says } = purseOf(run, legacy)
  const purse = createPurse(0, 0, 40)
  const rays = createRays("#ffd45e")
  const line = say(says, 0, gold > 0 ? 38 : 0, {
    size: isMost ? 27 : 24,
    color: isMost ? GOLD : PALE,
    isBare: true,
  })
  let age = 0
  return {
    view: new Container({
      children: [
        ...(isMost ? [rays.view] : []),
        ...(gold > 0 ? [purse.view] : []),
        fitTo(line, WIDE),
      ],
    }),
    draw(seconds: number) {
      age += seconds
      purse.draw(gold, seconds)
      rays.draw(age, 84, Math.min(1, age * 2) * 0.8)
    },
  }
}

type Row = Readonly<{ view: Container; high: () => number }>
/** A line that takes as much room as it is high. */
const row = (view: Container): Row => ({ view, high: () => view.height })

/** Lines under each other, each of them right below the one before, in so much room. */
const stack = (
  all: readonly (Container | Row)[],
  { top, bottom, gap }: Readonly<Record<"top" | "bottom" | "gap", number>>,
) => {
  const lines = all.map((line) => ("high" in line ? line : row(line)))
  const view = new Container({
    y: top,
    children: lines.map((line) => line.view),
  })
  return {
    view,
    lay() {
      let y = 0
      for (const line of lines) {
        const high = line.high()
        line.view.y = y + high / 2
        y += high + gap
      }
      view.scale.set(Math.min(1, (bottom - top) / (y - gap)))
    },
  }
}

const meansIt = (lord: string) =>
  `${lord[0].toUpperCase()}${lord.slice(1)} means to do it again`

/** What became of the promise, with what that has paid. */
const createWord = (vow: Sworn) => {
  const { isKept } = vow
  const line = say(wordOf(vow), 0, 0, {
    size: isKept ? 28 : 24,
    isBare: true,
    color: isKept ? GOLD : PALE,
  })
  const view = new Container<Container>({ children: [line] })
  if (isKept) {
    const pays = say(`+${vow.vow.pays}`, 0, 0, {
      size: 28,
      isBare: true,
      color: "#ffe9a8",
    })
    const coin = new Graphics()
    drawCoin(coin, 0, 0, 12)
    whenSized(pays, () => {
      const wide = line.width + pays.width + 50
      line.x = (line.width - wide) / 2
      coin.x = line.x + line.width / 2 + 28
      pays.x = (wide - pays.width) / 2
    })
    view.addChild(coin, pays)
  }
  const fitted = new Container({ children: [view] })
  view.scale.set(Math.min(1, WIDE / view.width))
  return fitted
}

/** How it went, on the glass below the hero. */
const createTale = (run: Run, legacy: Legacy) => {
  const { heir, ending, felledBy, part, seenBefore } = run
  const hasWon = ending === "won"
  const isSafe = ending === "home"
  const says = hasWon
    ? wonLine(heir.name)
    : isSafe
      ? homeLine(heir.name)
      : (deedLine(felledBy) ?? lineOf(felledBy, heir.name))
  const feat = featOf(run, legacy.family)
  const bare = { isBare: true }
  const seen = seenBefore + roomsSeen(run)
  const { where } = parts[part]
  const went = hasWon
    ? `Through all of the castle, by ${seen} rooms`
    : isSafe
      ? `Came home by the washing basket`
      : `Fell ${where}, the ${ordinalOf(part)} part`
  const deed = ending === "fallen" ? deedOf(felledBy) : null
  const told = tellPrints(run.gear.prints, hasWon || isSafe, legacy.gold)
  // This is what the next one will hear of.
  const grudge = deed && meansIt(lordName(deed.by))
  const more =
    kinMore(run) ??
    grudge ??
    told ??
    feat ??
    // There is enough to be read where something was promised.
    (run.vow ? null : seen === 1 ? "One room seen" : `${seen} rooms seen`)
  const of = `${heroes[heir.hero].name}, ${oddnessOf(heir).name}`
  const isFallen = ending === "fallen"
  const plainly = isFallen ? whatDidIt(run) : null
  const gold = isFallen
    ? createHeaps(legacy.family[legacy.family.length - 1], legacy.luck)
    : createBrought(run, legacy)
  gold.view.y = isFallen ? HEAPS_AT : BROUGHT_AT
  const lines = stack(
    [
      // Of who fell, the name is over the window already.
      ...(isFallen
        ? []
        : [
            fitTo(
              say(heir.name, 0, 0, { ...bare, size: 48, color: GOLD }),
              450,
            ),
          ]),
      fitTo(say(of, 0, 0, { ...bare, size: 27, color: SEA }), 450),
      createEnd(hasWon || isSafe ? null : felledBy, says, !!deed),
      ...(plainly
        ? [fitTo(say(plainly, 0, 0, { ...bare, size: 27, color: CREAM }), WIDE)]
        : []),
      ...(run.vow ? [createWord(run.vow)] : []),
      fitTo(say(went, 0, 0, { ...bare, size: 26, color: CREAM }), WIDE),
      ...(more
        ? [
            fitTo(
              say(more, 0, 0, {
                ...bare,
                size: grudge ? 26 : told ? 25 : 23,
                color: grudge ? SEA : told ? BLUES[1] : feat ? SEA : PALE,
              }),
              WIDE,
            ),
          ]
        : []),
    ],
    isFallen
      ? { top: 22, bottom: 178, gap: 1 }
      : { top: 20, bottom: 250, gap: 4 },
  )
  return {
    view: new Container({ children: [lines.view, gold.view] }),
    draw(seconds: number) {
      lines.lay()
      gold.draw(seconds)
    },
  }
}

/** The end of a run: whoever it was becomes a pane in the family's window. */
export const createSummaryPage = (hands: Hands): Page => {
  const surface = createSurface("summary")
  const title = say("", MIDDLE, 50, { size: 56 })
  const stand = new Container(LAST_WINDOW)
  stand.y -= LAST_STANDS
  const panes = new Container()
  const spark = new Graphics()
  const shards = createShards()
  const hints = createHints(LAST_WINDOW.x, 1050)
  const outlook = new Container(OUTLOOK)
  const gone = say("", 0, 0, { size: 27, isBare: true, color: PALE })
  const content = new Container({
    children: [
      title,
      stand,
      panes,
      gone,
      outlook,
      spark,
      shards.view,
      hints.view,
    ],
  })
  const view = new Container({
    children: [surface.view, createTurner(hands), content],
  })

  let run: Run | null = null
  let last: ReturnType<typeof createPortrait> | null = null
  let tale: ReturnType<typeof createTale> | null = null
  let prints: ReturnType<typeof createBroughtPrints> | null = null
  let all: ReturnType<typeof createPane>[] = []
  let newest = 0
  let isLit = false
  let hasArrived = false
  let time = 0
  const stepsIn = createSteps()
  const pop = createSpring(0, { stiffness: 0.18, damping: 0.72 })

  const sparkAt = () => {
    const part = Math.max(
      0,
      Math.min(1, (time - SETS_OUT) / (ARRIVES - SETS_OUT)),
    )
    const eased = part * part * (3 - 2 * part)
    const to = placeOfPane(newest)
    const from = { x: LAST_WINDOW.x, y: LAST_WINDOW.y - LAST_STANDS - 120 }
    return {
      x: from.x + (to.x - from.x) * eased,
      y: from.y + (to.y - 70 - from.y) * eased - Math.sin(part * Math.PI) * 170,
      isFlying: part > 0 && part < 1,
    }
  }

  const light = (hasWon: boolean) => {
    const glow = surface.glow()
    if (!glow) return
    const { x, y } = LAST_WINDOW
    const way = { from: { x, y: y - LAST_STANDS }, speed: 1300 }
    glow.turn("wall", 0.3)
    glow.turn("frame", hasWon ? 1 : 0.6, way)
    glow.turn("panel", 0.8)
    glow.turn("wood", 0.55)
    glow.turn("sky", hasWon ? 1 : 0.55, { ...way, flash: hasWon ? 0.7 : 0.2 })
    for (let pane = 0; pane < newest; pane += 1) {
      glow.turn(`pane ${pane}`, 0.62, { from: placeOfPane(0), speed: 1700 })
    }
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen, legacy }) {
      if (screen.name !== "summary") return
      const { run: now, opened } = screen
      run = now
      time = 0
      isLit = false
      hasArrived = false
      surface.glow()?.darken()
      shards.clear()
      pop.set(0)
      const hasWon = run.ending === "won"
      const { heir } = run
      const named = hasWon
        ? "The castle is quiet at last"
        : run.ending === "home"
          ? `${heir.name} is home again`
          : `Here ends the tale of ${heir.name}`
      title.text = kinTitle(run) ?? named
      for (const child of stand.removeChildren())
        child.destroy({ children: true })
      last = createPortrait(heir.hero, { width: 440, height: 340, scale: 1.75 })
      tale = createTale(run, legacy)
      prints = createBroughtPrints(run.gear.prints, isHome(run))
      stand.addChild(prints.view, last.view, tale.view)

      for (const child of outlook.removeChildren())
        child.destroy({ children: true })
      // The hen comes next, and her feathers may be painted until then.
      preloadPictures([...feathersOf(legacy).keys()])
      outlook.addChild(createOutlook(legacy, opened))
      outlook.alpha = 0

      for (const child of panes.removeChildren())
        child.destroy({ children: true })
      const { family } = legacy
      const out = countGone(family.length)
      all = family.slice(out).map(createPane)
      newest = all.length - 1
      panes.addChild(...all.map((pane) => pane.view))
      const place = placeOfPane(FAMILY_ROW / 2)
      gone.position.set(place.x - 70, 142)
      gone.text =
        out > 0 ? `The ringers, and ${out} before them` : "The ringers"
    },
    draw({ screen }, { seconds, shown: part }) {
      if (!run) return
      time += seconds
      // A press brings the light there at once.
      const hasLight = screen.name !== "summary" || screen.hasLight
      if (hasLight) time = Math.max(time, ARRIVES)
      else time = Math.min(time, ARRIVES - 0.01)
      const hasWon = isHome(run)
      const glow = surface.glow()
      if (glow && !isLit) {
        isLit = true
        light(hasWon)
      }
      const at = sparkAt()
      if (!hasArrived && time >= ARRIVES) {
        hasArrived = true
        const to = placeOfPane(newest)
        const middle = { x: to.x, y: to.y - 70 }
        glow?.turn(`pane ${newest}`, 1, { from: middle, speed: 500, flash: 1 })
        glow?.flash("wood", { from: middle, speed: 900, flash: 0.35 })
        shards.star(middle, 120)
        shards.burst(middle, {
          count: 34,
          colors: STARS,
          vy: -6,
          speed: 12,
          size: 18,
        })
        pop.kick(0.2)
      }
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        pop.step(hasArrived ? 1 : 0)
        shards.step(OPEN)
        if (at.isFlying) {
          shards.burst(at, { count: 1, colors: STARS, speed: 3, size: 13 })
        }
      }
      if (hasArrived) outlook.alpha = Math.min(1, outlook.alpha + seconds * 3)
      shards.draw(0)
      spark.clear()
      if (at.isFlying) {
        spark.circle(at.x, at.y, 24).fill({ color: "#ffd98a", alpha: 0.4 })
        spark.circle(at.x, at.y, 12).fill("#fffbe8")
      }
      if (time < FITTED_SECONDS) for (const pane of all) pane.fit()
      last?.fit()
      tale?.draw(seconds)
      prints?.draw(seconds)
      const youngest = all[newest]
      if (youngest) {
        youngest.view.alpha = Math.min(1, Math.max(0, pop.now()))
        youngest.view.scale.set(0.6 + 0.4 * pop.now())
      }
      hints.draw([["confirm", "Turn the page"]], hands.device())
      content.alpha = part

      const lights: Light[] = []
      if (at.isFlying) {
        lights.push({ ...at, reach: 420, color: [1, 0.85, 0.5], strength: 1.6 })
      }
      const age = (time - ARRIVES) / FLARE_SECONDS
      if (age > 0 && age < 1) {
        const { x, y } = placeOfPane(newest)
        const strength = 2.4 * (1 - age) ** 2
        lights.push({
          x,
          y: y - 70,
          reach: 230,
          color: [1, 0.85, 0.5],
          strength,
        })
      }
      lights.push({
        x: LAST_WINDOW.x + Math.sin(time * 0.6) * 150,
        y: 460 + Math.cos(time * 0.8) * 90,
        reach: 420,
        color: [1, 0.86, 0.62],
        strength: 0.4,
      })
      surface.draw(seconds, part, lights)
    },
  }
}
