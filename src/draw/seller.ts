import { atHand } from "@/src/sim/atHand"
import { Container, Graphics } from "pixi.js"
import type { FindName } from "@/src/sim/finds"
import type { Seller } from "@/src/sim/finds/find"
import { BUNDLE_FALLS, hasSoldOut } from "@/src/sim/finds/offers"
import type { Run } from "@/src/sim/state"
import {
  arm,
  auntie,
  HEM,
  openUmbrella,
  parcel,
  pole,
  shutUmbrella,
} from "./bag/drizzle"
import { bundle } from "./bag/pictures"
import { findLooks } from "./finds/index"
import { createHalo } from "./glass/halo"
import { createPart } from "./glass/part"
import { INK } from "./look"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { say } from "./pages/text"
import { createSpring } from "./spring"
import { turns } from "./turns"

type TradeView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** Her place under the pole, and where her goods hang from the hem. */
const AUNTIE_X = -30
const GOODS_X = [-96, 46, 98]
const GOOD_SIZE = 0.25
/** No words are higher than this. */
const HIGHEST = 64
const DROPS = 26
/** From this near, she says something. */
const TALKS_WITHIN = 330

const LINES = {
  open: "“Oh! Is it over, dear?”",
  sells: "“It's all a little damp, dear.”",
  sold: "“One more, dear? They get lonely.”",
  none: "“All gone, dear. Mind the puddle.”",
}
const lineOf = (seller: Seller) => {
  if (hasSoldOut(seller)) return LINES.none
  if (seller.sold > 0) return LINES.sold
  return seller.openSteps < 150 ? LINES.open : LINES.sells
}

/** Words and keys that come when they are of use. */
const createHint = (hands: Hands, text: string) => {
  const hints = createHints(0, 0, 27)
  hints.view.alpha = 0
  return {
    view: hints.view,
    show(isWanted: boolean, x: number, y: number) {
      const isShown = isWanted && turns.ask(text, "find", text)
      hints.draw([["take", text]], hands.device())
      // Near the ceiling, it is still in the picture.
      hints.view.position.set(x, Math.max(HIGHEST, y))
      const { alpha } = hints.view
      hints.view.alpha = Math.max(
        0,
        Math.min(1, alpha + (isShown ? 0.14 : -0.2)),
      )
    },
  }
}

const createDrizzle = () => {
  const shut = createPart(shutUmbrella).view
  const canopy = createPart(openUmbrella).view
  const goods = new Container()
  const rain = new Graphics()
  const aunt = new Container({
    children: [createPart(auntie).view, createPart(arm).view],
  })
  aunt.x = AUNTIE_X
  const under = new Container({
    children: [rain, createPart(pole).view, aunt, goods],
  })
  const view = new Container({ children: [shut, under, canopy] })
  const wide = createSpring(0, { stiffness: 0.2, damping: 0.74 })
  const words = say("", 0, -276, { size: 27 })
  words.alpha = 0
  let hung = ""
  let nods = 0

  /** Hangs up what she has. Until she has shown it, it is in paper. */
  const hang = ({ stock, sold }: Seller) => {
    const isKnown = stock.length > 0
    const names: (FindName | null)[] = isKnown
      ? [...stock]
      : [null, null, null].slice(sold)
    const now = names.join()
    if (now === hung) return
    hung = now
    for (const child of goods.removeChildren()) {
      child.destroy({ children: true })
    }
    names.forEach((name, i) => {
      const string = new Graphics()
      string.moveTo(0, -6).lineTo(0, 14).stroke({ color: INK, width: 5 })
      const good = createPart(name ? findLooks[name].emblem : parcel).view
      good.y = name ? 34 : 10
      if (name) good.scale.set(GOOD_SIZE)
      const one = new Container({ children: [string, good] })
      one.position.set(GOODS_X[i], HEM.y)
      goods.addChild(one)
    })
  }

  return {
    view,
    words,
    step({ hero }: Run, seller: Seller) {
      const isOpen = seller.openSteps > 0
      // One that was open when the hero came in again has no need to spring.
      if (isOpen && seller.openSteps > 60 && wide.now() < 0.1) wide.set(1)
      wide.step(isOpen ? 1 : 0)
      nods = isOpen ? nods + 1 : 0
      const isNear = Math.abs(hero.x - seller.x) < TALKS_WITHIN
      const line = lineOf(seller)
      const isTalking =
        isOpen &&
        isNear &&
        seller.openSteps > 24 &&
        turns.ask("seller", "joke", line)
      words.alpha = Math.max(
        0,
        Math.min(1, words.alpha + (isTalking ? 0.08 : -0.08)),
      )
      if (words.text !== line) words.text = line
      words.position.set(seller.x, Math.max(HIGHEST + 40, seller.y - 268))
    },
    draw(run: Run, seller: Seller, alpha: number) {
      const { x, y, openSteps } = seller
      view.position.set(x, y)
      const now = run.step + alpha
      const isOpen = openSteps > 0
      shut.visible = !isOpen
      under.visible = isOpen
      canopy.visible = isOpen
      if (!isOpen) {
        // She breathes under there, and is dim beside any foe.
        shut.tint = "#b4aed4"
        shut.scale.set(1 + 0.012 * Math.sin(now * 0.05), 1)
        shut.rotation = 0.012 * Math.sin(now * 0.031)
        return
      }
      const open = Math.max(0.05, wide.now())
      canopy.scale.set(open, 1 + (1 - open) * 0.25)
      const side = run.hero.x < x ? -1 : 1
      aunt.scale.set(side, 1 + 0.015 * Math.sin(nods * 0.07))
      aunt.x = side * AUNTIE_X
      hang(seller)
      goods.children.forEach((good, i) => {
        good.x = GOODS_X[i] * side * open
        good.rotation = 0.09 * Math.sin(now * 0.05 + i * 1.7)
        good.alpha = Math.min(1, openSteps / 16)
      })
      rain.clear()
      for (let i = 0; i < DROPS; i += 1) {
        const across = ((i * 0.618) % 1) * 2 - 1
        const down = (now * 0.021 + i * 0.37) % 1
        const from = { x: across * HEM.wide * 0.86 * open, y: HEM.y + 6 }
        const at = from.y + down * -from.y
        rain
          .moveTo(from.x, Math.min(0, at))
          .lineTo(from.x, Math.min(0, at + 13))
          .stroke({ color: "#9adcff", width: 3, alpha: 0.65 })
        if (down > 0.93) {
          rain
            .ellipse(from.x, -2, 9 * (down - 0.9) * 10, 2.4)
            .stroke({ color: "#c8efff", width: 2, alpha: 0.6 })
        }
      }
    },
  }
}

