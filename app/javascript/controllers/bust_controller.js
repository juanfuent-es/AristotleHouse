import { Controller } from '@hotwired/stimulus'
import { reducedMotion } from '../lib/motion'

// One bust, or a row of them, over its section. The `still` picture shows only when there
// is no WebGL or the model cannot be read; the canvas fades in with its first frame.
//
//   data-bust-heads-value    [{ url, small, pending }]
//   data-bust-frame-value    entrance | scene | minds | card (scene/bust_stage.js)
//   data-bust-level-value    how high the heat stands
//   data-bust-turns-value    the scroll turns the head from this side to the front
//
// Says `bust:ready` and `bust:failed`; listens to `air`, `scroll` and `select`.
export default class extends Controller {
    static targets = ['canvas', 'still', 'sight', 'option', 'count']
    static values = {
        heads: Array,
        frame: { type: String, default: 'scene' },
        level: { type: Number, default: 1 },
        turns: { type: Number, default: 0 }
    }

    connect() {
        this.index = 0
        this.uncache = () => this.canvasTarget.removeAttribute('data-ready')
        document.addEventListener('turbo:before-cache', this.uncache)
        this.reduced = reducedMotion()
        this.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !this.reduced
        this.observer = new IntersectionObserver(([entry]) => this.visible(entry.isIntersecting), { rootMargin: '300px 0px' })
        this.observer.observe(this.element)
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.uncache)
        this.observer.disconnect()
        this.stage?.dispose()
        this.stage = null
        this.canvasTarget.removeAttribute('data-ready')
    }

    visible(on) {
        this.onScreen = on
        if (on && !this.started) {
            this.started = true
            this.start().catch((error) => this.fail(error))
        }
        this.toggle()
    }

    toggle() {
        if (!this.stage || this.reduced) return
        if (this.onScreen && this.ready) this.stage.play()
        else this.stage.pause()
    }

    async start() {
        const { default: BustStage } = await import('../scene/bust_stage')
        if (!this.element.isConnected) return
        this.stage = new BustStage({
            canvas: this.canvasTarget,
            host: this.element,
            heads: this.headsValue,
            frame: this.frameValue,
            level: this.levelValue,
            reduced: this.reduced,
            onFrame: this.fine && this.hasSightTarget ? (cursor) => this.sight(cursor) : null,
            onLost: () => this.fail()
        })
        this.stage.turn(this.turnsValue * (1 - (this.progress || 0)))
        if (this.lastAir) this.stage.climate(this.lastAir)
        await this.stage.show(this.index)
        if (!this.stage) return
        this.ready = true
        this.stage.render()
        this.canvasTarget.setAttribute('data-ready', '')
        this.stage.enter()
        this.toggle()
        this.dispatch('ready')
    }

    fail(error) {
        if (error) console.warn('Bust:', error)
        this.stage?.dispose()
        this.stage = null
        this.canvasTarget.removeAttribute('data-ready')
        if (this.hasStillTarget) this.stillTarget.hidden = false
        this.dispatch('failed')
    }

    air({ detail }) {
        this.lastAir = detail
        this.stage?.climate(detail)
    }

    // From the scene controller: 0 as the section arrives, 1 as it leaves.
    scroll({ detail }) {
        this.progress = detail.progress
        if (this.turnsValue) this.stage?.turn(this.turnsValue * (1 - Math.min(1, detail.progress * 1.25)))
    }

    select({ params }) {
        this.go(params.index)
    }

    previous() { this.go(this.index - 1) }

    next() { this.go(this.index + 1) }

    go(index) {
        const total = this.headsValue.length
        this.index = (index + total) % total
        this.optionTargets.forEach((option, i) => option.toggleAttribute('data-current', i === this.index))
        if (this.hasCountTarget) this.countTarget.textContent = `${this.index + 1}`.padStart(2, '0')
        this.stage?.show(this.index)
    }

    // A small sight follows the pointer, a little late. The system cursor stays.
    sight(cursor) {
        this.sightTarget.toggleAttribute('data-on', !!cursor)
        if (!cursor) {
            this.position = null
            return
        }
        this.position ||= { ...cursor }
        this.position.x += (cursor.x - this.position.x) * .2
        this.position.y += (cursor.y - this.position.y) * .2
        this.sightTarget.style.transform = `translate3d(${this.position.x.toFixed(1)}px, ${this.position.y.toFixed(1)}px, 0)`
    }
}
