/*
 * What becomes what, what stays, and what is special: all that `rename.mjs` goes by. If it
 * tells of a name that means something else, or of a word that is left, add a line here,
 * take its changes back with git, and run it again.
 */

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

/**
 * One group after the other, each with the files as the last one left them. `names` are for
 * names, files, texts and comments, `prose` only for texts and comments, and `own` only for
 * names that are written just so. Files in `skip` are left alone.
 */
export const STEPS = {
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
      [/`hasFamily`/g, "`hasRingers`"],
      // The list of what there is to ask for stays in line, and a report keeps its name.
      [/\blegacies {8}/g, "guilds          "],
      [/(?<=wild-)family/g, "FAMILY_REPORT"],
      ...word("family", "guild", "families", "guilds"),
      [/(?<=wild-)(FAMILY|GUILD)_REPORT/g, "family"],
    ],
    // What a name with "family" in it becomes is told by `FAMILY`.
    isFamily: true,
  },
}

export const FAMILY = {
  /** In these files it is a family of pads, shots, fonts or pictures. */
  stays:
    /^(src\/session\/(pads|buttons)|src\/draw\/(pages\/(caps|bindings)|stage|shots\/index|glass\/windows\/)|test\/session\/pads)/,
  staysNamed: /^fontFamily$|PadFamily|familyTree/,
  /** It becomes `ringers` if it is of such a type, or in these files, and else `guild`. */
  isList: /\[\]$|^\{ view|^Container|^number|^Ancestor|^Gone|^Family$/,
  lists:
    /^(src\/draw\/opening\/family|src\/(draw|sound)\/secrets|src\/sim\/secrets\/)/,
  guilds: /^test\/sim\/(attractions|castle)|\.mjs$/,
  /** Only these names are asked for their type. */
  asked: /^(family(Of|With)?|FAMILY|createFamily|stepFamily)$/,
  always: { hasFamily: "hasRingers", FAMILY_STEPS: "RINGERS_STEPS" },
  /** What `Family` is in the files that have a type of that name. */
  types: [
    [/^src\/sim\/(remembered|fellows\/family)/, "Ringers"],
    [/^src\/sim\/ringers\.ts$/, "PartOfGuild"],
  ],
  /** The kind of a job that is called "family", where "guild" is another. */
  jobs: /^(test\/bot\/worker|scripts\/balance)/,
  /** Where the three to choose from are near, those who went before are `before`. */
  before:
    /^(src\/sim\/(ringers|fellows\/family)|src\/draw\/pages\/ringers|test\/sim\/(ringers|fellows\/family)\.test|test\/tester\/after)\.ts$/,
  /** Names in a file for which the word alone would be taken already. */
  taken: {
    "scripts/film/entrance.ts": { Family: "Entry" },
    "scripts/film/pace.ts": { Family: "Past" },
    "src/draw/secrets.ts": { relatives: "comers" },
    "test/bot/pacing.ts": { playFamily: "playPacing" },
    "test/bot/worker.ts": { playFamily: "playPacing" },
    "test/sim/heaps.test.ts": { family: "guildAfter" },
  },
}

/** Files whose new name isn't made by the words alone. */
export const MOVES = {
  "src/sim/secrets/family.ts": "src/sim/secrets/ringers.ts",
  "src/draw/opening/family.ts": "src/draw/opening/ringers.ts",
  "src/draw/glass/windows/familyTree.ts":
    "src/draw/glass/windows/familyTree.ts",
  "test/draw/noFamily.test.ts": "test/draw/noFamily.test.ts",
}

/** There an heir is whom the notary gives something to, if it is of such a type. */
export const NOTARY = {
  files: /notarantula|testament|sim\/furniture\.test/,
  type: /^("hero"|"lord"|Heir|any|\()/,
}

/** This one lists the words that are refused. */
export const REFUSING = "test/draw/noFamily.test.ts"

/** Comments and texts in which the word means something else. */
export const OTHER_COMMENTS =
  /pictures of ancestors|one family\.|^\/\/ An ancestor|ancestor of somebody|file of its family/
export const OTHER_TEXTS = /familyTree|familiar/

/** All that is an old word. Whatever has one afterwards is told. */
export const OLD =
  /(?<![A-Za-z])heir|Heir|(?<!T)HEIR|[Ff]amil|FAMIL|[Ll]egac|LEGAC|(?<![A-Za-z])kin(?![a-z])|Kin(?![a-z])|(?<![A-Z])KIN(?![A-Z])|[Aa]ncest|ANCEST|[Cc]ousin|COUSIN|[Gg]reat-?[Aa]unt|(?<![a-z])[Rr]elatives?\b|RELATIVE|[Ll]ineage|[Ff]orebear|[Bb]loodline|[Dd]escendant/

/** Where one may be left: in which files, and in what lines. */
export const LEFT = [
  [/^test\/draw\/noFamily\.test\.ts$/, /./],
  [/^src\/sim\/secrets\/spared\.ts$/, /cousin/],
  [/otarantula|testament|sim\/furniture\.test/, /heir/i],
  [FAMILY.stays, /famil/i],
  [/./, /fontFamily|familyTree|familiar|wild-family|noFamily/],
  [/./, /pictures of ancestors|An ancestor|all one family|--is-ancestor/],
  [/^scripts\/.*\.mjs$|^vite\.config/, /\brelative\b/],
]
