/*
 * Put into the page after probe.js, by `npm run speed laptop`. While `probe.isCounting`
 * is set, it works out how many pixels each draw paints, from the corners that the graphics
 * card has been sent. So it needs no graphics card, and nothing has to be drawn. What is
 * cut off by a mask is counted, and what a shader throws away: that was worked out too.
 */
;(() => {
  const { probe } = window
  let now = {}
  const names = new WeakMap()
  const { prototype } = WebGL2RenderingContext

  const nameOf = (gl, program) => {
    if (!names.has(program)) {
      const shaders = gl.getAttachedShaders(program) ?? []
      const all = shaders.map((one) => gl.getShaderSource(one)).join("\n")
      const named = [...all.matchAll(/#define SHADER_NAME (\S+)/g)]
      names.set(program, named.at(-1)?.[1] ?? "other")
    }
    return names.get(program)
  }

  const bytesOf = (gl, target, from, length) => {
    const bytes = new Uint8Array(length)
    gl.getBufferSubData(target, from, bytes)
    return new DataView(bytes.buffer)
  }

  /** The first two numbers of an attribute, for each corner from `first` on. */
  const cornersOf = (gl, program, name, first, count) => {
    const at = gl.getAttribLocation(program, name)
    if (at < 0) return null
    const buffer = gl.getVertexAttrib(at, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)
    const size = gl.getVertexAttrib(at, gl.VERTEX_ATTRIB_ARRAY_SIZE)
    const step =
      gl.getVertexAttrib(at, gl.VERTEX_ATTRIB_ARRAY_STRIDE) || size * 4
    const from = gl.getVertexAttribOffset(at, gl.VERTEX_ATTRIB_ARRAY_POINTER)
    const last = gl.getParameter(gl.ARRAY_BUFFER_BINDING)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    const view = bytesOf(
      gl,
      gl.ARRAY_BUFFER,
      from + first * step,
      (count - 1) * step + size * 4,
    )
    gl.bindBuffer(gl.ARRAY_BUFFER, last)
    return Array.from({ length: count }, (_, i) => [
      view.getFloat32(i * step, true),
      size > 1 ? view.getFloat32(i * step + 4, true) : 0,
    ])
  }

  const times = (m, [x, y]) => [
    m[0] * x + m[3] * y + m[6],
    m[1] * x + m[4] * y + m[7],
  ]

  const within = (part) => Math.max(0, Math.min(1, part))

  /** Where a corner ends up, from -1 to 1, for each kind of shader that Pixi or we have. */
  const placing = (gl, program, first, count) => {
    const uniform = (name) => {
      const at = gl.getUniformLocation(program, name)
      return at && gl.getUniform(program, at)
    }
    const places = cornersOf(gl, program, "aPosition", first, count)
    if (!places) return null
    const spread = uniform("uTranslationMatrix")
    if (spread) {
      const turns = cornersOf(gl, program, "aRotation", first, count)
      const vertices = cornersOf(gl, program, "aVertex", first, count)
      return places.map(([x, y], i) => {
        const [cos, sin] = [Math.cos(turns[i][0]), Math.sin(turns[i][0])]
        const [a, b] = vertices[i]
        return times(spread, [x + a * cos - b * sin, y + a * sin + b * cos])
      })
    }
    const frame = uniform("uOutputFrame")
    if (frame) {
      const [wide, high] = uniform("uOutputTexture")
      return places.map(([x, y]) => [
        ((x * frame[2] + frame[0]) / wide) * 2 - 1,
        ((y * frame[3] + frame[1]) / high) * 2 - 1,
      ])
    }
    const all = [
      "uTransformMatrix",
      "uWorldTransformMatrix",
      "uProjectionMatrix",
    ]
      .map(uniform)
      .filter(Boolean)
    const tile = uniform("uTile")
    const cut = uniform("uCut")
    return places.map(([x, y]) =>
      all.reduce(
        (at, matrix) => times(matrix, at),
        tile
          ? [
              tile[0] + within(x * cut[0] + cut[2]) * tile[2],
              tile[1] + within(y * cut[1] + cut[3]) * tile[3],
            ]
          : [x, y],
      ),
    )
  }

  /** What is left of a shape within the picture, side by side. */
  const clip = (corners) => {
    let left = corners
    for (const [axis, sign] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
    ]) {
      const from = left
      left = []
      from.forEach((a, i) => {
        const b = from[(i + 1) % from.length]
        const [inA, inB] = [1 - a[axis] * sign, 1 - b[axis] * sign]
        if (inA >= 0) left.push(a)
        if (inA >= 0 === inB >= 0) return
        const part = inA / (inA - inB)
        left.push([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part])
      })
    }
    return left
  }
  const areaOf = (corners) =>
    Math.abs(
      corners.reduce((sum, [x, y], i) => {
        const [x2, y2] = corners[(i + 1) % corners.length]
        return sum + x * y2 - x2 * y
      }, 0),
    ) / 2

  /** `order` are the numbers of the corners, three for each triangle. */
  const count = (gl, order) => {
    const program = gl.getParameter(gl.CURRENT_PROGRAM)
    const first = order.reduce((a, b) => Math.min(a, b), Infinity)
    const last = order.reduce((a, b) => Math.max(a, b), 0)
    const at = placing(gl, program, first, last - first + 1)
    const name = at ? nameOf(gl, program) : "unknown"
    let area = 0
    for (let i = 0; at && i + 2 < order.length; i += 3) {
      area += areaOf(
        clip([
          at[order[i] - first],
          at[order[i + 1] - first],
          at[order[i + 2] - first],
        ]),
      )
    }
    const [, , width, height] = gl.getParameter(gl.VIEWPORT)
    now[name] = (now[name] ?? 0) + ((area || 0) / 4) * width * height
  }

  const { drawElements, drawArrays } = prototype
  prototype.drawElements = function (mode, many, type, offset) {
    if (probe.isCounting && mode === this.TRIANGLES && many > 0) {
      const wide = type === this.UNSIGNED_INT ? 4 : 2
      const view = bytesOf(this, this.ELEMENT_ARRAY_BUFFER, offset, many * wide)
      const read = wide === 4 ? "getUint32" : "getUint16"
      count(
        this,
        Array.from({ length: many }, (_, i) => view[read](i * wide, true)),
      )
    }
    drawElements.call(this, mode, many, type, offset)
  }
  prototype.drawArrays = function (mode, first, many) {
    if (probe.isCounting && mode === this.TRIANGLES && many > 0) {
      count(
        this,
        Array.from({ length: many }, (_, i) => first + i),
      )
    }
    drawArrays.call(this, mode, first, many)
  }

  /** What each program has painted since it was asked last, in pixels. */
  probe.takePainted = () => {
    const painted = now
    now = {}
    return painted
  }
})()
