/**
 * HeatStage: one canvas running one heat program (thermal, isotherm or rise) over an
 * optional image, with the pointer's heat kept in a small render target that rises and
 * fades. Used by the site (heat controller) and by the playground (lab controller).
 */
import {
    WebGLRenderer, WebGLRenderTarget, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial,
    Vector2, Texture, CanvasTexture, VideoTexture, DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter,
    NoColorSpace, LinearSRGBColorSpace, RGBAFormat, ClampToEdgeWrapping
} from 'three'
import vertexShader from './glsl/screen.vert.glsl'
import trailShader from './glsl/trail.frag.glsl'
import { PROGRAMS } from './programs'
import { paletteTable } from './palettes'

const TRAIL_SCALE = 0.25

function paletteTexture(name) {
    const texture = new DataTexture(paletteTable(name), 256, 1, RGBAFormat)
    texture.minFilter = texture.magFilter = LinearFilter
    texture.wrapS = texture.wrapT = ClampToEdgeWrapping
    texture.needsUpdate = true
    return texture
}

// Three r155 sizes an <img> by its layout width, not its pixels; a detached copy has both equal.
export function detachedImage(image) {
    const copy = new Image()
    copy.decoding = 'async'
    copy.src = image.currentSrc || image.src
    return copy.decode().then(() => copy)
}

