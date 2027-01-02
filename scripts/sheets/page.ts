import { createStage } from "@/src/draw/stage"
import { layDame } from "./dame"
import { layFoes, layFolk, layHeroes } from "./figures"
import { layGlass } from "./glass"
import { layHunter } from "./hunter"
import { layMotion } from "./motion"
import { layPages } from "./pages"
import { createPaper, laySheets, type Sent } from "./paper"
import { layScenes } from "./scenes"
import { layStrips } from "./strips"
import { layRooms, papersFor } from "./rooms"

/*
 * Draws the sheets, one after the other. `scripts/sheets.mjs` opens this page, and
 * writes down what comes out of it.
 */
const stage = await createStage()
// Every frame is drawn when it is asked for.
stage.app.ticker.stop()

const layers = {
  heroes: layHeroes,
  foes: layFoes,
  motion: layMotion,
  strips: layStrips,
  hunter: layHunter,
  dame: layDame,
  folk: layFolk,
  things: layGlass,
  pages: layPages,
  scenes: layScenes,
}

/** Draws its part of a kind of sheet: `number` of the `count` pages that share it. */
const drawTiles = async (
  what: string,
  names: readonly string[],
  number: number,
  count: number,
): Promise<readonly Sent[]> => {
  // "part3" has all rooms drawn as they are in that part of the castle.
  const [part] = names.flatMap((name) => /^part(\d)$/.exec(name)?.[1] ?? [])
  const words = names.filter((name) => !/^part\d$/.test(name))
  const wanted = {
    isWanted: (name: string) =>
      words.length === 0 || words.some((word) => name.includes(word)),
    isMine: (order: number) => order % count === number,
  }
  if (what in layers) {
    const paper = createPaper(what)
    await layers[what as keyof typeof layers](stage, paper, wanted)
    return paper.sent
  }
  const papers = papersFor(what === "rooms")
  await layRooms(stage, papers, wanted, part ? Number(part) : undefined)
  return [...(papers.rooms?.sent ?? []), ...papers.play.sent]
}
Object.assign(globalThis, { drawTiles, laySheets })
