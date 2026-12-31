/** A small page with a button for each sound in a file, which can be tapped again. */
export const pageOf = (title, file, starts) => {
  const buttons = starts
    .map(({ name, at }, i) => {
      const until = starts[i + 1]?.at ?? at + 5
      const [from, to] = [at - 0.03, until - 0.06].map((one) => one.toFixed(2))
      return `<button data-from="${from}" data-to="${to}">${name}</button>`
    })
    .join("\n")
  return `<!doctype html>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width" />
<title>Sounds: ${title}</title>
<style>
  body { margin: 2rem auto; padding: 0 1rem; max-width: 60rem; color: #e8dcc0; background: #1d1a24; font: 16px Georgia, serif }
  audio { width: 100%; margin: 0 0 1rem }
  button { margin: 0 0.4rem 0.5rem 0; padding: 0.55rem 0.9rem; border: 2px solid #0c0a10; border-radius: 6px; color: inherit; background: #34506a; font: inherit }
  button.on { color: #1d1a24; background: #e0b85a }
</style>
<h1>${title}</h1>
<audio controls src="${file}.mp3"></audio>
<div>
${buttons}
</div>
<script>
  const sound = document.querySelector("audio")
  const all = [...document.querySelectorAll("button")]
  let until = Infinity
  for (const one of all) {
    one.onclick = () => {
      sound.currentTime = Number(one.dataset.from)
      until = Number(one.dataset.to)
      sound.play()
    }
  }
  const watch = () => {
    if (sound.currentTime > until) {
      sound.pause()
      until = Infinity
    }
    for (const { dataset, classList } of all) {
      const { from, to } = dataset
      const isOn = sound.currentTime >= from && sound.currentTime < to
      classList.toggle("on", isOn && !sound.paused)
    }
    requestAnimationFrame(watch)
  }
  watch()
</script>
`
}
