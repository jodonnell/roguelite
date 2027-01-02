import { Container } from "pixi.js"
import type { Screen } from "@/src/session/game"
import { candleOf } from "@/src/sim/candles"
import { dailyOf } from "@/src/sim/daily"
import { heroes } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { quirks } from "@/src/sim/quirks"
import { smallCandles } from "@/src/draw/candles/flame"
import { createPart } from "@/src/draw/glass/part"
import { STAGE_WIDTH } from "@/src/draw/size"
import { dayBefore, spokenDay } from "@/src/session/day"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import {
  DAILY_PANEL,
  DAILY_WEEK,
  DAILY_WINDOW,
  placeOfDay,
} from "./plates/daily"
import { createPortrait } from "./portrait"
import { createSurface } from "./surface"
import { createTurner } from "./turner"
import { CREAM, fitTo, GOLD, PALE, say, SEA } from "./text"

const SUN = { x: DAILY_WINDOW.x, y: DAILY_WINDOW.y - 460 }

const timeOf = (steps: number) => {
  const seconds = Math.floor(steps / STEPS_PER_SECOND)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

/** The castle of the day: the same for everybody, and gone tomorrow. */
export const createDailyPage = (hands: Hands): Page => {
  const surface = createSurface("daily")
  const title = say("", STAGE_WIDTH / 2, 56, { size: 56 })
  const stand = new Container({
    x: DAILY_WINDOW.x,
    y: DAILY_WINDOW.y - DAILY_WINDOW.stands,
  })
  const words = new Container()
  const week = new Container()
  const hints = createHints(STAGE_WIDTH / 2, 1042, 28, (deed) =>
    hands.press(deed === "back" ? "back" : "confirm"),
  )
  const content = new Container({
    children: [title, stand, words, week, hints.view],
  })
  const view = new Container({
    children: [surface.view, createTurner(hands), content],
  })
  let screen: Extract<Screen, { name: "daily" }> | null = null
  let portrait: ReturnType<typeof createPortrait> | null = null
  let isLit = false
  let days: readonly string[] = []

  const empty = (from: Container) => {
    for (const child of from.removeChildren()) child.destroy({ children: true })
  }

  /** How it went, just now and at its best. */
  const tellBest = ({ days }: Legacy, day: string) => {
    const best = days.find((one) => one.day === day)
    if (!best)
      return "Not tried yet. You keep the gold of your first win or way home."
    const { hasWon, steps, rooms, of, tries } = best
    const what = hasWon
      ? `Won in ${timeOf(steps)}`
      : `${rooms} of ${of} rooms cleared`
    return `Best of ${tries === 1 ? "one try" : `${tries} tries`}: ${what}`
  }

  const tell = (now: Extract<Screen, { name: "daily" }>, legacy: Legacy) => {
    const { heir, candles, part } = dailyOf(now.day)
    const { x, top, width } = DAILY_PANEL
    const bare = { isBare: true }
    empty(stand)
    empty(words)
    portrait = createPortrait(heir.hero, {
      width: 460,
      height: 330,
      scale: 1.75,
    })
    stand.addChild(
      portrait.view,
      fitTo(say(heir.name, 0, 62, { ...bare, size: 46, color: GOLD }), 480),
      say(heroes[heir.hero].name, 0, 108, { ...bare, size: 29 }),
      say(quirks[heir.quirk].name, 0, 168, { ...bare, size: 30, color: SEA }),
      say(quirks[heir.quirk].blurb, 0, 222, { ...bare, size: 25, wrap: 460 }),
    )
    const { run } = now
    const ending =
      run &&
      (run.ending === "won"
        ? `Won in ${timeOf(run.step)}`
        : run.ending === "home"
          ? `Came home, with ${run.gold} gold`
          : "You died. Try again!")
    words.addChild(
      say(
        ending ??
          `Today: ${parts[part].name}. All players get the same castle.`,
        x,
        top + 58,
        { ...bare, size: ending ? 46 : 36, color: ending ? GOLD : CREAM },
      ),
    )
    const from = top + 146
    const apart = 112
    candles.forEach((name, i) => {
      const y = from + i * apart
      const small = createPart(smallCandles[name]).view
      small.position.set(x - width / 2 + 62, y + 44)
      small.scale.set(1.7)
      const at = x - width / 2 + 112
      const called = say(candleOf(name).name, at, y, {
        ...bare,
        size: 38,
        color: candleOf(name).flame,
      })
      const rule = say(candleOf(name).rule, at, y + 44, { ...bare, size: 31 })
      for (const line of [called, rule]) {
        line.anchor.set(0, 0.5)
        fitTo(line, width - 150)
      }
      words.addChild(small, called, rule)
    })
    words.addChild(
      say(tellBest(legacy, now.day), x, top + 506, {
        ...bare,
        size: 32,
        color: SEA,
      }),
    )
  }

  const showWeek = (legacy: Legacy) => {
    empty(week)
    days.forEach((day, i) => {
      const { x, y } = placeOfDay(i)
      const best = legacy.days.find((one) => one.day === day)
      const label = say(day.slice(-2).replace(/^0/, ""), x, y - 21, {
        size: 28,
        isBare: true,
        color: best?.hasWon ? GOLD : PALE,
      })
      week.addChild(label)
      if (!best) return
      const visitor = createPortrait(dailyOf(day).heir.hero, {
        width: 96,
        height: 96,
        scale: 0.6,
      })
      visitor.view.onRender = visitor.fit
      visitor.view.position.set(x, y - 46)
      week.addChild(visitor.view)
    })
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen: now, legacy }) {
      if (now.name !== "daily") return
      screen = now
      isLit = false
      surface.glow()?.darken()
      title.text = `The castle of ${spokenDay(now.day)}`
      days = Array.from({ length: DAILY_WEEK }, (_, i) =>
        dayBefore(now.day, DAILY_WEEK - 1 - i),
      )
      tell(now, legacy)
      showWeek(legacy)
    },
    draw({ legacy }, { seconds, shown }) {
      if (!screen) return
      const glow = surface.glow()
      if (glow && !isLit) {
        isLit = true
        glow.turn("wall", 0.3)
        glow.turn("frame", 0.75)
        glow.turn("panel", 0.8)
        const hasLost = screen.run?.ending === "fallen"
        glow.turn("sky", hasLost ? 0.6 : 1, {
          from: SUN,
          speed: 1100,
          flash: screen.run?.ending === "won" ? 0.8 : 0.2,
        })
        days.forEach((day, i) => {
          const best = legacy.days.find((one) => one.day === day)
          if (!best) return
          const { x, y } = placeOfDay(i)
          const way = { from: { x, y: y - 90 }, speed: 400, flash: 0.5 }
          glow.turn(`day ${i}`, best.hasWon ? 1 : 0.4, way)
        })
      }
      portrait?.fit()
      hints.draw(
        [
          ["confirm", screen.run ? "Try again" : "Go in"],
          ["back", "Back"],
        ],
        hands.device(),
      )
      content.alpha = shown
      surface.draw(seconds, shown, [
        { ...SUN, reach: 420, color: [1, 0.8, 0.45], strength: 0.4 },
      ])
    },
  }
}
