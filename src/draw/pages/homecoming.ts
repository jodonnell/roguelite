import { Container, Graphics } from "pixi.js"
import { OPENING } from "@/src/session/opening"
import { type Beat, beatAt, type Tale } from "@/src/session/belfry"
import { candleNames } from "@/src/sim/candles"
import { clamp01, mix, smooth } from "@/src/draw/between"
import { createLines, type Line } from "@/src/draw/belfry/lines"
import { createRoad } from "@/src/draw/belfry/road"
import { awakeWords, outsideWords, roadWords } from "@/src/draw/belfry/words"
import { createPerson } from "@/src/draw/candles/person"
import { disc, eyes } from "@/src/draw/foes/pieces"
import { cutGlass } from "@/src/draw/furniture/cutGlass"
import { strips } from "@/src/draw/glass/cuts"
import { createHalo } from "@/src/draw/glass/halo"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { createRays } from "@/src/draw/moments/rays"
import { createCastle, GATE, nightTint } from "@/src/draw/opening/castle"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createHints } from "./keys"
import { hill, path } from "./opening"
import type { Hands, Page } from "./page"
import { HOME_WORDS, LAMP } from "./plates/homecoming"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { createTurner } from "./turner"

/** The bell of glass, as small as it is from here. It hangs where the old one did. */
const lamp = cutGlass((cut) => {
  cut(ellipse(0, 90, 10, 10, 12), { colors: ["#ffe9a0"], light: 1.5, lead: 4 })
  cut([-16, 2, 16, 2, 34, 22, 38, 56, 54, 80, -54, 80, -38, 56, -34, 22], {
    colors: ["#2f9fe8", "#f0559c", "#34c48a", "#ffc23e", "#9a62ec", "#ff9a3c"],
    light: 1.2,
    cut: (x, y) => Math.floor((x + 60) / 21) * 7 + Math.floor(y / 27),
    lead: 5,
    inner: 3,
  })
  cut(box(-56, 74, 112, 12), {
    colors: ["#ffe9a0", "#ffd564"],
    light: 1.5,
    cut: strips(0, 26),
    lead: 4,
  })
})

/** Two windows of the castle are its eyes, and its gate is its mouth. */
const EYES = { x: 960, y: 636 - 66 }
const at = [
  [-30, 0],
  [30, 0],
] as const
const face = { at, size: 23, white: "#ffe9a0", rage: "#1a1030" }
const looks: Readonly<Record<"awake" | "tired", Glass>> = {
  awake: eyes({ ...face, isHarmless: true }, "wide"),
  tired: eyes(face, "tired"),
}
const cheeks = [-1, 1].map((side) =>
  disc(side * 50, 26, 11, 7, "#ff9ccc", { light: 1.05, outer: 3 }),
)

/** How near one is at first, when there is nothing but the lamp to be seen. */
const NEAR = 2.5
/** The steps of that part in which one goes back from it. */
const BACK = { from: 70, to: 270 }
/** The castle goes back to where it stood, as in the opening the other way around. */
const MENDS = { from: 110, to: 330 }
const LAST_TOLL = OPENING.tolls[OPENING.tolls.length - 1]
const FALLEN = LAST_TOLL + 60
const WHOLE = OPENING.tolls[0] - 10
/** So far below its hook the middle of the lamp is. */
const LAMP_HANGS = 76
/** When in the last part it opens its eyes, and when it turns over. */
const WAKES = 46
const TURNS_OVER = 74

