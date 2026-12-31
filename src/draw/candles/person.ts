import { Container } from "pixi.js"
import { type CandleName, candleNames, candleOf } from "@/src/sim/candles"
import { createHalo, preloadHalos } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { createSpring } from "../spring"
import { flameOf, folk, wickGlass } from "./folk"

const flames = Object.fromEntries(
  candleNames.map((name) => [name, flameOf(candleOf(name).flame)]),
) as Readonly<Record<CandleName, Glass>>

/** Gets the glass of all candles ready before they are seen. */
export const preloadFolk = () => {
  for (const name of candleNames) {
    const { body, asleep, awake } = folk[name]
    preloadGlass([body, asleep, awake, flames[name], wickGlass])
  }
  preloadHalos(Object.values(flames))
}

/** One of the candles, which wakes up when it is lit. */
export const createPerson = (name: CandleName) => {
  const { body, asleep, awake, wicks } = folk[name]
  const sleeps = createPart(asleep).view
  const wakes = createPart(awake).view
  const fires = wicks.map(({ x, y, size }) => {
    const halo = createHalo(flames[name], 20)
    halo.tint = candleOf(name).flame
    const fire = new Container({
      children: [halo, createPart(flames[name]).view],
    })
    fire.position.set(x, y)
    return { fire, halo, size }
  })
  const threads = wicks.map(({ x, y }) => {
    const { view } = createPart(wickGlass)
    view.position.set(x, y)
    return view
  })
  const figure = new Container({
    children: [
      createPart(body).view,
      sleeps,
      wakes,
      ...threads,
      ...fires.map(({ fire }) => fire),
    ],
  })
  const hop = createSpring(0, { stiffness: 0.2, damping: 0.72 })
  const grown = createSpring(0, { stiffness: 0.22, damping: 0.66 })
  const seed = candleNames.indexOf(name)
  let isLit = false
  let time = seed * 1.7
  return {
    view: figure,
    /** It has been asked for something it can't do. */
    refuse: () => hop.kick(0.16),
    step(isLitNow: boolean) {
      if (isLitNow !== isLit) hop.kick(isLitNow ? 0.2 : -0.12)
      isLit = isLitNow
      hop.step(0)
      grown.step(isLit ? 1 : 0)
    },
    draw(seconds: number, isChosen: boolean) {
      time += seconds
      sleeps.visible = !isLit
      wakes.visible = isLit
      const breath =
        Math.sin(time * (isLit ? 3.4 : 1.4)) * (isLit ? 0.018 : 0.01)
      const tall = 1 + hop.now() + breath
      figure.scale.set(1 / Math.sqrt(Math.max(0.5, tall)), tall)
      figure.rotation = isLit ? Math.sin(time * 1.7) * 0.022 : 0
      const light = isLit ? 255 : isChosen ? 235 : 190
      figure.tint =
        (light << 16) | (light << 8) | Math.min(255, Math.round(light * 1.25))
      const big = Math.max(0, grown.now())
      fires.forEach(({ fire, halo, size }, i) => {
        fire.visible = big > 0.02
        const flicker = Math.sin(time * 11 + i * 2) * 0.05
        const high = 1 + flicker + Math.sin(time * 4.3 + i) * 0.06
        fire.scale.set(size * big * (1 - flicker), size * big * high)
        fire.rotation = Math.sin(time * 3.1 + i) * 0.07
        halo.alpha = 0.55
      })
    },
  }
}
