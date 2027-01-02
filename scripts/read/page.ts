import type { Paper } from "../sheets/paper"
import { type Read, readAll } from "./measure"

/* `scripts/read.mjs` opens this page. Each of the two ways sets up a stage of its own. */

type Shown = Readonly<{ name: string; picture: string; reads: readonly Read[] }>

/** Looks at pages, or at each moment of a film in which there is something new to read. */
const readPages = async (names: readonly string[], i: number, of: number) => {
  const { createStage } = await import("@/src/draw/stage")
  const { layPages } = await import("../sheets/pages")
  const stage = await createStage()
  stage.app.ticker.stop()
  const shown: Shown[] = []
  const paper: Paper = {
    sent: [],
    add(_, name) {
      const reads = readAll(stage.app, stage.root)
      stage.app.render()
      const picture = stage.app.canvas.toDataURL("image/jpeg", 0.93)
      shown.push({ name, picture, reads })
    },
  }
  await layPages(stage, paper, {
    isWanted: (name) =>
      names.length === 0 || names.some((word) => name.includes(word)),
    isMine: (order) => order % of === i,
  })
  return shown
}

/** It is looked at so often. */
const EVERY = 30

const readFilm = async (name: string) => {
  const { film } = await import("../film/camera")
  const { scenes } = await import("../film/scenes")
  const now = await film(scenes[name](), false)
  const shown: Shown[] = []
  const known = new Set<string>()
  for (let at = 0; at < now.steps; at += EVERY) {
    const picture = now.next(EVERY)
    const reads = readAll(now.app, now.app.stage)
    const fresh = reads.filter(
      ({ text }) => !known.has(text.replace(/\d+/g, "")),
    )
    for (const { text } of fresh) known.add(text.replace(/\d+/g, ""))
    if (fresh.length > 0) shown.push({ name: `${name}-${at}`, picture, reads })
  }
  return shown
}

Object.assign(globalThis, {
  readPages,
  readFilm,
  filmNames: async () => Object.keys((await import("../film/scenes")).scenes),
})
