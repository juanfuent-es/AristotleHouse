import { Controller } from '@hotwired/stimulus'
import { gsap, ScrollTrigger, SplitText, reducedMotion } from '../lib/motion'

// A text that warms letter by letter as the reader scrolls: each one goes from cold to hot
// and settles in the colour of the text. Inside a pinned scene it follows the scene;
// anywhere else, its own way up the screen. Without JavaScript the text simply stands.
//
//   data-letters-from-value, data-letters-to-value   the stretch of the scroll it uses
//   data-letters-spectrum-value                      true: the letters settle in the spectrum
// Violet cannot be read on ink, so on night the cold end is lavender.
const COLD = { day: ['#4b2ef5', '#ff4fb4', '#ff7a5c'], night: ['#c7b8ff', '#ff4fb4', '#ff7a5c'] }
const SPECTRUM = ['#4b2ef5', '#c7b8ff', '#ff4fb4', '#ff7a5c', '#ffefc2']
const SPREAD = 9 // letters warming at once

export default class extends Controller {
    static values = { from: { type: Number, default: 0 }, to: { type: Number, default: 0.8 }, spectrum: Boolean }

    connect() {
        if (reducedMotion()) return
        this.revert = this.revert.bind(this)
        this.follow = ({ detail }) => this.set(detail.progress)
        document.addEventListener('turbo:before-cache', this.revert)
        document.fonts.ready.then(() => this.element.isConnected && this.split())
    }

    disconnect() {
        this.revert()
        document.removeEventListener('turbo:before-cache', this.revert)
    }

    split() {
        const colour = getComputedStyle(this.element).color
        this.text = SplitText.create(this.element, { type: 'words,chars' })
        const { chars } = this.text
        const cold = COLD[this.element.closest('[data-theme]')?.dataset.theme === 'day' ? 'day' : 'night']
        const spectrum = gsap.utils.interpolate(SPECTRUM)
        this.paths = chars.map((_, i) => {
            const end = this.spectrumValue ? spectrum(0.12 + 0.88 * (i / Math.max(1, chars.length - 1))) : colour
            return gsap.utils.interpolate([...cold, end])
        })
        this.last = []
        this.scene = this.element.closest('[data-scene-pinned-value="true"]')
        if (this.scene) {
            this.scene.addEventListener('scene:progress', this.follow)
            this.set(this.application.getControllerForElementAndIdentifier(this.scene, 'scene')?.progress || 0)
        } else {
            this.trigger = ScrollTrigger.create({
                trigger: this.element, start: 'top 85%', end: 'bottom 35%',
                onUpdate: ({ progress }) => this.set(progress),
                onRefresh: ({ progress }) => this.set(progress)
            })
        }
    }

    set(progress) {
        if (!this.text) return
        const { chars } = this.text
        const reach = gsap.utils.clamp(0, 1, (progress - this.fromValue) / (this.toValue - this.fromValue)) * (chars.length + SPREAD)
        chars.forEach((char, i) => {
            const t = gsap.utils.clamp(0, 1, (reach - i) / SPREAD)
            if (this.last[i] === t) return
            this.last[i] = t
            char.style.color = this.paths[i](t)
            char.style.opacity = 0.45 + 0.55 * t
        })
    }

    revert() {
        this.trigger?.kill()
        this.scene?.removeEventListener('scene:progress', this.follow)
        this.text?.revert()
        this.text = this.trigger = this.scene = null
    }
}
