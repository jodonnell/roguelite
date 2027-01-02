import { existsSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath } from "node:url"

/*
 * Lets Node load the game by itself, as it can read TypeScript. Vite would wrap each
 * use of an import, and all that plays the game for long took a quarter longer. Three
 * things are left to say: where a path leads to, that a picture or a worker is only its
 * path, as Node can't make use of them, and what `import.meta.glob` does.
 */

/**
 * With `CHANCE=1`, or any other number, all random numbers are others than usual. What then
 * fails hangs on chance: on what some other monster happened to draw before.
 */
const { CHANCE } = process.env
const RANDOM = new URL("../../src/sim/random.ts", import.meta.url).href
const otherSeeds = (code: string) => {
  const other = `(seed + ${Number(CHANCE) * 7919}) >>> 0`
  const source = code.replace("=> seed >>> 0", `=> ${other}`)
  if (!source.includes(other)) throw new Error("No seed is there to change")
  return source
}

const ROOT = new URL("../../", import.meta.url).href
const OWN = /^(@\/|\.\.?\/)/
const USES_GLOB = /\bimport\.meta\.glob[<(]/
const GLOB = new URL("glob.ts", import.meta.url).href
const ASSET = /\.(png|jpg|webp|svg|woff2?)$|\?worker/

registerHooks({
  resolve(path, context, next) {
    const from = context.parentURL
    if (!OWN.test(path) || !from || from.includes("/node_modules/")) {
      return next(path, context)
    }
    const url = path.startsWith("@/")
      ? ROOT + path.slice(2)
      : new URL(path, from).href
    if (ASSET.test(url)) return { url, format: "module", shortCircuit: true }
    const whole = [`${url}.ts`, `${url}/index.ts`].find((at) =>
      existsSync(fileURLToPath(at)),
    )
    return next(whole ?? url, context)
  },
  load(url, context, next) {
    if (CHANCE && url === RANDOM) {
      const loaded = next(url, context)
      return { ...loaded, source: otherSeeds(String(loaded.source)) }
    }
    if (!ASSET.test(url)) {
      const loaded = next(url, context)
      const code = String(loaded.source ?? "")
      const isOwn = url.startsWith(ROOT) && !url.includes("/node_modules/")
      if (!isOwn || !USES_GLOB.test(code)) return loaded
      // In front of the first line, so that errors still tell the right one.
      const source = `import { readTexts } from "${GLOB}"; import.meta.glob = readTexts; ${code}`
      return { ...loaded, source }
    }
    const source = `export default ${JSON.stringify(fileURLToPath(url))}`
    return { format: "module", shortCircuit: true, source }
  },
})
