import { Controller } from '@hotwired/stimulus'
import { gsap, reducedMotion } from '../lib/motion'

// A heat program over a section (thermal, isotherm or rise). The <img> inside stays as
// the picture without JavaScript, without WebGL or before the program loads; the canvas
// fades in over it once the first frame is drawn. Three.js loads only when needed.
//
//   data-heat-program-value   thermal | isotherm | rise
//   data-heat-params-value    uniforms to override, as JSON
//   data-heat-intro-value     sweep (the line crosses in) | rise (the heat climbs in)
//   data-heat-scroll-value    true: the heat level follows the scroll (rise)
export default class extends Controller {
    static targets = ['canvas', 'image']
    static values = {
        program: String,
        params: Object,
        palette: String,
        focus: { type: Array, default: [0.5, 0.5] },
        follow: Boolean,
        intro: String,
        scroll: Boolean,
        ratio: { type: Number, default: 1.5 }
    }

    connect() {
        // Turbo's cached copy of the page must show the picture, not an empty canvas.
        this.uncache = () => this.canvasTarget.removeAttribute('data-ready')
        document.addEventListener('turbo:before-cache', this.uncache)
        this.reduced = reducedMotion()
        this.observer = new IntersectionObserver(([entry]) => this.visible(entry.isIntersecting), { rootMargin: '200px 0px' })
        this.observer.observe(this.element)
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.uncache)
        this.observer?.disconnect()
        this.tweens?.forEach((tween) => tween.scrollTrigger?.kill() || tween.kill())
        this.stage?.dispose()
        this.stage = null
        this.canvasTarget.removeAttribute('data-ready')
    }

    async visible(on) {
        this.onScreen = on
        if (on && !this.stage && !this.loading) await this.start()
        if (!this.stage) return
        if (this.onScreen && !this.reduced) this.stage.play()
        else this.stage.pause()
    }

    async start() {
        this.loading = true
        const [{ default: HeatStage, detachedImage }, image] = await Promise.all([import('../heat/stage'), this.loadImage()])
        if (!this.element.isConnected) return
        const source = image && await detachedImage(image).catch(() => null)
        if (!this.element.isConnected) return
        try {
            this.stage = new HeatStage({
                canvas: this.canvasTarget,
                host: this.element,
                program: this.programValue,
                image: source,
                params: this.paramsValue,
                palette: this.paletteValue || undefined,
                focus: this.focusValue,
                pixelRatio: this.ratioValue,
                follow: this.followValue && !this.reduced
            })
        } catch (error) {
            return // no WebGL: the image stays
        }
        this.stage.render()
        this.canvasTarget.setAttribute('data-ready', '')
        if (!this.reduced) this.animate()
        if (this.onScreen && !this.reduced) this.stage.play()
    }

    loadImage() {
        if (!this.hasImageTarget) return null
        const image = this.imageTarget
        image.loading = 'eager'
        return (image.complete && image.naturalWidth ? Promise.resolve() : image.decode()).then(() => image).catch(() => null)
    }

    animate() {
        const u = this.stage.uniforms
        this.tweens = []
        if (this.introValue === 'sweep' && u.uSplit) {
            const follow = this.stage.follow.enabled
            const rest = u.uSplit.value
            this.stage.follow.rest = rest
            this.stage.follow.enabled = false
            this.tweens.push(gsap.fromTo(u.uSplit, { value: 1.04 }, {
                value: rest, duration: 2.4, ease: 'expo.inOut', delay: 0.2,
                onComplete: () => { this.stage && (this.stage.follow.enabled = follow) }
            }))
        }
        if (this.introValue === 'rise' && u.uLevel) {
            this.tweens.push(gsap.fromTo(u.uLevel, { value: 0.05 }, { value: u.uLevel.value, duration: 2.6, ease: 'expo.out', delay: 0.1 }))
        }
        if (this.scrollValue && u.uLevel) {
            this.tweens.push(gsap.fromTo(u.uLevel, { value: 0.1 }, {
                value: u.uLevel.value, ease: 'none',
                scrollTrigger: { trigger: this.element, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 }
            }))
        }
    }
}