export default class HeatStage {
    constructor({ canvas, host = canvas, program, image = null, params = {}, palette, focus = [0.5, 0.5], pixelRatio = 1.5, follow = false, wander = false, onFrame }) {
        this.definition = PROGRAMS[program]
        if (!this.definition) throw new Error(`Unknown heat program: ${program}`)
        this.canvas = canvas
        this.host = host
        this.onFrame = onFrame || (() => {})
        this.time = Math.random() * 20
        this.playing = false
        this.pointer = { x: 0.5, y: 0.5, vx: 0, vy: 0, active: 0, inside: false }
        // Thermal only: the line follows the pointer, and sways on its own when left alone.
        this.wander = wander // left alone, a warm hand still passes over the picture
        this.follow = { enabled: follow, rest: 0.5, swing: 0.14, ease: 0.07 }

        this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
        this.renderer.outputColorSpace = LinearSRGBColorSpace
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatio))

        this.camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
        this.geometry = new PlaneGeometry(2, 2)
        this.ramp = paletteTexture(palette || this.definition.palette)
        this.blank = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1)
        this.blank.needsUpdate = true

        const target = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
        this.trails = [target(), target()]
        this.trailMaterial = new ShaderMaterial({
            vertexShader,
            fragmentShader: trailShader,
            uniforms: {
                uPrevious: { value: this.trails[0].texture },
                uPointer: { value: new Vector2(0.5, 0.5) },
                uVelocity: { value: new Vector2() },
                uActive: { value: 0 },
                uRadius: { value: this.definition.trail.radius },
                uDecay: { value: this.definition.trail.decay },
                uRise: { value: this.definition.trail.rise },
                uTexel: { value: new Vector2(1 / 4, 1 / 4) },
                uAspect: { value: 1 }
            }
        })

        const uniforms = {
            uResolution: { value: new Vector2(1, 1) },
            uTime: { value: 0 },
            uTrail: { value: this.trails[1].texture },
            uRamp: { value: this.ramp },
            uImage: { value: this.blank },
            uImageSize: { value: new Vector2(1, 1) },
            uFocus: { value: new Vector2(...focus) }
        }
        for (const [key, spec] of Object.entries(this.definition.params)) uniforms[key] = { value: params[key] ?? spec.value }
        this.material = new ShaderMaterial({ vertexShader, fragmentShader: this.definition.fragment, uniforms })
        this.uniforms = uniforms

        this.scene = new Scene()
        this.scene.add(new Mesh(this.geometry, this.material))
        this.trailScene = new Scene()
        this.trailScene.add(new Mesh(this.geometry, this.trailMaterial))

        if (image) this.setImage(image)

        this.tick = this.tick.bind(this)
        this.onMove = this.onMove.bind(this)
        this.onLeave = this.onLeave.bind(this)
        this.host.addEventListener('pointermove', this.onMove, { passive: true })
        this.host.addEventListener('pointerdown', this.onMove, { passive: true })
        this.host.addEventListener('pointerleave', this.onLeave, { passive: true })
        this.resizer = new ResizeObserver(() => this.resize())
        this.resizer.observe(this.canvas)
        this.resize()
    }

    // An <img>, a <video> or a <canvas> (type drawn live).
    setImage(source) {
        const previous = this.texture
        const video = source instanceof HTMLVideoElement
        const texture = video ? new VideoTexture(source) : source instanceof HTMLCanvasElement ? new CanvasTexture(source) : new Texture(source)
        texture.colorSpace = NoColorSpace
        if (!video) texture.minFilter = LinearMipmapLinearFilter
        texture.needsUpdate = true
        this.texture = texture
        this.uniforms.uImage.value = texture
        const width = source.naturalWidth || source.videoWidth || source.width || 1
        const height = source.naturalHeight || source.videoHeight || source.height || 1
        this.uniforms.uImageSize.value.set(width, height)
        previous?.dispose()
        if (!this.playing) this.render()
    }

    refreshImage() {
        if (this.texture) this.texture.needsUpdate = true
        if (!this.playing) this.render()
    }

    set(key, value) {
        if (key === 'palette') return this.setPalette(value)
        if (this.uniforms[key]) this.uniforms[key].value = value
        if (!this.playing) this.render()
    }

    get(key) {
        return this.uniforms[key]?.value
    }

    setPalette(name) {
        this.ramp.image.data.set(paletteTable(name))
        this.ramp.needsUpdate = true
        if (!this.playing) this.render()
    }

    setFocus(x, y) {
        this.uniforms.uFocus.value.set(x, y)
    }

    resize() {
        const width = Math.max(1, this.canvas.clientWidth)
        const height = Math.max(1, this.canvas.clientHeight)
        this.renderer.setSize(width, height, false)
        const size = this.renderer.getDrawingBufferSize(new Vector2())
        this.uniforms.uResolution.value.copy(size)
        const tw = Math.max(16, Math.round(width * TRAIL_SCALE))
        const th = Math.max(16, Math.round(height * TRAIL_SCALE))
        this.trails.forEach((target) => target.setSize(tw, th))
        this.trailMaterial.uniforms.uTexel.value.set(1 / tw, 1 / th)
        this.trailMaterial.uniforms.uAspect.value = width / height
        if (!this.playing) this.render()
    }

    onMove(event) {
        const box = this.canvas.getBoundingClientRect()
        const x = (event.clientX - box.left) / box.width
        const y = 1 - (event.clientY - box.top) / box.height
        const p = this.pointer
        if (p.inside) {
            p.vx = x - p.x
            p.vy = y - p.y
        }
        p.x = x
        p.y = y
        p.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1
    }

    onLeave() {
        this.pointer.inside = false
    }

    play() {
        if (this.playing) return
        this.playing = true
        this.last = performance.now()
        this.frame = requestAnimationFrame(this.tick)
    }

    pause() {
        this.playing = false
        cancelAnimationFrame(this.frame)
    }

    tick(now) {
        if (!this.playing) return
        const dt = Math.min(0.05, (now - this.last) / 1000)
        this.last = now
        this.time += dt
        this.step(dt)
        this.render()
        this.frame = requestAnimationFrame(this.tick)
    }

    step(dt) {
        const p = this.pointer
        const alone = this.wander && !p.inside
        if (alone) {
            const x = .7 + Math.sin(this.time * .55) * .22 // clear of the words, on the left
            const y = .5 + Math.sin(this.time * .83 + 1) * .28
            p.vx = x - p.x
            p.vy = y - p.y
            p.x = x
            p.y = y
        }
        p.active += ((p.inside || alone ? 1 : 0) - p.active) * Math.min(1, dt * 8)
        p.vx *= 0.85
        p.vy *= 0.85

        if (this.follow.enabled && this.uniforms.uSplit) {
            const f = this.follow
            const target = p.inside ? p.x : f.rest + Math.sin(this.time * 0.35) * f.swing
            const split = this.uniforms.uSplit
            split.value += (target - split.value) * Math.min(1, f.ease * dt * 60)
        }
        this.onFrame(this, dt)
    }

    render() {
        const t = this.trailMaterial.uniforms
        t.uPrevious.value = this.trails[0].texture
        t.uPointer.value.set(this.pointer.x, this.pointer.y)
        t.uVelocity.value.set(this.pointer.vx, this.pointer.vy)
        t.uActive.value = this.pointer.active
        this.renderer.setRenderTarget(this.trails[1])
        this.renderer.render(this.trailScene, this.camera)
        this.trails.reverse()

        this.uniforms.uTrail.value = this.trails[0].texture
        this.uniforms.uTime.value = this.time
        this.renderer.setRenderTarget(null)
        this.renderer.render(this.scene, this.camera)
    }

    dispose() {
        this.pause()
        this.host.removeEventListener('pointermove', this.onMove)
        this.host.removeEventListener('pointerdown', this.onMove)
        this.host.removeEventListener('pointerleave', this.onLeave)
        this.resizer.disconnect()
        this.trails.forEach((target) => target.dispose())
        this.material.dispose()
        this.trailMaterial.dispose()
        this.geometry.dispose()
        this.ramp.dispose()
        this.blank.dispose()
        this.texture?.dispose()
        this.renderer.dispose()
        this.renderer.forceContextLoss()
    }
}
