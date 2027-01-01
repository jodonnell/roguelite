/*
 * Renames heir, family, legacy, kin and the like in all of the code, whatever it is like by
 * now. Run it without anything uncommitted:
 *
 *   node scripts/rename/rename.mjs prepare   first: `same`, `films` and `prints` then take
 *                                            old and new words for the same. Now keep what
 *                                            `prints` and `films` say, to prove it later
 *   node scripts/rename/rename.mjs           renames everything, in about a minute
 *
 * `words.mjs` says what becomes what, and what stays. It asks TypeScript for every name. A
 * name with "family" in it is told by its type: a list is of ringers, and all else is of the
 * guild. Texts and comments go word by word, files move with `git mv`, and prettier goes over
 * all that changed. It commits nothing.
 *
 * At the end it tells what a person has to look at, and nothing else: names that no longer
 * lead to what they led to, texts that are seen in the game, and old words that are left. It
 * needs an older TypeScript, as the new one can't be asked, and puts that into node_modules/.cache.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, relative, resolve } from "node:path"
import { HOOKS } from "./hooks.mjs"
import {
  FAMILY,
  LEFT,
  MOVES,
  NOTARY,
  OLD,
  OTHER_COMMENTS,
  OTHER_TEXTS,
  REFUSING,
  STEPS,
} from "./words.mjs"

const root = process.cwd()
const run = (command, ...args) =>
  execFileSync(command, args, {
    maxBuffer: 2 ** 28,
    stdio: ["ignore", "pipe", "pipe"],
  }).toString()
const git = (...args) => run("git", ...args)
const linesOf = (text) => text.split("\n").filter(Boolean)
const tidy = (files) =>
  files.length > 0 && run("npx", "prettier", "--write", ...files)

/** This folder is the only thing that may be new. */
const others = linesOf(git("status", "--porcelain", "-uall")).filter(
  (line) => !line.includes("scripts/rename/"),
)
const isPrepared = (file) =>
  readFileSync(file, "utf8").includes(
    file === "knip.json" ? "scripts/rename/" : "rename/canon",
  )
/** Has the three that prove it take old and new words for the same. */
const prepare = () => {
  const missed = []
  for (const [file, changes] of Object.entries(HOOKS)) {
    if (isPrepared(file)) continue
    let text = readFileSync(file, "utf8")
    for (const [from, to] of changes) {
      if (!text.includes(from)) missed.push(`${file}: ${from}`)
      text = text.replaceAll(from, () => to)
    }
    writeFileSync(file, text)
  }
  tidy(Object.keys(HOOKS))
  return missed
}
if (others.some((line) => !Object.keys(HOOKS).includes(line.slice(3)))) {
  console.log(`Commit or stash this first:\n${others.join("\n")}`)
  process.exit(1)
}
const missed = prepare()
if (process.argv[2] === "prepare") {
  console.log(
    missed.length > 0
      ? `Not found, so do it by hand, as \`hooks.mjs\` has it:\n  ${missed.join("\n  ")}`
      : "Ready. Now: npm run prints keep; npm run films keep",
  )
  process.exit(missed.length > 0 ? 1 : 0)
}

const CACHE = resolve("node_modules/.cache/rename")
if (!existsSync(`${CACHE}/node_modules/typescript`)) {
  mkdirSync(CACHE, { recursive: true })
  writeFileSync(`${CACHE}/package.json`, "{}")
  run(
    "npm",
    "install",
    "--prefix",
    CACHE,
    "--ignore-scripts",
    "typescript@5.9.3",
  )
}
const ts = createRequire(`${CACHE}/`)("typescript")

const change = (text, rules) =>
  rules.reduce((now, [from, to]) => now.replace(from, to), text)
/** What a person has to look at. */
const toSee = { names: [], texts: new Set() }

/** What a name with "family" in it becomes. `type` is asked for only if it matters. */
const familyOf = (name, file, type) => {
  if (FAMILY.stays.test(file) || FAMILY.staysNamed.test(name)) return name
  if (name === "Family") {
    const [, to] = FAMILY.types.find(([files]) => files.test(file)) ?? []
    if (to) return to
  }
  if (Object.hasOwn(FAMILY.always, name)) return FAMILY.always[name]
  const isList = () => {
    if (FAMILY.guilds.test(file)) return false
    if (FAMILY.lists.test(file)) return true
    const text = type()
      .replace(/ \| undefined$/, "")
      .replace(/^.*\) => /, "")
    return FAMILY.isList.test(text)
  }
  if (FAMILY.asked.test(name) && isList())
    return name
      .replace("family", "ringers")
      .replace("FAMILY", "RINGERS")
      .replace("Family", "Ringers")
  return change(name, STEPS.guild.prose)
}

