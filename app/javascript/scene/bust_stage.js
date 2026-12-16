/**
 * BustStage: one or several heads standing in the rising heat of the brand. The one in
 * front studies whoever is there; the others turn to look at it. Sized to its host, so it
 * works as a full screen, a section or a preview.
 * @author JuanFuent.es
 */
import {
    WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, Mesh, PlaneGeometry, ShaderMaterial,
    DataTexture, RGBAFormat, LinearFilter, Vector2, Vector3, Group, Matrix4, HalfFloatType, LinearSRGBColorSpace
} from 'three'
import { gsap } from 'gsap'
import { paletteTable } from '../heat/palettes'
import { loadHead } from './head'
import { Ramp } from './spectra'
import screenVert from './glsl/screen.vert.glsl'
import groundFrag from './glsl/ground.frag.glsl'
import copyFrag from './glsl/copy.frag.glsl'

const TRAIL = 14
const FOV = 24
const DISTANCE = 10
const VISIBLE = 2 * Math.tan((FOV * Math.PI) / 360) * DISTANCE
const PROFILE = 1.25

// Where the head stands. Fractions of the screen: `tall` of its height, `wide` the most of
// its width it may take, x and y from the centre.
const FRAMES = {
    entrance: { wide: { tall: .92, wide: .46, x: .17, y: -.05 }, tall: { tall: .66, wide: .95, x: 0, y: .04 } },
    scene: { wide: { tall: .94, wide: .5, x: .2, y: -.06 }, tall: { tall: .62, wide: .95, x: 0, y: .12 } },
    minds: { wide: { tall: .86, wide: .42, x: .18, y: -.02 }, tall: { tall: .86, wide: .86, x: 0, y: 0 } },
    card: { wide: { tall: .9, wide: .9, x: 0, y: 0 }, tall: { tall: .9, wide: .9, x: 0, y: 0 } }
}

const mix = (a, b, t) => a + (b - a) * t

export default class BustStage {
    /**
     * @param heads  [{ url, small, pending }]: `small` is for phones; a pending head is a stand-in, drawn as contour lines
     * @param level  how high the heat stands: 1 is the cover of the Credentials
     */
    constructor({ canvas, host = canvas, heads, frame = 'scene', level = 1, heading = 0, reduced = false, onFrame, onLost }) {
        this.canvas = canvas
        this.host = host
        this.frames = FRAMES[frame] || FRAMES.scene
        this.level = level
        this.heading = heading
        this.reduced = reduced
        this.onFrame = onFrame || (() => {})
        this.time = 6
        this.at = this.active = 0
        this.frameCount = this.slow = 0
        this.pointer = new Vector2()
        this.target = new Vector2()
        this.trail = Array.from({ length: TRAIL }, () => new Vector3(-1, -1, 0))
        this.trailIndex = 0

        this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
        this.renderer.outputColorSpace = LinearSRGBColorSpace // colours are authored in display space
        this.renderer.autoClear = false
        this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6)

