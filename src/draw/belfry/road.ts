import { Container } from "pixi.js"
import type { Ancestor } from "@/src/sim/legacy"
import { clamp01, mix, smooth } from "../between"
import { cutGlass } from "../furniture/cutGlass"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { drawHero } from "../hero"
import { GATE, nightTint } from "../opening/castle"

/*
 * They come home: from both sides out of the dark, along the hill, and up the way to the
 * gate. The castle and the hill are those of the opening.
 */

/** So long each of them walks. */
const WALK = 290
/** More than these can't be told apart any more. */
const MOST = 90
const HOP = 9
/** From so far out, and in rows of so many, one before the other. */
const FAR = 1060
const NEAR = 938

const pot = cutGlass((cut) => {
  cut(ellipse(0, -46, 58, 12, 24), {
    colors: ["#ffd88a", "#ffe6ae"],
    light: 1.3,
    lead: 5,
  })
  cut([-58, -44, 58, -44, 52, -8, 30, 6, -30, 6, -52, -8], {
    colors: ["#8a86b4", "#9a96c2", "#7c78a8"],
    light: 0.95,
    cut: strips(0, 40),
    isSoft: true,
    lead: 6,
  })
  for (const side of [-1, 1]) {
    cut(ellipse(side * 64, -30, 12, 9, 12), { colors: ["#8a86b4"], lead: 5 })
  }
  cut(box(-62, -52, 124, 9), { colors: ["#b4b0d8"], light: 1.1, lead: 4 })
})

const walkerOf = (who: Ancestor, i: number, hasSoup: boolean) => {
  const hero = drawHero(who.hero)
  const body = new Container({ children: [hero] })
  if (hasSoup) {
    // The soup goes last, as it did when they left.
    const soup = createPart(pot).view
    soup.position.set(0, -136)
    soup.scale.set(0.9)
    body.addChild(soup)
  }
  return { view: new Container({ children: [body] }), body, seed: i * 2.4 }
}

const SIDES = [-1, 1] as const

export const createRoad = (
  lost: readonly Ancestor[],
  home: readonly Ancestor[],
  winner: Ancestor,
) => {
  const coming = lost
    .slice(-MOST)
    .map((who, i, { length }) => walkerOf(who, i, i === length - 1))
  const view = new Container()
  // Who is nearer to the gate is behind the others.
  for (const one of coming) view.addChild(one.view)
  /** Those who are there already: the one who lit it, and who came home before. */
  const waiting = [winner, ...home.toReversed().slice(0, 5)].map((who, i) => {
    const { view: one, body } = walkerOf(who, i, false)
    const side = i % 2 ? -1 : 1
    const far = 150 + Math.floor(i / 2) * 84
    one.position.set(GATE.x + side * far, GATE.y + 26 + i * 5)
    one.scale.set(-side * 0.72, 0.72)
    return { view: one, body }
  })
  view.addChildAt(
    new Container({ children: waiting.map((one) => one.view) }),
    0,
  )

  return {
    view,
    /** How many of them have gone in by now, `at` steps after the first set out. */
    draw(at: number, lasts: number, time: number, light: number) {
      const apart = coming.length > 1 ? (lasts - WALK) / (coming.length - 1) : 0
      coming.forEach(({ view: one, body, seed }, i) => {
        const part = clamp01((at - i * apart) / WALK)
        const side = SIDES[i % 2]
        one.visible = part > 0 && part < 1
        if (!one.visible) return
        // First along the hill, then up to the gate
        const along = clamp01(part / 0.74)
        const up = smooth((part - 0.74) / 0.26)
        const lane = ((i >> 1) % 3) * 13 - 13
        // Two by two, and hand in hand as far as that goes with a millstone
        const x = GATE.x + side * mix(mix(FAR, 52, along), 15, up)
        one.position.set(x, mix(NEAR + lane, GATE.y - 4, up))
        one.scale.set(-side * mix(1, 0.52, up), mix(1, 0.52, up))
        const step = time / 6.5 + seed
        body.y = -Math.abs(Math.sin(step)) * HOP
        body.rotation = Math.sin(step) * 0.05
        // They have their colors back as they come into the light.
        one.tint = nightTint(mix(0.24, 1, smooth(along * 1.5 - 0.2)))
        one.alpha = Math.min(1, (1 - part) * 14)
      })
      waiting.forEach(({ view: one, body }, i) => {
        one.tint = nightTint(light)
        const isGreeting = at > 20 && at < lasts
        const hop = Math.sin(time / 11 + i * 1.3)
        body.y = isGreeting ? -Math.max(0, hop) * 20 : 0
        body.rotation = isGreeting ? hop * 0.06 : 0
        // And then they go in too.
        one.alpha = at > lasts ? 1 - smooth((at - lasts) / 26) : 1
      })
    },
  }
}