/** The code as the last group left it, as it takes long to read. */
let lastProgram = null

const rename = (step) => {
  const { names, prose = [], own = {}, skip = /^$/, isFamily } = STEPS[step]
  const files = git(
    "ls-files",
    "src",
    "test",
    "e2e",
    "scripts",
    "electron",
    "*.ts",
  )
    .trim()
    .split("\n")
    .filter(
      (f) => /\.(ts|mjs|cjs)$/.test(f) && !/^(docs|scripts\/rename)\//.test(f),
    )
  const moved = new Map(
    files.map((f) => {
      if (skip.test(f)) return [f, f]
      if (!isFamily && !/\//.test(f)) return [f, f]
      const named = f
        .split("/")
        .map((part) => part.replace(/^[^.]+/, (one) => change(one, names)))
        .join("/")
      return [f, isFamily ? (MOVES[f] ?? change(named, prose)) : named]
    }),
  )

  const config = ts.parseJsonConfigFileContent(
    ts.readConfigFile("tsconfig.json", ts.sys.readFile).config,
    ts.sys,
    root,
  )
  const programOf = (list) =>
    ts.createProgram(
      list.map((f) => resolve(f)),
      {
        ...config.options,
        types: ["node", "vite/client"],
        allowJs: true,
        checkJs: false,
      },
    )
  const sourceOf = (program, f) => program.getSourceFile(resolve(f))
  /** The same walk before and after, so that the names can be counted. */
  const namesIn = (source) => {
    const all = []
    const visit = (node) => {
      if (ts.isIdentifier(node)) all.push(node)
      ts.forEachChild(node, visit)
    }
    visit(source)
    return all
  }
  const textsIn = (source) => {
    const all = []
    const visit = (node) => {
      if (
        ts.isStringLiteralLike(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node) ||
        ts.isRegularExpressionLiteral(node)
      )
        all.push(node)
      ts.forEachChild(node, visit)
    }
    visit(source)
    return all
  }
  const isShort = (self) => {
    const { parent } = self
    return (
      (ts.isShorthandPropertyAssignment(parent) && parent.name === self) ||
      (ts.isBindingElement(parent) &&
        ts.isObjectBindingPattern(parent.parent) &&
        !parent.propertyName &&
        !parent.dotDotDotToken &&
        parent.name === self)
    )
  }
  const isProperty = (node) => {
    const { parent } = node
    return (
      (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
      (ts.isBindingElement(parent) && parent.propertyName === node) ||
      ((ts.isPropertyAssignment(parent) ||
        ts.isPropertySignature(parent) ||
        ts.isMethodDeclaration(parent)) &&
        parent.name === node)
    )
  }

  const program = lastProgram ?? programOf(files)
  const checker = program.getTypeChecker()
  const typeOf = (node) =>
    checker.typeToString(
      checker.getTypeAtLocation(node),
      undefined,
      ts.TypeFormatFlags.NoTruncation,
    )

  /** Where a path in the code leads now, in the way it was written. */
  const pathFrom = (file, text) => {
    const from = text.startsWith("@/") ? root : dirname(resolve(file))
    const base = text.startsWith("@/")
      ? resolve(root, text.slice(2))
      : resolve(from, text)
    for (const end of ["", ".ts", "/index.ts"]) {
      const old = relative(root, base + end)
      if (!moved.has(old)) continue
      if (moved.get(old) === old && moved.get(file) === file) return text
      const to = end ? moved.get(old).slice(0, -end.length) : moved.get(old)
      if (text.startsWith("@/")) return `@/${to}`
      const path = relative(dirname(moved.get(file)), to)
      return path.startsWith(".") ? path : `./${path || "index"}`
    }
    return text
  }
  const proseOf = (text) => change(change(text, prose), names)
  const textOf = (file, node) => {
    const raw = node.getText()
    const inner = raw.slice(1, -1)
    if (/^(\.{1,2}|@)\//.test(inner))
      return raw[0] + pathFrom(file, inner) + raw.at(-1)
    if (moved.has(inner)) return raw[0] + moved.get(inner) + raw.at(-1)
    if (file === REFUSING)
      return raw.replace("#heir", step === "ringer" ? "#ringer" : "#heir")
    if (NOTARY.files.test(file) && step === "ringer") return raw
    if (OTHER_TEXTS.test(raw)) return raw
    if (isFamily && inner === "family") {
      if (FAMILY.jobs.test(file)) return '"pacing"'
      return FAMILY.stays.test(file) ? raw : '"ringers"'
    }
    if (isFamily && inner.includes('"family"'))
      return raw.replace('"family"', '"ringers"')
    return proseOf(raw)
  }
  const nameOf = (file, node) => {
    const { text } = node
    if (Object.hasOwn(own, text))
      return file.startsWith("scripts/") && text === "relative"
        ? text
        : own[text]
    if (isFamily && /famil/i.test(text))
      return familyOf(text, file, () => typeOf(node))
    const next = change(text, names)
    if (next !== text && step === "ringer" && NOTARY.files.test(file)) {
      if (text === "Heir" || NOTARY.type.test(typeOf(node))) return text
    }
    return next
  }

  const edited = new Map()
  for (const file of files) {
    const source = sourceOf(program, file)
    const code = source.text
    const edits = []
    if (skip.test(file)) {
      edited.set(file, code)
      continue
    }
    for (const node of namesIn(source)) {
      const property = nameOf(file, node)
      const taken = isProperty(node)
        ? undefined
        : FAMILY.taken[file]?.[node.text]
      const isOther =
        isFamily &&
        FAMILY.before.test(file) &&
        node.text === "family" &&
        !isProperty(node)
      const next = (isFamily && taken) || (isOther ? "before" : property)
      if (next === node.text) continue
      const isAlone = isShort(node) && next !== property
      edits.push([
        node.getStart(),
        node.end,
        isAlone ? `${property}: ${next}` : next,
      ])
    }
    const literal = textsIn(source).map((node) => {
      const next = textOf(file, node)
      const had = node.getText()
      // Whatever is put in for "#heir" is the same, and one word alone is a name.
      const isSeen = / .* |[.!?]/.test(had) && !/^.(\.{1,2}|@)\//.test(had)
      if (
        file.startsWith("src/") &&
        isSeen &&
        next.replaceAll("#heir", "#ringer") !==
          had.replaceAll("#heir", "#ringer")
      )
        toSee.texts.add(`${moved.get(file)}: ${had} is ${next}`)
      return [node.getStart(), node.end, next]
    })
    const inLiteral = (at) =>
      literal.some(([from, to]) => at >= from && at < to)
    for (const { 0: comment, index } of code.matchAll(
      /\/\*[\s\S]*?\*\/|\/\/.*/g,
    )) {
      if (inLiteral(index)) continue
      const isArt = OTHER_COMMENTS.test(comment)
      const isOfNotary = step === "ringer" && NOTARY.files.test(file)
      if (!isArt && !isOfNotary)
        edits.push([index, index + comment.length, proseOf(comment)])
    }
    edits.push(...literal)
    let text = code
    for (const [from, to, next] of edits.toSorted((a, b) => b[0] - a[0]))
      text = text.slice(0, from) + next + text.slice(to)
    edited.set(file, text)
  }

  const taken = files.filter(
    (file) => moved.get(file) !== file && existsSync(moved.get(file)),
  )
  if (taken.length > 0)
    throw new Error(
      `There already, so give them a name in MOVES: ${taken.map((file) => `${file} -> ${moved.get(file)}`).join(", ")}`,
    )
  const isOther = ([file, text]) => text !== sourceOf(program, file).text
  const changed = [...edited].filter(isOther)
  let moves = 0
  for (const [file, to] of moved) {
    if (to === file) continue
    moves += 1
    mkdirSync(dirname(to), { recursive: true })
    git("mv", file, to)
  }
  for (const [file, text] of changed) writeFileSync(moved.get(file), text)
  console.log(`${step}: ${changed.length} files changed, ${moves} moved.`)

  // Each name has to lead to the declaration that it led to before.
  const after = programOf([...moved.values()])
  lastProgram = after
  const checkerAfter = after.getTypeChecker()
  const ways = (program, checker, file) => {
    const all = namesIn(sourceOf(program, file))
    return all.map((node) => {
      const symbol = ts.isShorthandPropertyAssignment(node.parent)
        ? checker.getShorthandAssignmentValueSymbol(node.parent)
        : checker.getSymbolAtLocation(node)
      return {
        node,
        at: (symbol?.declarations ?? []).filter(
          (d) =>
            d.getSourceFile().fileName.startsWith(root) &&
            !d.getSourceFile().fileName.includes("node_modules"),
        ),
      }
    })
  }
  const numbers = new Map()
  const numberOf = (declaration) => {
    const source = declaration.getSourceFile()
    if (!numbers.has(source)) {
      const places = new Map()
      let count = 0
      const visit = (node) => {
        // `a` and `a: b` are one place, whichever way it is written.
        places.set(node, count)
        if (!ts.isIdentifier(node)) count += 1
        ts.forEachChild(node, visit)
      }
      visit(source)
      numbers.set(source, places)
    }
    return numbers.get(source).get(declaration)
  }
  for (const file of files) {
    const old = ways(program, checker, file)
    let now = ways(after, checkerAfter, moved.get(file))
    // `{ family: before }` has one name more than `{ family }`.
    if (now.length !== old.length)
      now = now.filter(
        ({ node }) =>
          !(
            ts.isBindingElement(node.parent) &&
            node.parent.propertyName === node &&
            node.parent.name.getText() === "before"
          ) &&
          !(
            ts.isPropertyAssignment(node.parent) &&
            node.parent.name === node &&
            node.parent.initializer.getText() === "before"
          ),
      )
    if (now.length !== old.length) {
      toSee.names.push(
        `${moved.get(file)}: ${old.length} names, and now ${now.length}`,
      )
      continue
    }
    old.forEach(({ node, at }, i) => {
      const tell = (all, to) =>
        all
          .map(
            (d) =>
              `${to(relative(root, d.getSourceFile().fileName))}#${numberOf(d)}`,
          )
          .toSorted()
          .join()
      const [a, b] = [
        tell(at, (f) => moved.get(f) ?? f),
        tell(now[i].at, (f) => f),
      ]
      if (a === b) return
      const { line } = ts.getLineAndCharacterOfPosition(
        now[i].node.getSourceFile(),
        now[i].node.getStart(),
      )
      toSee.names.push(
        `${moved.get(file)}:${line + 1} ${node.text} -> ${now[i].node.text}: ${a} is ${b}`,
      )
    })
  }
}

for (const step of Object.keys(STEPS)) rename(step)

const changedNow = linesOf(
  git("diff", "HEAD", "--name-only", "--diff-filter=d"),
)
tidy(changedNow.filter((file) => /\.(ts|mjs|cjs|json)$/.test(file)))

const left = linesOf(
  git(
    "ls-files",
    "src",
    "test",
    "e2e",
    "scripts",
    "electron",
    "*.ts",
    "*.html",
    "*.css",
    "*.json",
    "*.md",
    ".claude",
  ),
)
  .filter(
    (file) =>
      !/^(docs|scripts\/rename)\/|package-lock/.test(file) &&
      /\.(ts|mjs|cjs|js|sh|html|css|json|md)$/.test(file),
  )
  .flatMap((file) =>
    (OLD.test(file) ? [`${file}: its name`] : []).concat(
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) =>
          OLD.test(line) ? [`${file}:${i + 1}: ${line.trim()}`] : [],
        ),
    ),
  )
const mayStay = (line) => {
  const [, file, text] = line.match(/^([^:]+)(.*)$/)
  return LEFT.some(
    ([files, lines]) => files.test(file) && lines.test(text + file),
  )
}
const unknown = left.filter((line) => !mayStay(line))
const list = (title, lines) =>
  console.log(
    `\n${title}: ${lines.length || "none"}${lines.map((line) => `\n  ${line.slice(0, 200)}`).join("")}`,
  )
list("Names that lead to something else than before", toSee.names)
list("Texts of the game that changed", [...toSee.texts])
list("Old words that are left", unknown)
console.log(
  `\n${left.length - unknown.length} more are meant to stay: see LEFT in words.mjs.`,
)
if (missed.length > 0) list("Hooks that weren't found", missed)
console.log(
  "Now: npm run check, npm run prints, npm run films and npm run same.",
)
process.exit(toSee.names.length > 0 ? 1 : 0)