/** The same castle as in the opening, at night, with the lamp on. */
export const createHomecomingPage = (hands: Hands): Page => {
  const surface = createSurface("homecoming")
  const castle = createCastle(OPENING.tolls, true)
  const bell = createPart(lamp).view
  const halo = createHalo(lamp, 60)
  halo.tint = 0xffd88a
  castle.hung.addChild(halo, bell)
  const meadow = createPart(hill).view
  const way = createPart(path).view
  const rays = createRays("#ffe08a")
  const views = Object.entries(looks).map(([name, glass]) => ({
    name,
    view: createPart(glass).view,
  }))
  const gaze = new Container({
    ...EYES,
    children: [createPart(cheeks).view, ...views.map(({ view }) => view)],
  })
  const people = new Container()
  const stand = new Container()
  // All of it is seen from the lamp, so that this stays where it is on the glass.
  const scene = new Container({
    ...LAMP,
    pivot: castle.bell,
    children: [rays.view, meadow, way, castle.view, gaze, stand, people],
  })
  // What lies on the hill ends above the words.
  const above = new Graphics()
    .rect(-400, 0, STAGE_WIDTH + 800, HOME_WORDS.top - 8)
    .fill("#000000")
  scene.mask = above
  const words = createLines(
    HOME_WORDS.x,
    (HOME_WORDS.top + STAGE_HEIGHT) / 2 - 3,
  )
  const hints = createHints(STAGE_WIDTH - 130, STAGE_HEIGHT - 36, 24)
  const content = new Container({
    children: [above, scene, words.view, hints.view],
  })
  const view = new Container({
    children: [surface.view, createTurner(hands), content],
  })

  let tale: Tale | null = null
  let road: ReturnType<typeof createRoad> | null = null
  let candles: { one: ReturnType<typeof createPerson>; isLit: boolean }[] = []
  let lines = new Map<Beat["what"], readonly Line[]>()
  let last = 0
  let time = 0
  const stepsIn = createSteps()

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen, legacy }) {
      if (screen.name !== "belfry") return
      ;({ tale } = screen)
      time = 0
      last = screen.steps
      const now = tale
      surface.glow()?.darken()
      for (const from of [people, stand]) {
        for (const child of from.removeChildren()) {
          child.destroy({ children: true })
        }
      }
      const { family } = legacy
      const all = family.filter(
        (one) => now.told.includes(one) || now.others.includes(one),
      )
      const home = family.filter(
        (one) => one !== now.winner && (one.cameHome || one.hasWon),
      )
      road = createRoad(all, home, now.winner)
      people.addChild(road.view)

      // Those that burn, and the one that comes next, which nobody has lit
      const { lit } = screen.run.candles
      const next = candleNames.find((name) => !lit.includes(name))
      candles = [...lit, ...(next ? [next] : [])].map((name, i, { length }) => {
        const one = createPerson(name)
        one.view.scale.set(length > 5 ? 0.5 : 0.62)
        const apart = length > 5 ? 52 : 72
        one.view.position.set(
          GATE.x + 130 + i * apart,
          GATE.y + 76 + (i % 2) * 14,
        )
        stand.addChild(one.view)
        return { one, isLit: lit.includes(name) }
      })

      const inTurn = (texts: readonly string[], from: number, apart = 130) =>
        texts.map((text, i) => ({
          text,
          at: from + i * apart,
          size: [38, 38, 35, 27][texts.length],
        }))
      const hasMetNobody = legacy.deeds.includes("nobodyDidIt")
      lines = new Map([
        ["outside", inTurn(outsideWords(now), now.isFirst ? 34 : 20)],
        ["road", inTurn(roadWords(now), 16, 210)],
        ["awake", inTurn(awakeWords(now, lit.length, hasMetNobody), 50, 104)],
      ])
    },
    draw({ screen }, { seconds, shown }) {
      if (!tale || !road) return
      const now = tale
      if (screen.name === "belfry") last = screen.steps
      const beat = beatAt(now, last)
      const steps = last - beat.from
      time += seconds
      const of = (what: Beat["what"]) => {
        const one = now.beats.find((other) => other.what === what)
        return one ? last - one.from : -1
      }
      const since = of("outside")
      const pace = now.isFirst ? 1 : 1.8
      const goes = smooth((since * pace - BACK.from) / (BACK.to - BACK.from))
      const near = mix(NEAR, 1, goes)
      scene.scale.set(near)

      const awake = of("awake")
      const isAwake = awake >= 0
      // The night of the opening goes backwards. Later it turns over once more.
      const mended = clamp01(
        (since * pace - MENDS.from) / (MENDS.to - MENDS.from),
      )
      const turned = isAwake ? awake - TURNS_OVER : -1
      const castleSteps =
        turned >= 0
          ? OPENING.tolls[0] + Math.min(turned, 62)
          : mended < 1
            ? mix(FALLEN, WHOLE, mended)
            : WHOLE - (since - MENDS.to / pace)
      const roadFrom = of("road")
      const road0 = now.beats.find(({ what }) => what === "road")
      const lasts = road0 ? road0.to - road0.from : 1
      const gate =
        smooth(roadFrom / 30) * (isAwake ? 1 - smooth(awake / 24) : 1)
      castle.draw(castleSteps, 0, road0 ? gate : 0, 0)
      // While the belfry is on its way back, one looks at the lamp, wherever it is.
      const hangs = scene.toLocal({ x: 0, y: 0 }, castle.hung)
      if (mended < 1) scene.pivot.set(hangs.x, hangs.y + LAMP_HANGS)
      else scene.pivot.copyFrom(castle.bell)
      rays.view.position.copyFrom(scene.pivot)
      const light = mix(0.34, 1, mended)
      meadow.tint = nightTint(mix(0.3, 0.72, mended))
      way.tint = nightTint(mix(0.4, 1, mended))
      halo.alpha = 0.8 + Math.sin(time * 2.1) * 0.08
      rays.draw(time * 40, mix(300, 560, goes), 0.75)
      road.draw(
        roadFrom < 0 && !isAwake ? 0 : roadFrom < 0 ? 9999 : roadFrom,
        lasts,
        time * 60,
        light,
      )

      // It opens its eyes, one after the other, and looks about.
      const opens = smooth((awake - WAKES) / 8)
      gaze.visible = isAwake && opens > 0
      const isBlinking = awake > 130 && awake % 210 < 7
      gaze.scale.set(1, isBlinking ? 0.12 : opens)
      gaze.y = EYES.y + Math.sin(time * 1.4) * 1.5
      for (const { name, view: one } of views) {
        one.visible = name === (awake > 190 ? "tired" : "awake")
      }

      stand.alpha = now.isFirst ? smooth((awake - 120) / 30) : goes
      const stepped = stepsIn(seconds)
      for (const { one, isLit } of candles) {
        for (let i = 0; i < stepped; i += 1) one.step(isLit)
        one.draw(seconds, true)
      }

      const glow = surface.glow()
      if (glow) {
        const from = LAMP
        glow.turn("night", 0.75, { from, speed: 900 })
        glow.turn("stars", 1, { from, speed: 500, flash: 0.5 })
        glow.turn("panel", 0.8)
        glow.turn("frame", 0.7)
        glow.turn("far hills", goes > 0.4 ? 0.9 : 0.3, { from, speed: 800 })
        // Ring after ring, the light goes out over the hills.
        for (let i = 0; i < 5; i += 1) {
          const isLit = since * pace > 20 + (4 - i) * 46
          glow.turn(`ring ${i}`, isLit ? (isAwake ? 0.7 : 1) : 0.1, {
            from,
            speed: 520,
            flash: isLit && !isAwake ? 0.35 : 0,
          })
        }
      }
      words.draw(lines.get(beat.what) ?? [], steps)
      const left = beat.what === "awake" ? 99 : beat.to - last
      words.view.alpha = smooth(left / 14)
      hints.draw([["confirm", "Go on"]], hands.device())
      hints.view.alpha = isAwake ? smooth((steps - 150) / 30) : 0.6
      content.alpha = shown
      surface.draw(seconds, shown, [
        {
          ...LAMP,
          reach: 760,
          color: [1, 0.86, 0.6],
          strength: 0.6,
        },
      ])
    },
  }
}
