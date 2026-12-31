/** The glass is drawn with WebGL 2, and there is no game without it. */
export const hasWebGL = (): boolean =>
  document.createElement("canvas").getContext("webgl2") !== null

const HELP = [
  [
    "Chrome, Edge and Opera",
    "In the settings, under System, turn on graphics acceleration. Then start the browser again.",
  ],
  [
    "Firefox",
    "Open about:config, look for webgl.disabled, and set it to false. Then load this page again.",
  ],
  [
    "Safari and all others",
    "Bring the browser or the system up to date, and turn off what blocks WebGL.",
  ],
]

/** Says in place of the game what is missing, and how to turn it on. */
export const showNeedsWebGL = () => {
  const page = document.createElement("main")
  const add = (tag: string, text: string) => {
    const line = document.createElement(tag)
    line.textContent = text
    page.append(line)
  }
  add("h1", "The castle has no light to shine with")
  add(
    "p",
    "This game is made of glass and light, and needs WebGL to show them. Your browser has it turned off, or doesn't have it.",
  )
  for (const [browser, what] of HELP) {
    add("h2", browser)
    add("p", what)
  }
  document.body.append(page)
}
