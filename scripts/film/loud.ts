import type { Container } from "pixi.js"
import { chooseClearWay } from "@/src/draw/clear"
import { film } from "./camera"
import { fightScenes } from "./fights"
import { fullFights } from "./full"
import {
  CHANGED,
  farApart,
  HEIGHT,
  labOf,
  type Pixels,
  takePicture,
  WIDTH,
} from "./tv"

/*
 * Measures how loud each kind of thing in a fight is: `scripts/loud.mjs` opens this page.
 * The picture, as small as a TV is from the sofa, is taken once with all and once without
 * each of them, so that one knows which part of it is whose.
 */

/** What is measured, by the names that `view.ts` and `hero.ts` give to what they draw. */
const KINDS = {
  hurts: /^shots$/,
  /** Foes that are about to strike, and those that aren't. */
  warns: /^foes over$/,
  foes: /^foes$/,
  hero: /^figure$/,
  blows: /^sparks$/,
  knack: /^own knack$/,
  spell: /^own spell$/,
  finds: /^own finds$/,
  quirks: /^own quirks$/,
  light: /^own light$/,
} as const
type Kind = keyof typeof KINDS
const kinds = Object.keys(KINDS) as Kind[]
/** What the hero brings along, which has to stay under who is fought. */
const OWN: readonly Kind[] = ["knack", "spell", "finds", "quirks", "light"]

const scenes = { ...fullFights, ...fightScenes }
let now: Awaited<ReturnType<typeof film>> | null = null

/** How much a pixel catches the eye: bright ones do, and those of a strong color. */
const catches = (data: Pixels, i: number) => {
  const [light, a, b] = labOf(data, i)
  return light + Math.hypot(a, b) * 0.6
}

const look = (keeps: boolean) => {
  if (now?.game.screen.name !== "run") return null
  const { app } = now
  const { run } = now.game.screen
  const partsOf = (some: readonly Kind[]): Container[] =>
    some.flatMap((kind) => app.stage.getChildrenByLabel(KINDS[kind], true))
  now.draw()
  const all = takePicture(app)
  const picture = keeps ? app.canvas.toDataURL("image/jpeg", 0.9) : null
  const strikes = Float32Array.from({ length: WIDTH * HEIGHT }, (_, i) =>
    catches(all, i),
  )
  // Where foes would be seen, if nothing of the hero's were in the way.
  const calm = takePicture(app, partsOf([...OWN, "blows"]))
  const calmer = takePicture(app, partsOf([...OWN, "blows", "foes", "warns"]))
  const foes: number[] = []
  for (let i = 0; i < WIDTH * HEIGHT; i += 1)
    if (farApart(calm, calmer, i) > CHANGED) foes.push(i)
  return {
    picture,
    foes: run.rooms[run.at].foes.length,
    kinds: kinds.map((kind) => {
      const without = takePicture(app, partsOf([kind]))
      let many = 0
      let loud = 0
      for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
        if (farApart(all, without, i) <= CHANGED) continue
        many += 1
        loud += strikes[i]
      }
      const hides =
        kind === "foes" || kind === "warns"
          ? 0
          : foes.filter((i) => farApart(all, without, i) > CHANGED * 2).length
      return { kind, many, loud, hides, of: foes.length }
    }),
  }
}

Object.assign(globalThis, {
  names: Object.keys(scenes),
  begin: async (name: string) => {
    chooseClearWay("usual")
    now = await film({ ...scenes[name](), paints: 3000 }, false)
    now.holdStill()
  },
  look: async (steps: number, keeps: boolean) => {
    now?.goOn(steps)
    await now?.settle()
    return look(keeps)
  },
})
