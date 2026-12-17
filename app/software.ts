import * as T from "three"

// A small CPU renderer for machines without WebGL. It shares the
// same scene graph, animated joints and display texture as the GPU viewer.
type Surface = T.Material & {
  color?: T.Color
  emissive?: T.Color
  emissiveIntensity?: number
  roughness?: number
  metalness?: number
  map?: T.Texture | null
  isMeshBasicMaterial?: boolean
}
type Bitmap = {
  data: Uint8Array | Uint8ClampedArray
  width: number
  height: number
  flip: boolean
  repeatS: boolean
  repeatT: boolean
  version: number
}

const srgb = Uint8Array.from({ length: 8193 }, (_, i) => {
  const c = i / 8192
  return Math.round(255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055))
})
const gamma = (v: number) => srgb[Math.min(8192, Math.max(0, v * 8192 + .5)) | 0]

export function software(canvas: HTMLCanvasElement, samples = 1) {
  const context = canvas.getContext("2d", { alpha: true })!
  const view = new T.Matrix4(), clip = new T.Matrix4(), normal = new T.Matrix3()
  const instance = new T.Matrix4(), world = new T.Matrix4()
  let textures = new WeakMap<T.Texture, Bitmap>()
  let packed = new WeakMap<T.BufferAttribute | T.InterleavedBufferAttribute, { version: number, data: Float32Array }>()
  let width = 0, height = 0
  let frame: ImageData | undefined
  let depth = new Float32Array(0), reciprocal = new Float32Array(0)
  let xyz = new Float32Array(0), rgb = new Uint8Array(0)

  // Flatten quantized and interleaved glTF attributes once. The robot rigs
  // animate their transforms, so the underlying vertex arrays rarely change.
  function vectors(attr: T.BufferAttribute | T.InterleavedBufferAttribute) {
    const plain = attr instanceof T.BufferAttribute
    if (plain && attr.itemSize === 3 && attr.array instanceof Float32Array) return attr.array
    const version = plain ? attr.version : attr.data.version
    const cached = packed.get(attr)
    if (cached?.version === version) return cached.data
    const data = new Float32Array(attr.count * 3)
    for (let i = 0, j = 0; i < attr.count; ++i, j += 3) {
      data[j] = attr.getX(i)
      data[j+1] = attr.getY(i)
      data[j+2] = attr.getZ(i)
    }
    packed.set(attr, { version, data })
    return data
  }

  function setSize(w: number, h: number) {
    const scale = samples * Math.min(1, 680 / Math.max(1, w), 580 / Math.max(1, h))
    const x = Math.max(1, Math.round(w * scale)), y = Math.max(1, Math.round(h * scale))
    if (width === x && height === y && frame) return
    canvas.width = width = x
    canvas.height = height = y
    frame = context.createImageData(width, height)
    depth = new Float32Array(width * height)
  }

  // Re-read dynamic display textures only when marked for upload. The
  // current LCD uses local SVG images, while painted parts use RGBA8 data.
  function bitmap(map: T.Texture): Bitmap | undefined {
    const cached = textures.get(map)
    if (cached?.version === map.version) return cached
    const image = map.image
    if (!image?.width || !image.height) return
    let { width, height } = image
    let data = image.data
    if (!data && image.getContext) {
      data = image.getContext("2d")?.getImageData(0, 0, width, height).data
    } else if (!data && canvas.ownerDocument) {
      const copy = canvas.ownerDocument.createElement("canvas")
      const scale = Math.min(1, 512 / Math.max(width, height))
      copy.width = width = Math.max(1, Math.round(width * scale))
      copy.height = height = Math.max(1, Math.round(height * scale))
      const ctx = copy.getContext("2d")
      if (!ctx) return
      ctx.drawImage(image, 0, 0, width, height)
      data = ctx.getImageData(0, 0, width, height).data
    }
    if (!data || data.length !== width * height * 4) return
    const pixels = { data, width, height, version: map.version, flip: map.flipY,
      repeatS: map.wrapS === T.RepeatWrapping, repeatT: map.wrapT === T.RepeatWrapping }
    textures.set(map, pixels)
    return pixels
  }

  function draw(geo: T.BufferGeometry, mat: Surface, mirrored: boolean, first: number, end: number) {
    if (!mat.visible || mat.opacity <= 0 || first >= end) return
    const p = vectors(geo.attributes.position)
    const n = !mat.isMeshBasicMaterial && geo.attributes.normal ? vectors(geo.attributes.normal) : null
    const tint = mat.vertexColors && geo.attributes.color ? vectors(geo.attributes.color) : null
    const uv = geo.attributes.uv
    const tex = mat.map && uv ? bitmap(mat.map) : undefined
    const idx = geo.index?.array
    const m = clip.elements, a = normal.elements
    const halfW = width * .5, halfH = height * .5
    const cr = mat.color?.r ?? 1, cg = mat.color?.g ?? 1, cb = mat.color?.b ?? 1
    const power = mat.emissiveIntensity ?? 1
    const er = (mat.emissive?.r ?? 0) * power, eg = (mat.emissive?.g ?? 0) * power, eb = (mat.emissive?.b ?? 0) * power
    const gloss = (.015 + .13 * (mat.metalness ?? 0)) * (1.25 - (mat.roughness ?? .6))
    const side = mat.side
    const alpha = Math.round(255 * mat.opacity)
    const pixels = frame!.data
    const perspective=m[15]!==1||m[11]!==0
    if (xyz.length < p.length) {
      reciprocal=new Float32Array(p.length/3)
      xyz = new Float32Array(p.length)
      rgb = new Uint8Array(p.length)
    }
    // Pixel centres are integer sample locations. The half-pixel translation
    // here saves applying it again in every triangle's edge functions.
    for (let j = 0; j < p.length; j += 3) {
      const x = p[j], y = p[j+1], z = p[j+2]
      const w=perspective?1/(m[3]*x+m[7]*y+m[11]*z+m[15]):1
      if(perspective)reciprocal[j/3]=w
      xyz[j] = (1 + (m[0]*x + m[4]*y + m[8]*z + m[12])*w) * halfW - .5
      xyz[j+1] = (1 - (m[1]*x + m[5]*y + m[9]*z + m[13])*w) * halfH - .5
      xyz[j+2] = (m[2]*x + m[6]*y + m[10]*z + m[14])*w
      let light = 1, shine = 0
      if (n) {
        const u = n[j], v = n[j+1], w = n[j+2]
        let nx = a[0]*u + a[3]*v + a[6]*w
        let ny = a[1]*u + a[4]*v + a[7]*w
        let nz = a[2]*u + a[5]*v + a[8]*w
        const flip = side === T.BackSide || (side === T.DoubleSide && nz < 0)
        const s = (flip ? -1 : 1) / (Math.sqrt(nx*nx + ny*ny + nz*nz) || 1)
        nx *= s; ny *= s; nz *= s
        // Camera-space studio lighting keeps the model legible on rotation.
        const key = Math.max(0, -.51*nx + .68*ny + .52*nz)
        const rim = Math.max(0, .82*nx + .44*ny - .36*nz)
        light = .57 + .23*ny + .61*key + .29*rim
        const h = Math.max(0, -.29*nx + .39*ny + .874*nz)
        const h4 = h*h*h*h
        shine = gloss * h4*h4*h4*h4
      }
      rgb[j]   = gamma(cr * (tint ? tint[j] : 1) * light + er + shine)
      rgb[j+1] = gamma(cg * (tint ? tint[j+1] : 1) * light + eg + shine)
      rgb[j+2] = gamma(cb * (tint ? tint[j+2] : 1) * light + eb + shine)
    }

    // Depth is linear after projection. Correct the texture weights separately.
    // Reject subpixel triangles before calculating their interpolation slopes.
    for (let i = first; i + 2 < end; i += 3) {
      const ia = idx ? idx[i] : i, ib = idx ? idx[i+1] : i+1, ic = idx ? idx[i+2] : i+2
      const a = 3*ia, b = 3*ib, c = 3*ic
      const x0 = xyz[a], x1 = xyz[b], x2 = xyz[c]
      const y0 = xyz[a+1], y1 = xyz[b+1], y2 = xyz[c+1]
      const bx = x1-x0, by = y1-y0, cx = x2-x0, cy = y2-y0
      const area = bx*cy - by*cx
      const front = mirrored ? area > 0 : area < 0
      if (!area || (side !== T.DoubleSide && front !== (side === T.FrontSide))) continue
      const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2)))
      const right = Math.min(width-1, Math.floor(Math.max(x0, x1, x2)))
      if (left > right) continue
      const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2)))
      const bottom = Math.min(height-1, Math.floor(Math.max(y0, y1, y2)))
      if (top > bottom) continue
      const dbx = cy / area, dby = -cx / area, dcx = -by / area, dcy = bx / area
      const z = xyz[a+2], zb = xyz[b+2]-z, zc = xyz[c+2]-z
      let bRow = (left-x0)*dbx + (top-y0)*dby
      let cRow = (left-x0)*dcx + (top-y0)*dcy
      for (let y = top; y <= bottom; ++y, bRow += dby, cRow += dcy) {
        let v = bRow, w = cRow, at = y*width + left
        for (let x = left; x <= right; ++x, ++at, v += dbx, w += dcx) {
          const u = 1-v-w
          if (u < -1e-7 || v < -1e-7 || w < -1e-7) continue
          const d = z + zb*v + zc*w
          if (d < -1 || d > 1 || d > depth[at]) continue
          let red = rgb[a]*u + rgb[b]*v + rgb[c]*w
          let green = rgb[a+1]*u + rgb[b+1]*v + rgb[c+1]*w
          let blue = rgb[a+2]*u + rgb[b+2]*v + rgb[c+2]*w
          let opacity = alpha
          if (tex) {
            const U=perspective?u*reciprocal[ia]:u,V=perspective?v*reciprocal[ib]:v,W=perspective?w*reciprocal[ic]:w
            const scale=perspective?1/(U+V+W):1
            let s = (uv.getX(ia)*U + uv.getX(ib)*V + uv.getX(ic)*W)*scale
            let t = (uv.getY(ia)*U + uv.getY(ib)*V + uv.getY(ic)*W)*scale
            if (tex.repeatS) s -= Math.floor(s)
            if (tex.repeatT) t -= Math.floor(t)
            if (tex.flip) t = 1-t
            const tx = Math.max(0, Math.min(tex.width-1, s*tex.width | 0))
            const ty = Math.max(0, Math.min(tex.height-1, t*tex.height | 0))
            const k = (ty*tex.width + tx)*4
            opacity *= tex.data[k+3]/255
            if (opacity <= mat.alphaTest * 255) continue
            red *= tex.data[k]/255
            green *= tex.data[k+1]/255
            blue *= tex.data[k+2]/255
          }
          depth[at] = d
          const k = 4*at
          pixels[k] = red
          pixels[k+1] = green
          pixels[k+2] = blue
          pixels[k+3] = opacity
        }
      }
    }
  }

  function drawMesh(mesh: T.Mesh, transform: T.Matrix4, camera: T.Camera) {
    const geo = mesh.geometry
    const position = geo.attributes.position
    if (!position) return
    view.multiplyMatrices(camera.matrixWorldInverse, transform)
    clip.multiplyMatrices(camera.projectionMatrix, view)
    normal.getNormalMatrix(view)
    const mirrored = view.determinant() < 0
    const first = geo.drawRange.start
    const end = Math.min(first + geo.drawRange.count, geo.index?.count ?? position.count)
    const mat = mesh.material
    if (Array.isArray(mat)) {
      for (const g of geo.groups) {
        const surface = mat[g.materialIndex ?? 0]
        if (surface) draw(geo, surface, mirrored, Math.max(first, g.start), Math.min(end, g.start + g.count))
      }
    } else draw(geo, mat, mirrored, first, end)
  }

  function render(scene: T.Scene, camera: T.Camera) {
    if (!frame) setSize(canvas.width, canvas.height)
    frame!.data.fill(0)
    depth.fill(1)
    scene.updateMatrixWorld()
    camera.updateWorldMatrix(true, false)
    scene.traverseVisible(object => {
      const mesh = object as T.Mesh
      if (!mesh.isMesh || !mesh.layers.test(camera.layers)) return
      const batch = mesh as T.InstancedMesh
      if (batch.isInstancedMesh) {
        for (let i = 0; i < batch.count; ++i) {
          batch.getMatrixAt(i, instance)
          drawMesh(batch, world.multiplyMatrices(batch.matrixWorld, instance), camera)
        }
      } else drawMesh(mesh, mesh.matrixWorld, camera)
    })
    context.putImageData(frame!, 0, 0)
  }

  function dispose() {
    frame = undefined
    depth = xyz = reciprocal = new Float32Array(0)
    rgb = new Uint8Array(0)
    textures = new WeakMap()
    packed = new WeakMap()
  }
  return { setSize, render, dispose }
}
