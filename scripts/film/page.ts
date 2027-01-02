import { lacksGlass } from "@/src/draw/glass/part"
import { film } from "./camera"
import { hear } from "./heard"
import { scenes } from "./scenes"

/* `scripts/film.mjs` opens this page, and films the scenes by their names. */

let now: Awaited<ReturnType<typeof film>> | null = null
Object.assign(globalThis, {
  names: Object.keys(scenes),
  begin: async (name: string, isCalm: boolean) => {
    now = await film(scenes[name](), isCalm)
    return now.steps
  },
  hear: (name: string) => hear(scenes[name]()),
  next: async (count: number) => {
    const picture = now?.next(count)
    if (!now || !lacksGlass()) return picture
    // The game would have painted it in the frames that are left out here.
    await now.settle()
    return now.next(0)
  },
})