/** Where finds come from: bundles out of chests, and Auntie Drizzle. */
export const createTradeView = (hands: Hands): TradeView => {
  const halo = createHalo(bundle, 40)
  halo.tint = "#ffd98a"
  const cloth = createPart(bundle).view
  const present = new Container({ children: [halo, cloth] })
  const drizzle = createDrizzle()
  const toOpen = createHint(hands, "Open it")
  const toBuy = createHint(hands, "See what she has")
  const lastBundle = { x: 0, y: 0 }

  return {
    view: new Container({
      children: [drizzle.view, present, drizzle.words, toOpen.view, toBuy.view],
    }),
    step(run) {
      const { seller, bundles, offer } = run.finds
      const here = bundles.find(({ room }) => room === run.at)
      if (here) Object.assign(lastBundle, { x: here.x, y: here.y })
      const near = atHand(run)
      const isOpening = !offer && !!near.bundle
      toOpen.show(isOpening, lastBundle.x, lastBundle.y - 196)
      const isHere = seller?.room === run.at
      drizzle.words.visible = isHere
      if (!seller || !isHere) toBuy.show(false, -900, 0)
      else {
        drizzle.step(run, seller)
        toBuy.show(!offer && !!near.seller, seller.x, seller.y - 312)
      }
    },
    draw(run, alpha) {
      const { seller, bundles } = run.finds
      const isHere = seller?.room === run.at
      drizzle.view.visible = isHere
      if (seller && isHere) drizzle.draw(run, seller, alpha)
      const here = bundles.find(({ room }) => room === run.at)
      present.visible = !!here
      if (!here) return
      const now = here.age + alpha
      const part = Math.min(1, now / BUNDLE_FALLS)
      const landed = Math.max(0, now - BUNDLE_FALLS)
      // It tumbles out in an arc, lands softly, and hops when it gets bored.
      const settling = Math.exp(-landed / 7) * Math.cos(landed * 0.55)
      const squash = part < 1 ? -0.1 : 0.22 * settling
      const beat = (landed % 110) / 22
      const hop = landed > 60 && beat < 1 ? Math.sin(beat * Math.PI) : 0
      present.position.set(
        here.x,
        here.y - 120 * Math.sin(part * Math.PI) - 16 * hop,
      )
      present.scale.set(1 + squash, 1 - squash + hop * 0.06)
      cloth.rotation = 0
      present.rotation = part < 1 ? (1 - part) * -Math.PI * 2 : 0
      halo.alpha = 0.42 + 0.16 * Math.sin(now * 0.08)
    },
  }
}
