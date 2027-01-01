/*
 * Renames the words of a family, one group at a time. Only here until that is done.
 *
 *   TS_HOME=<folder with typescript 5> node scripts/rename/rename.mjs <step> [dry]
 *
 * It asks TypeScript for every name in the code. What a name becomes is told by the word and,
 * for "family", by its type: a list is of ringers, and all else is of the guild. Afterwards it
 * sees that each name still means the same thing as before, by where that is declared, and
 * lists each that doesn't. Texts and comments go word by word. Files move with `git mv`.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, relative, resolve } from "node:path"

const ts = createRequire(`${process.env.TS_HOME}/`)("typescript")
const root = process.cwd()
const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 2 ** 28 }).toString()
const [step, dry] = process.argv.slice(2)

/** A word at the start, in the middle or in capitals of a name, and alone in a text. */
const word = (from, to, many = `${from}s`, manyTo = `${to}s`) => {
  const cap = (one) => one[0].toUpperCase() + one.slice(1)
  const snake = (one) => one.replace(/[A-Z]/g, "_$&").toUpperCase()
  return [
    [many, manyTo],
    [from, to],
  ].flatMap(([a, b]) => [
    [new RegExp(`(?<![A-Za-z])${a}(?![a-z])`, "g"), b],
    [new RegExp(`${cap(a)}(?![a-z])`, "g"), cap(b)],
    [new RegExp(`(?<![A-Z])${snake(a)}(?![A-Z])`, "g"), snake(b)],
  ])
}
const LISTS =
  /^(src\/draw\/opening\/family|src\/(draw|sound)\/secrets|src\/sim\/secrets\/)/
const STAYS =
  /^(src\/session\/(pads|buttons)|src\/draw\/(pages\/(caps|bindings)|stage|shots\/index|glass\/windows\/)|test\/session\/pads)/

/** What a name with "family" in it becomes. `type` is asked for only if it matters. */
const familyOf = (name, file, type) => {
  if (STAYS.test(file) || /^fontFamily$|PadFamily|familyTree/.test(name))
    return name
  const isList = () => {
    if (/^test\/sim\/(attractions|castle)/.test(file) || file.endsWith(".mjs"))
      return false
    if (LISTS.test(file)) return true
    const text = type()
    return /\[\]$|^\{ view|^Container|^number|^Ancestor|^Gone|^Family$/.test(
      text.replace(/ \| undefined$/, "").replace(/^.*\) => /, ""),
    )
  }
  if (name === "Family" && /src\/sim\/(remembered|kin|fellows)/.test(file))
    return "Ringers"
  if (name === "Family" && file === "src/sim/ringers.ts") return "PartOfGuild"
  if (name === "hasFamily") return "hasRingers"
  if (name === "FAMILY_STEPS") return "RINGERS_STEPS"
  if (
    /^(family(Of|With)?|FAMILY|createFamily|stepFamily|FAMILY_STEPS)$/.test(
      name,
    ) &&
    isList()
  )
    return name
      .replace("family", "ringers")
      .replace("FAMILY", "RINGERS")
      .replace("Family", "Ringers")
  return change(name, word("family", "guild", "families", "guilds"))
}

