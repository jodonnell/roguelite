/*
 * Put into the page before the game, by scripts/speed.mjs and by the browser
 * tests. It counts what the game asks of the graphics card, and how long the
 * script of each frame takes. All of it is in `window.probe`.
 */
;(() => {
  const clock = performance.now.bind(performance)
  const probe = {
    /** The real time, also if the game is told another one. */
    clock,
    /** What the graphics card holds, in bytes. */
    textureBytes: 0,
    mostTextureBytes: 0,
    /** What each frame did. `skip` is time that wasn't the game's own. */
    frames: [],
    skip: 0,
    /**
     * Counts what is drawn, and doesn't draw it. Without a graphics card, that would
     * take longer than all else, and the script would have to wait for it.
     */
    isBlind: false,
    /** How many steps of the game a frame has, if that is set. */
    steps: 0,
    /** Tells what a frame was a part of, if it is set. */
    label: () => "",
    /** Starts to count anew. */
    clear() {
      this.frames = []
      this.mostTextureBytes = this.textureBytes
    },
  }
  window.probe = probe

  let now = { draws: 0, sent: 0 }
  const known = new WeakMap()
  const setBytes = (thing, bytes) => {
    if (!thing) return
    probe.textureBytes += bytes - (known.get(thing) ?? 0)
    probe.mostTextureBytes = Math.max(
      probe.mostTextureBytes,
      probe.textureBytes,
    )
    known.set(thing, bytes)
  }
  /** Runs something of ours before a method of WebGL. */
  const before = (name, does) => {
    const { prototype } = WebGL2RenderingContext
    const real = prototype[name]
    prototype[name] = function (...args) {
      does.call(this, args)
      return real.apply(this, args)
    }
  }
  /** What is sent, or null if it is only made room for. */
  const sizeSent = (thing) =>
    thing?.byteLength ?? (thing?.width ? thing.width * thing.height * 4 : 0)
  const boundTexture = (gl) => gl.getParameter(gl.TEXTURE_BINDING_2D)

  before("texImage2D", function (args) {
    const thing = args.at(-1)
    const [width, height] =
      args.length > 6 ? [args[3], args[4]] : [thing.width, thing.height]
    if (args[1] === 0) setBytes(boundTexture(this), width * height * 4)
    if (thing && typeof thing === "object") now.sent += sizeSent(thing)
  })
  before("texSubImage2D", (args) => {
    now.sent += sizeSent(args.at(-1))
  })
  before("generateMipmap", function () {
    const texture = boundTexture(this)
    setBytes(texture, ((known.get(texture) ?? 0) * 4) / 3)
  })
  before("deleteTexture", ([texture]) => setBytes(texture, 0))
  before("renderbufferStorageMultisample", function (args) {
    const [, samples, , width, height] = args
    const buffer = this.getParameter(this.RENDERBUFFER_BINDING)
    setBytes(buffer, width * height * 4 * samples)
  })
  before("deleteRenderbuffer", ([buffer]) => setBytes(buffer, 0))
  for (const name of [
    "drawArrays",
    "drawElements",
    "drawArraysInstanced",
    "drawElementsInstanced",
  ]) {
    const { prototype } = WebGL2RenderingContext
    const real = prototype[name]
    prototype[name] = function (...args) {
      now.draws += 1
      if (!probe.isBlind) real.apply(this, args)
    }
  }

  const realFrame = window.requestAnimationFrame.bind(window)
  let current = -1
  let hasDrawn = false
  window.requestAnimationFrame = (callback) =>
    realFrame((time) => {
      const skipped = probe.skip
      const from = clock()
      callback(time)
      const ms = clock() - from - (probe.skip - skipped)
      // Several things may ask for the same frame.
      if (time !== current) {
        current = time
        probe.frames.push({
          label: probe.label(),
          time,
          from,
          steps: probe.steps,
          ms: 0,
          draws: 0,
          sent: 0,
        })
      }
      const frame = probe.frames.at(-1)
      if (!frame) return
      if (now.draws > 0 && !hasDrawn) performance.mark("first frame")
      hasDrawn ||= now.draws > 0
      frame.ms += ms
      frame.draws += now.draws
      frame.sent += now.sent
      now = { draws: 0, sent: 0 }
    })
})()
