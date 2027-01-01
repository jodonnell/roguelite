import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"

/**
 * Where bots keep the ways through rooms that they have found, as `BOT_WAYS`. They are
 * kept while all that they come from is the same.
 */
export const waysFolder = (root) => {
  const WAYS_FROM = [
    ...["body", "grid", "hero", "slopes", "stepFurniture"].map(
      (name) => `src/sim/${name}.ts`,
    ),
    ...["src/sim/rooms", "src/sim/furniture", "src/sim/heroes"].flatMap((dir) =>
      readdirSync(`${root}${dir}`)
        .filter((name) => name.endsWith(".ts"))
        .map((name) => `${dir}/${name}`),
    ),
    "test/bot/ways.ts",
    "test/bot/ledges.ts",
    "test/sim/rooms/tries.ts",
    "test/sim/movers.ts",
  ]
  const mark = createHash("sha1")
  for (const file of WAYS_FROM) mark.update(readFileSync(`${root}${file}`))
  return `${root}node_modules/.cache/bot-ways/${mark.digest("hex")}`
}