const STEPS = {
  offices: {
    names: [
      ...word("greatAunt", "chairwoman"),
      ...word("cousin", "treasurer"),
      ...word("heirloom", "keepsake"),
    ],
    prose: [[/\bgreat-aunt\b/g, "chairwoman"]],
    // There it is another foe of the same kind.
    skip: /^src\/sim\/secrets\/spared/,
  },
  fellows: { names: word("kin", "fellows", "kin", "fellows") },
  ringer: {
    names: word("heir", "ringer"),
    prose: [[/\b([Aa])n(?=\s+(?:\*\s+|\/\/\s+)?[`"]?heir)/g, "$1"]],
  },
  guild: {
    names: word("legacy", "guild", "legacies", "guilds"),
    own: {
      ANCESTOR: "ONE_GONE",
      ancestor: "oneGone",
      Ancestor: "Gone",
      RELATIVES: "RINGERS",
      relative: "ringer",
      relatives: "ringers",
    },
    prose: [
      [/children of the family/g, "ringers of the guild"],
      // The list of what there is to ask for stays in line, and a report keeps its name.
      [/\blegacies {8}/g, "guilds          "],
      [/(?<=wild-)family/g, "FAMILY_REPORT"],
      ...word("family", "guild", "families", "guilds"),
      [/(?<=wild-)(FAMILY|GUILD)_REPORT/g, "family"],
    ],
    isFamily: true,
  },
}
/** Files whose name isn't made by the words alone. */
const MOVES = {
  "src/sim/secrets/family.ts": "src/sim/secrets/ringers.ts",
  "src/draw/opening/family.ts": "src/draw/opening/ringers.ts",
  "src/draw/glass/windows/familyTree.ts":
    "src/draw/glass/windows/familyTree.ts",
  "test/draw/noFamily.test.ts": "test/draw/noFamily.test.ts",
}
/** Where both lists are in reach of each other, those who went before have another name. */
const BEFORE =
  /^(src\/sim\/(ringers|fellows\/family)|src\/draw\/pages\/ringers|test\/sim\/(ringers|fellows\/family)\.test|test\/tester\/after)\.ts$/
/** Names for which the word alone would be taken already. */
const TAKEN = {
  "scripts/film/entrance.ts": { Family: "Entry" },
  "scripts/film/pace.ts": { Family: "Past" },
  "src/draw/secrets.ts": { relatives: "comers" },
  "test/bot/pacing.ts": { playFamily: "playPacing" },
  "test/bot/worker.ts": { playFamily: "playPacing" },
  "test/sim/heaps.test.ts": { family: "guildAfter" },
}
/** There an heir is whom the notary gives something to. */
const NOTARY = /notarantula|testament|sim\/furniture\.test/

const { names, prose = [], own = {}, skip = /^$/, isFamily } = STEPS[step]
const change = (text, rules) =>
  rules.reduce((now, [from, to]) => now.replace(from, to), text)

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
    (f) =>
      /\.(ts|mjs|cjs)$/.test(f) &&
      !/^(docs|scripts\/rename)\//.test(f) &&
      !skip.test(f),
  )
const moved = new Map(
  files.map((f) => {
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

const program = programOf(files)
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
  if (file === "test/draw/noFamily.test.ts")
    return raw.replace("#heir", step === "ringer" ? "#ringer" : "#heir")
  if (NOTARY.test(file) && step === "ringer") return raw
  if (/familyTree|familiar/.test(raw)) return raw
  if (isFamily && inner === "family") {
    if (/^(test\/bot\/worker|scripts\/balance)/.test(file)) return '"pacing"'
    return STAYS.test(file) ? raw : '"ringers"'
  }
  if (isFamily && inner.includes('"family"'))
    return raw.replace('"family"', '"ringers"')
  return proseOf(raw)
}
const nameOf = (file, node) => {
  const { text } = node
  if (Object.hasOwn(own, text))
    return file.startsWith("scripts/") && text === "relative" ? text : own[text]
  if (isFamily && /famil/i.test(text))
    return familyOf(text, file, () => typeOf(node))
  const next = change(text, names)
  if (next !== text && step === "ringer" && NOTARY.test(file)) {
    if (text === "Heir" || /^("hero"|"lord"|Heir|any|\()/.test(typeOf(node)))
      return text
  }
  return next
}

const edited = new Map()
for (const file of files) {
  const source = sourceOf(program, file)
  const code = source.text
  const edits = []
  for (const node of namesIn(source)) {
    const property = nameOf(file, node)
    const taken = isProperty(node) ? undefined : TAKEN[file]?.[node.text]
    const isOther =
      isFamily &&
      BEFORE.test(file) &&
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
  const literal = textsIn(source).map((node) => [
    node.getStart(),
    node.end,
    textOf(file, node),
  ])
  const inLiteral = (at) => literal.some(([from, to]) => at >= from && at < to)
  for (const { 0: comment, index } of code.matchAll(
    /\/\*[\s\S]*?\*\/|\/\/.*/g,
  )) {
    if (inLiteral(index)) continue
    const isArt =
      /pictures of ancestors|one family\.|paths? of (its|the) family|^\/\/ An ancestor/.test(
        comment,
      ) || /file of its family/.test(comment)
    const isOfNotary = step === "ringer" && NOTARY.test(file)
    if (!isArt && !isOfNotary)
      edits.push([index, index + comment.length, proseOf(comment)])
  }
  edits.push(...literal)
  let text = code
  for (const [from, to, next] of edits.toSorted((a, b) => b[0] - a[0]))
    text = text.slice(0, from) + next + text.slice(to)
  edited.set(file, text)
}

let moves = 0
for (const [file, text] of edited) {
  const to = moved.get(file)
  if (to !== file) {
    moves += 1
    if (dry) console.log(`${file} -> ${to}`)
    else {
      if (existsSync(to)) throw new Error(`${to} is there already`)
      mkdirSync(dirname(to), { recursive: true })
      git("mv", file, to)
    }
  }
  if (!dry && text !== sourceOf(program, file).text) writeFileSync(to, text)
}
const changed = [...edited].filter(
  ([file, text]) => text !== sourceOf(program, file).text,
).length
console.log(`${changed} files changed, ${moves} moved.`)
if (dry) process.exit()

// Each name has to lead to the declaration that it led to before.
const after = programOf([...moved.values()])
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
let wrong = 0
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
    console.log(
      `${moved.get(file)}: ${old.length} names, and now ${now.length}`,
    )
    wrong += 1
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
    wrong += 1
    const { line } = ts.getLineAndCharacterOfPosition(
      now[i].node.getSourceFile(),
      now[i].node.getStart(),
    )
    console.log(
      `${moved.get(file)}:${line + 1} ${node.text} -> ${now[i].node.text}: ${a} is ${b}`,
    )
  })
}
console.log(`${wrong} names mean something else than before.`)
process.exit(wrong ? 1 : 0)
