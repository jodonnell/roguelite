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
  next: (count: number) => now?.next(count),
})
