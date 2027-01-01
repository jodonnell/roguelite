import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/*
 * Whoever goes up to the belfry is a ringer, and related to nobody. This reads the texts
 * out of the code itself, so that those are among them that only a browser could show.
 */

const FELLOWS =
  "(aunt|uncle|cousin|nephew|niece|sister|brother|mother|father|parent|son|daughter|child)s?"
const REFUSED = new RegExp(
  [
    "heir(s|ess|esses|loom|looms)?",
    "famil(y|ies)",
    "ancest(or|ors|ry|ral)",
    "forebears?",
    "inherit(s|ed|ance|ances)?",
    "legac(y|ies)",
    "descend(ant|ants|ent)",
    "generations?",
    "lineage",
    "bloodline",
    "relatives?",
    `great-(grand)?${FELLOWS}`,
    `your (great-)*(grand)?${FELLOWS}`,
  ]
    .map((word) => `\\b${word}\\b`)
    .join("|"),
  "i",
)

/** A comment, or a text in quotes of any kind. What comes first counts. */
const PIECES = /\/\*[\s\S]*?\*\/|\/\/.*|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g

/** All that is written in some code, without what is put into it only later, as a name is for #ringer. */
const textsIn = (code: string): string[] =>
  (code.match(PIECES) ?? [])
    .filter((piece) => !piece.startsWith("/"))
    .map((piece) =>
      // Words that are put in have quotes of their own.
      piece
        .slice(1, -1)
        .replaceAll("#ringer", "#")
        .replace(/\$\{[^{}]*\}/g, (put) =>
          (put.match(/"[^"]*"/g) ?? ["…"]).join(" "),
        ),
    )
    // One small word alone is a name within the code, such as that of a page.
    .filter((text) => /[a-z]/.test(text) && /\s|^[A-Z]/.test(text))

const src = join(import.meta.dirname, "../../src")
const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
  (file) => file.endsWith(".ts"),
)
const told = files.flatMap((file) =>
  textsIn(readFileSync(join(src, file), "utf8")).map((text) => ({
    file,
    text,
  })),
)

describe("the words of the game", () => {
  it("are found, wherever they are", () => {
    const all = told.map(({ text }) => text)
    for (const text of [
      "Choose your hero",
      "It had a pane for each of the ringers.",
      "Chairwoman Comes Along",
      "was taught by #",
    ]) {
      expect(all).toContain(text)
    }
  })

  it.each([
    "An heir! At last!",
    "one more heir",
    "The Family Coat",
    "Your cousin steals your gold.",
    "So I am your great-great-grandfather.",
    "Great-Uncle Osbert was better.",
  ])("would be refused if they were: %s", (text) => {
    expect(text).toMatch(REFUSED)
  })

  it("speak of no heirs and of no family", () => {
    expect(told.filter(({ text }) => REFUSED.test(text))).toEqual([])
  })

  it("don't do so on the page around the game either", () => {
    const page = readFileSync(join(src, "../index.html"), "utf8")
    expect(page).not.toMatch(REFUSED)
  })
})
