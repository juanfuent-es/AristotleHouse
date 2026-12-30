import { Controller } from '@hotwired/stimulus'
import { gsap } from '../lib/motion'
import { PROGRAMS } from '../heat/programs'
import { PALETTES } from '../heat/palettes'
import drawType from '../heat/type'
import thermalSource from '../heat/glsl/thermal.frag.glsl?raw'
import isothermSource from '../heat/glsl/isotherm.frag.glsl?raw'
import riseSource from '../heat/glsl/rise.frag.glsl?raw'
import trailSource from '../heat/glsl/trail.frag.glsl?raw'
import commonSource from '../heat/glsl/common.glsl?raw'

const SOURCES = { thermal: thermalSource, isotherm: isothermSource, rise: riseSource, trail: trailSource, common: commonSource }

// Dubai's hour decides the ground, as on the holding screen: night, dusk or day.
const MODES = {
    night: { palette: 'rise', uLevel: 1, uHorizon: 0 },
    dusk: { palette: 'rise', uLevel: 0.82, uHorizon: 0.34 },
    day: { palette: 'lday', uLevel: 1.15, uHorizon: 0 }
}
const dubaiHour = () => Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Dubai' }).format(new Date()))
const liveMode = () => {
    const hour = dubaiHour()
    if ((hour >= 5 && hour < 7) || (hour >= 17 && hour < 19)) return 'dusk'
    return hour >= 7 && hour < 17 ? 'day' : 'night'
}

// Playground: one heat program, live, with every uniform on a dat.GUI panel, the image
// or the text it reads, and its GLSL next to it. "Copy settings" gives the JSON the site's
// heat controller takes as data-heat-params-value.
export default class extends Controller {
    static targets = ['canvas', 'image', 'gui', 'code', 'status']
    static values = {
        program: String,
        source: { type: String, default: 'image' }, // image | type
        images: { type: Array, default: [] },
        text: { type: String, default: 'Felt first.' },
        follow: Boolean,
        modes: Boolean
    }

