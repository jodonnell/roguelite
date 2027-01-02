import { mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { build } from "vite"

/** Puts the page for listening to the areas into one file, with the code that makes its sounds. */
export const writeLivePage = async (root, file) => {
  const outDir = await mkdtemp(join(tmpdir(), "live-"))
  const from = `${root}scripts/sounds/live`
  const { output } = await build({
    root: from,
    configFile: false,
    logLevel: "error",
    resolve: { alias: { "@": root.replace(/\/$/, "") } },
    build: {
      outDir,
      modulePreload: false,
      // The rules of the game come along with it otherwise, and none are needed here.
      rollupOptions: { treeshake: { moduleSideEffects: false } },
    },
  })
  const code = output.find(({ isEntry }) => isEntry).code
  const page = await readFile(`${from}/index.html`, "utf8")
  const script = `<script type="module">${code.replaceAll("</script", "<\\/script")}</script>`
  const tag = /<script type="module" src="[^"]*"><\/script>/
  await writeFile(
    file,
    page.replace(tag, () => script),
  )
}
