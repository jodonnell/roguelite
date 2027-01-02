import { CanvasTextMetrics, Container, Graphics, type Text } from "pixi.js"
import { INK } from "@/src/draw/look"
import { sizeOfWords, whenSized, words } from "@/src/draw/words"

export const CREAM = "#fff4d6"
export const GOLD = "#ffd45e"
export const PALE = "#b9b6e0"
export const ROSE = "#ff8a92"
export const SEA = "#8fe6da"

type SayOptions = Readonly<{
  size?: number
  color?: string
  wrap?: number
  /** Lies on dark glass, and needs no edge of its own. */
  isBare?: boolean
}>

/** Words on glass, around a middle point. */
export const say = (
  text: string,
  x: number,
  y: number,
  { size = 28, color = CREAM, wrap, isBare }: SayOptions = {},
): Text => {
  const made = words(text, x, y, { size, color, wrap })
  if (!isBare) {
    made.style.stroke = {
      color: "#1b1533",
      width: Math.max(5, size * 0.17),
      join: "round",
    }
  }
  whenSized(made, () => {
    made.style.lineHeight = sizeOfWords(size) * 1.16
    if (wrap) balance(made, wrap)
  })
  return made
}

/** So much narrower each try is. */
const STEP = 12
/** Makes lines about as long as each other, so that no word is left alone. */
export const balance = (text: Text, wrap: number) => {
  const linesAt = (width: number) => {
    text.style.wordWrapWidth = width
    return CanvasTextMetrics.measureText(text.text, text.style).lines.length
  }
  const count = linesAt(wrap)
  // Narrower by so many steps it still fits, and by so many no longer. It is halved each
  // time, as measuring takes long.
  let fits = 0
  let breaks = count > 1 ? Math.ceil(wrap / STEP) : 1
  while (breaks - fits > 1) {
    const steps = Math.floor((fits + breaks) / 2)
    if (linesAt(wrap - steps * STEP) === count) fits = steps
    else breaks = steps
  }
  text.style.wordWrapWidth = wrap - fits * STEP
}

/** Makes words smaller if they are longer than this. */
export const fitTo = (text: Text, width: number): Text => {
  whenSized(text, () => {
    text.scale.set(1)
    if (text.width > width) text.scale.set(width / text.width)
  })
  return text
}

/** The bell that is struck on a coin, in a coin of radius 1. */
const BELL = [
  0, -0.42, 0.17, -0.34, 0.24, -0.06, 0.27, 0.14, 0.42, 0.26, 0.42, 0.34, 0.12,
  0.34, 0, 0.46, -0.12, 0.34, -0.42, 0.34, -0.42, 0.26, -0.27, 0.14, -0.24,
  -0.06, -0.17, -0.34,
]

/** A coin of yellow glass around x, y: a bright rim, a deeper middle, and a bell on it. */
export const drawCoin = (g: Graphics, x: number, y: number, size: number) => {
  g.circle(x, y, size).fill(INK)
  g.circle(x, y, size * 0.84).fill("#e8981f")
  // The light comes from the upper right, as on all glass.
  g.circle(x + size * 0.05, y - size * 0.05, size * 0.77).fill("#ffd04a")
  g.circle(x, y, size * 0.6).fill("#f0a62c")
  g.circle(x + size * 0.05, y - size * 0.05, size * 0.53).fill("#ffc23e")
  g.poly(BELL.map((at, i) => (i % 2 ? y : x) + at * size)).fill("#8a4a14")
  const rim = size * 0.71
  g.moveTo(x + Math.cos(-1.3) * rim, y + Math.sin(-1.3) * rim)
  g.arc(x, y, rim, -1.3, -0.25)
  g.stroke({ color: "#fff6d0", width: size * 0.11, cap: "round" })
}

type Purse = Readonly<{
  view: Container
  draw: (gold: number, seconds: number) => void
  /** It has too little in it, and shakes. */
  shake: () => void
}>

/** How much gold there is. It counts up and down to it. */
export const createPurse = (x: number, y: number, size: number): Purse => {
  const coin = new Graphics()
  drawCoin(coin, 0, 0, size * 0.52)
  const amount = say("", 0, -1, { size, color: "#ffe9a8" })
  amount.anchor.set(0, 0.5)
  const view = new Container({ x, y, children: [coin, amount] })
  let shown = -1
  let shaking = 0
  const show = (gold: number) => {
    const text = Math.round(gold).toLocaleString("en")
    if (amount.text === text) return
    amount.text = text
    const long = size * 1.3 + amount.width
    coin.x = -long / 2 + size * 0.52
    amount.x = coin.x + size * 0.76
  }
  return {
    view,
    shake() {
      shaking = 1
    },
    draw(gold, seconds) {
      if (shown < 0) shown = gold
      const next = shown + (gold - shown) * (1 - Math.exp(-seconds * 11))
      shown = Math.abs(gold - next) < 0.6 ? gold : next
      show(shown)
      shaking = Math.max(0, shaking - seconds * 3)
      view.x = x + Math.sin(shaking * 26) * shaking * 12
      amount.style.fill = shaking > 0 ? ROSE : "#ffe9a8"
    },
  }
}

/** Told where a browser doesn't let the game close itself. */
export const HOW_TO_CLOSE =
  "The browser keeps this window open. Close it with Alt+F4, or Cmd+Q on a Mac."