        this.ramp = new Ramp()
        this.ground = new DataTexture(paletteTable('rise'), 256, 1, RGBAFormat)
        this.ground.minFilter = this.ground.magFilter = LinearFilter
        this.ground.needsUpdate = true
        this.target2d = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false })
        this.shared = {
            uRamp: { value: this.ramp.texture },
            uPaper: { value: 0 },
            uHorizon: { value: 0 },
            uWarmth: { value: .45 },
            uWind: { value: .2 },
            uHaze: { value: .4 },
            uCloud: { value: 0 },
            uTime: { value: 0 },
            uDrift: { value: 0 },
            uPointer: { value: this.pointer },
            uTrail: { value: this.trail },
            uResolution: { value: new Vector2(1, 1) },
            uFloor: { value: .021 }, // the ground covers the foot, not the shadow
            uRooted: { value: 1 },
            uScene: { value: this.target2d.texture }
        }
        this.lit = { value: 0 }
        this.focus = new Vector2(.5, .5)
        this.glow = { value: 0 }
        this.levelUniform = { value: level }

        this.camera = new PerspectiveCamera(FOV, 1, .1, 50)
        this.camera.position.z = DISTANCE
        this.stage = new Scene()
        this.back = this.screen(groundFrag, { ...this.shared, uGround: { value: this.ground }, uLevel: this.levelUniform, uGlow: this.glow, uFocus: { value: this.focus } })
        this.copy = this.screen(copyFrag, { uScene: { value: this.target2d.texture }, uTime: this.shared.uTime })

        this.heads = heads.map((head) => {
            const group = new Group()
            this.stage.add(group)
            return { ...head, group, toHead: new Matrix4(), heat: { value: 0 }, ratio: .64 }
        })
        this.resize()
        this.events(onLost)
    }

    screen(fragmentShader, uniforms) {
        const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: screenVert, fragmentShader, uniforms, depthTest: false, depthWrite: false }))
        mesh.frustumCulled = false
        const scene = new Scene()
        scene.add(mesh)
        return scene
    }

    // Each head is fetched once, the first time it comes near.
    load(index) {
        const head = this.heads[index]
        if (!head) return null
        const url = head.small && window.innerWidth < 768 ? head.small : head.url
        head.loading ||= loadHead(url, {
            ...this.shared,
            uHeat: head.heat,
            uIso: { value: head.pending ? 1 : 0 },
            uToHead: { value: head.toHead }
        }).then((loaded) => {
            if (this.gone) return loaded.dispose()
            head.model = loaded
            head.ratio = loaded.ratio
            head.group.add(loaded.group)
            this.place()
            if (this.reduced || !this.playing) this.render()
        })
        return head.loading
    }

    // The heat comes up and the face with it.
    enter(duration = 2.6) {
        if (this.reduced) {
            this.lit.value = 1
            return this.settle()
        }
        gsap.to(this.lit, { value: 1, duration, ease: 'power2.out' })
    }

    show(index) {
        this.active = Math.min(this.heads.length - 1, Math.max(0, index))
        const near = [this.active, this.active + 1, this.active - 1].map((i) => this.load(i))
        near.forEach((loading) => loading?.catch(() => {})) // a missing neighbour leaves its place empty
        if (this.reduced) {
            this.at = this.active
            this.settle()
        } else gsap.to(this, { at: this.active, duration: 1.4, ease: 'expo.out', overwrite: 'auto' })
        return near[0]
    }

    // From one profile (-1) to the other (1).
    turn(side) {
        this.heading = side * PROFILE
        if (this.reduced) this.settle()
    }

    /**
     * The air, from /climate.json. Temperature warms the stone, the sun lifts the heat of
     * the ground, wind moves it, humidity widens the glow. The ground stays night.
     */
    climate(air) {
        const { uHorizon, uWarmth, uWind, uHaze, uCloud } = this.shared
        const to = [[uHorizon, air.horizon], [uWarmth, air.warmth], [uWind, air.wind], [uHaze, air.haze], [uCloud, air.cloud],
            [this.levelUniform, this.level + air.day * .05 + (air.warmth - .45) * .1]]
        to.forEach(([uniform, value]) => {
            if (this.reduced) uniform.value = value
            else gsap.to(uniform, { value, duration: 1.8, ease: 'power2.inOut', overwrite: true })
        })
        if (this.reduced) this.settle()
    }

    events(onLost) {
        this.resizer = new ResizeObserver(() => {
            this.resize()
            if (!this.playing) this.render()
        })
        this.resizer.observe(this.host)

        this.onMove = (e) => {
            const box = this.canvas.getBoundingClientRect()
            const x = (e.clientX - box.left) / box.width
            const y = 1 - (e.clientY - box.top) / box.height
            this.target.set(x * 2 - 1, y * 2 - 1)
            this.lastMove = performance.now()
            this.cursor = { x: e.clientX - box.left, y: e.clientY - box.top }
            const last = this.trail[(this.trailIndex + TRAIL - 1) % TRAIL]
            if (Math.hypot((x - last.x) * box.width, (y - last.y) * box.height) < 14) return
            this.trail[this.trailIndex].set(x, y, .85)
            this.trailIndex = (this.trailIndex + 1) % TRAIL
        }
        this.onLeave = () => { this.lastMove = 0 }
        if (!this.reduced) {
            this.host.addEventListener('pointermove', this.onMove, { passive: true })
            this.host.addEventListener('pointerleave', this.onLeave)
        }
        this.onVisibility = () => (document.hidden ? this.halt() : this.playing && this.run())
        document.addEventListener('visibilitychange', this.onVisibility)
        this.onLost = (e) => {
            e.preventDefault()
            this.pause()
            if (!this.gone) onLost?.()
        }
        this.canvas.addEventListener('webglcontextlost', this.onLost)
    }

    resize() {
        this.width = Math.max(1, this.canvas.clientWidth)
        this.height = Math.max(1, this.canvas.clientHeight)
        this.renderer.setPixelRatio(this.pixelRatio)
        this.renderer.setSize(this.width, this.height, false)
        const w = Math.round(this.width * this.pixelRatio)
        const h = Math.round(this.height * this.pixelRatio)
        this.shared.uResolution.value.set(w, h)
        this.target2d.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1))
        this.camera.aspect = this.width / this.height
        this.camera.updateProjectionMatrix()
        this.place()
    }

    place() {
        const aspect = this.camera.aspect
        this.frame = aspect < .95 ? this.frames.tall : this.frames.wide
        this.focus.set(.5 + this.frame.x, .5 + this.frame.y + this.frame.tall * .1)
        this.heads.forEach((head) => {
            head.tall = VISIBLE * Math.min(this.frame.tall, (this.frame.wide * aspect) / head.ratio)
            head.group.scale.setScalar(head.tall)
        })
        this.arrange()
    }

    // The row of heads, seen from the one in front.
    arrange() {
        const gap = VISIBLE * Math.min(this.frame.tall * .62, this.frame.wide * this.camera.aspect * .95)
        this.heads.forEach((head, i) => {
            const away = i - this.at
            const near = Math.max(0, 1 - Math.abs(away))
            const side = Math.sign(away) * (1 - near)
            head.group.visible = !!head.model && Math.abs(away) < 2.6
            head.group.position.set(this.frame.x * VISIBLE * this.camera.aspect + away * gap, this.frame.y * VISIBLE, -(1 - near) * 2.4)
            head.group.rotation.y = mix(-side * .95, this.heading + this.pointer.x * .42, near)
            head.group.rotation.x = -this.pointer.y * .12 * near
            head.heat.value = this.lit.value * mix(.5, 1, near)
        })
        this.glow.value = this.lit.value * mix(.06, .18, this.shared.uHaze.value)
    }

    play() {
        if (this.playing) return
        this.playing = true
        if (!document.hidden) this.run()
    }

    pause() {
        this.playing = false
        this.halt()
    }

    run() {
        this.halt()
        this.last = performance.now()
        this.raf = requestAnimationFrame((now) => this.loop(now))
    }

    halt() {
        cancelAnimationFrame(this.raf)
    }

    loop(now) {
        this.raf = requestAnimationFrame((t) => this.loop(t))
        const delta = Math.min(.05, Math.max(0, (now - this.last) / 1000))
        this.adapt(now - this.last)
        this.last = now
        this.time += delta
        this.update(delta)
        this.render()
    }

    // Trade resolution for frame rate on slow devices.
    adapt(ms) {
        if (++this.frameCount < 40) return
        this.slow = ms > 24 ? this.slow + 1 : Math.max(0, this.slow - 1)
        if (this.slow < 30 || this.pixelRatio <= .75) return
        this.pixelRatio = Math.max(.75, this.pixelRatio - .25)
        this.slow = 0
        this.resize()
    }

    update(delta) {
        const ease = 1 - Math.exp(-delta * 3.2)
        const idle = !this.lastMove || performance.now() - this.lastMove > 3500
        const goalX = idle ? Math.sin(this.time * .34) * .55 : this.target.x
        const goalY = idle ? Math.sin(this.time * .27 + 1) * .25 : this.target.y
        this.pointer.x += (goalX - this.pointer.x) * ease
        this.pointer.y += (goalY - this.pointer.y) * ease
        this.trail.forEach((point) => { point.z *= Math.exp(-delta * 1.15) })
        this.shared.uDrift.value += delta * (.05 + this.shared.uWind.value * .3)
        this.arrange()
        this.onFrame(idle ? null : this.cursor)
    }

    // One still picture, for reduced motion.
    settle() {
        this.arrange()
        this.render()
    }

    render() {
        if (this.gone) return
        const { renderer, camera } = this
        this.shared.uTime.value = this.time
        this.heads.forEach((head) => {
            head.group.updateMatrixWorld()
            head.toHead.copy(head.group.matrixWorld).invert()
        })
        // The ground reads the same uv at any size; only the trail needs the real ratio.
        renderer.setRenderTarget(this.target2d)
        renderer.render(this.back, camera)
        renderer.setRenderTarget(null)
        renderer.clear()
        renderer.render(this.copy, camera)
        renderer.clearDepth()
        renderer.render(this.stage, camera)
    }

    dispose() {
        this.pause()
        this.gone = true
        gsap.killTweensOf([this, this.lit, this.levelUniform, ...Object.values(this.shared)])
        this.resizer.disconnect()
        document.removeEventListener('visibilitychange', this.onVisibility)
        this.host.removeEventListener('pointermove', this.onMove)
        this.host.removeEventListener('pointerleave', this.onLeave)
        this.heads.forEach((head) => head.model?.dispose())
        ;[this.back, this.copy].forEach((scene) => scene.children.forEach((mesh) => { mesh.geometry.dispose(); mesh.material.dispose() }))
        this.target2d.dispose()
        this.ground.dispose()
        this.ramp.texture.dispose()
        this.renderer.dispose()
        this.renderer.forceContextLoss()
    }
}
