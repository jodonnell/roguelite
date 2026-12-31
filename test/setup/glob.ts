import { globSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))

type Options = Readonly<{ query?: string; import?: string; eager?: boolean }>

/**
 * Reads files as text, by their paths from the root: `import.meta.glob` of Vite, which
 * Node lacks. It does no more of it than is asked for by now, and says so.
 */
export const readTexts = (
  paths: string | readonly string[],
  { query, import: part, eager }: Options = {},
): Record<string, string> => {
  const all = [paths].flat()
  const isText = query === "?raw" && part === "default" && eager
  if (!isText || !all.every((path) => path.startsWith("/"))) {
    throw new Error("In tests, import.meta.glob only reads texts from the root")
  }
  const files = all.flatMap((path) => globSync(path.slice(1), { cwd: ROOT }))
  return Object.fromEntries(
    [...new Set(files)]
      .sort()
      .map((file) => [`/${file}`, readFileSync(ROOT + file, "utf8")]),
  )
}
