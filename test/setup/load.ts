import { existsSync } from "node:fs"
import { registerHooks } from "node:module"
import { fileURLToPath } from "node:url"

/*
 * Lets Node load the game by itself, as it can read TypeScript. Vite would wrap each
 * use of an import, and all that plays the game for long took a quarter longer. Two
 * things are left to say: where a path leads to, and that a picture or a worker is only
 * its path, as Node can't make use of them.
 */

const ROOT = new URL("../../", import.meta.url).href
const OWN = /^(@\/|\.\.?\/)/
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
    if (!ASSET.test(url)) return next(url, context)
    const source = `export default ${JSON.stringify(fileURLToPath(url))}`
    return { format: "module", shortCircuit: true, source }
  },
})