    async connect() {
        this.uncache = () => this.canvasTarget.removeAttribute('data-ready')
        document.addEventListener('turbo:before-cache', this.uncache)
        this.state = { palette: PROGRAMS[this.programValue].palette, image: this.imagesValue[0]?.name, text: this.textValue, size: 0.5, halo: 24, mode: 'live' }
        let image = null
        if (this.sourceValue === 'type') image = await this.drawType()
        const { default: HeatStage, detachedImage } = await import('../heat/stage')
        if (this.sourceValue !== 'type' && this.hasImageTarget) image = await detachedImage(this.imageTarget).catch(() => null)
        if (!this.element.isConnected) return
        try {
            this.stage = new HeatStage({ canvas: this.canvasTarget, host: this.canvasTarget, program: this.programValue, image, pixelRatio: 2, follow: this.followValue })
        } catch (error) {
            if (this.hasStatusTarget) this.statusTarget.textContent = 'WebGL is off in this browser.'
            return
        }
        this.canvasTarget.setAttribute('data-ready', '')
        this.observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? this.stage.play() : this.stage.pause()))
        this.observer.observe(this.canvasTarget)
        if (this.modesValue) this.applyMode()
        this.buildGui()
        this.showCode(this.programValue)
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.uncache)
        this.canvasTarget.removeAttribute('data-ready')
        this.observer?.disconnect()
        this.gui?.destroy()
        this.stage?.dispose()
        this.stage = null
    }

    async buildGui() {
        const dat = await import('dat.gui')
        const gui = new dat.GUI({ autoPlace: false, width: 280 })
        this.gui = gui
        this.guiTarget.appendChild(gui.domElement)
        const definition = PROGRAMS[this.programValue]
        const params = Object.fromEntries(Object.keys(definition.params).map((key) => [key, this.stage.get(key)]))
        this.params = params
        const controllers = {}

        if (this.modesValue) {
            gui.add(this.state, 'mode', ['live', 'night', 'dusk', 'day']).name('Time (Dubai)').onChange(() => {
                this.applyMode(true)
                Object.values(controllers).forEach((c) => c.updateDisplay())
                paletteController.updateDisplay()
            })
        }
        const paletteController = gui.add(this.state, 'palette', Object.keys(PALETTES)).name('Palette').onChange((name) => this.stage.setPalette(name))
        if (this.sourceValue === 'image' && this.imagesValue.length > 1) {
            gui.add(this.state, 'image', this.imagesValue.map((image) => image.name)).name('Image').onChange((name) => this.swapImage(name))
        }
        if (this.sourceValue === 'type') {
            const type = gui.addFolder('Type')
            type.add(this.state, 'text').name('Text').onFinishChange(() => this.redrawType())
            type.add(this.state, 'size', 0.15, 0.9, 0.01).name('Size').onChange(() => this.redrawType())
            type.add(this.state, 'halo', 0, 80, 1).name('Heat halo').onChange(() => this.redrawType())
            type.open()
        }
        if (this.followValue) gui.add(this.stage.follow, 'enabled').name('Line follows pointer')

        const uniforms = gui.addFolder('Uniforms')
        for (const [key, spec] of Object.entries(definition.params)) {
            controllers[key] = uniforms.add(params, key, spec.min, spec.max, spec.step).name(spec.label).onChange((value) => this.stage.set(key, value))
        }
        uniforms.open()
        this.controllers = controllers

        const actions = {
            replay: () => this.replay(),
            reset: () => {
                for (const [key, spec] of Object.entries(definition.params)) { params[key] = spec.value; this.stage.set(key, spec.value) }
                Object.values(controllers).forEach((c) => c.updateDisplay())
            },
            copy: () => {
                const json = JSON.stringify({ ...params, palette: this.state.palette })
                navigator.clipboard?.writeText(json)
                if (this.hasStatusTarget) this.statusTarget.textContent = 'Copied: ' + json
            }
        }
        gui.add(actions, 'replay').name('Replay intro')
        gui.add(actions, 'reset').name('Reset')
        gui.add(actions, 'copy').name('Copy settings')
        this.syncFrame = () => controllers.uSplit?.updateDisplay()
        this.stage.onFrame = () => {
            if (params.uSplit !== undefined) params.uSplit = this.stage.get('uSplit')
            if (this.stage.follow.enabled && this.frameCount++ % 6 === 0) this.syncFrame()
        }
        this.frameCount = 0
    }

    applyMode(fromGui = false) {
        const name = this.state.mode === 'live' ? liveMode() : this.state.mode
        const mode = MODES[name]
        this.state.palette = mode.palette
        this.stage.setPalette(mode.palette)
        for (const key of ['uLevel', 'uHorizon']) {
            this.stage.set(key, mode[key])
            if (this.params) this.params[key] = mode[key]
        }
        if (this.hasStatusTarget) this.statusTarget.textContent = `Dubai ${dubaiHour()}:00 · ${name}${fromGui ? '' : ' (live)'}`
    }

    replay() {
        const u = this.stage.uniforms
        if (u.uSplit) {
            const follow = this.stage.follow.enabled
            this.stage.follow.enabled = false
            gsap.fromTo(u.uSplit, { value: 1.04 }, { value: 0.5, duration: 2.4, ease: 'expo.inOut', onComplete: () => { this.stage.follow.enabled = follow } })
        }
        if (u.uLevel) gsap.fromTo(u.uLevel, { value: 0.05 }, { value: this.params?.uLevel ?? 1, duration: 2.6, ease: 'expo.out' })
    }

    swapImage(name) {
        const entry = this.imagesValue.find((image) => image.name === name)
        if (!entry) return
        const image = new Image()
        image.src = entry.src
        image.decode().then(() => {
            this.stage.setImage(image)
            if (entry.focus) this.stage.setFocus(...entry.focus)
        })
    }

    async drawType() {
        this.typeCanvas = await drawType({ ...this.state, stage: this.canvasTarget, canvas: this.typeCanvas })
        return this.typeCanvas
    }

    async redrawType() {
        await this.drawType()
        this.stage.setImage(this.typeCanvas)
    }

    pick(event) {
        this.showCode(event.params.source)
    }

    showCode(name) {
        if (!this.hasCodeTarget) return
        this.codeTarget.textContent = SOURCES[name] || ''
        this.element.querySelectorAll('[data-lab-source-param]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.labSourceParam === name))
        })
    }
}
