import { Controller } from '@hotwired/stimulus'
import { gsap, reducedMotion } from '../lib/motion'
import drawType from '../heat/type'

// A heat program over a section (thermal, isotherm or rise). The <img> inside stays as
// the picture without JavaScript, without WebGL or before the program loads; the canvas
// fades in over it once the first frame is drawn. Three.js loads only when needed.
//
//   data-heat-program-value   thermal | isotherm | rise
//   data-heat-params-value    uniforms to override, as JSON
//   data-heat-intro-value     sweep (the line crosses in) | rise (the heat climbs in)
//   data-heat-scroll-value    true: the heat level follows the scroll (rise)
//   data-heat-scrub-value     { uniform: [from, to] }: moves with a pinned scene (scene:progress->heat#scrub)
//   data-heat-wander-value    true: left alone, the heat passes over the picture by itself
//   data-heat-text-value      type as the image, `|` for a new line (heat/type.js)
//
// A <video data-heat-target="video"> is read frame by frame. Browsers allow few WebGL
// canvases at once, so a program far from the screen gives its own back.
export default class extends Controller {
    static targets = ['canvas', 'image', 'video']
    static values = {
        program: String,
        params: Object,
        palette: String,
        focus: { type: Array, default: [0.5, 0.5] },
        follow: Boolean,
        intro: String,
        scroll: Boolean,
        scrub: Object,
        wander: Boolean,
        text: String,
        ratio: { type: Number, default: 1.5 }
    }

    connect() {
        // Turbo's cached copy of the page must show the picture, not an empty canvas.
        this.uncache = () => this.canvasTarget.removeAttribute('data-ready')
        document.addEventListener('turbo:before-cache', this.uncache)
        this.reduced = reducedMotion()
        this.observer = new IntersectionObserver(([entry]) => this.visible(entry.isIntersecting), { rootMargin: '200px 0px' })
        this.observer.observe(this.element)
        this.far = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) this.release() }, { rootMargin: '150% 0px' })
        this.far.observe(this.element)
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.uncache)
        this.observer?.disconnect()
        this.far?.disconnect()
        this.release()
    }

    // A canvas that lost its context cannot get another: a fresh one takes its place.
    release() {
        if (!this.stage) return
        this.tweens?.forEach((tween) => tween.scrollTrigger?.kill() || tween.kill())
        this.tweens = null
        this.stage.dispose()
        this.stage = null
        this.canvasTarget.removeAttribute('data-ready')
        this.canvasTarget.replaceWith(this.canvasTarget.cloneNode())
        this.introValue = '' // it comes in only once
    }

    async visible(on) {
        this.onScreen = on
        if (on && !this.stage && !this.loading) {
            this.loading = true
            await this.start().finally(() => { this.loading = false })
        }
        if (!this.stage) return
        if (this.onScreen && !this.reduced) this.stage.play()
        else this.stage.pause()
    }

    async start() {
        const [{ default: HeatStage, detachedImage }, image] = await Promise.all([import('../heat/stage'), this.loadImage()])
        if (!this.element.isConnected) return
        const source = await this.source(image, detachedImage)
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
                follow: this.followValue && !this.reduced,
                wander: this.wanderValue && !this.reduced
            })
        } catch (error) {
            return // no WebGL: the image stays
        }
        if (this.hasScrubValue) this.move(this.reduced ? .5 : this.progress || 0)
        this.stage.render()
        this.canvasTarget.setAttribute('data-ready', '')
        if (!this.reduced) this.animate()
        if (this.onScreen && !this.reduced) this.stage.play()
    }

    async source(image, detachedImage) {
        if (this.textValue) return drawType({ text: this.textValue, stage: this.canvasTarget, align: 'left', size: .62 })
        if (this.hasVideoTarget) {
            const video = this.videoTarget
            if (video.readyState < 2) await new Promise((ready) => { video.onloadeddata = video.onerror = ready })
            if (video.videoWidth) return video
        }
        return image && detachedImage(image).catch(() => null)
    }

    // From the scene around it: 0 as the stage stops, 1 as it lets go.
    scrub({ detail }) {
        this.progress = detail.progress
        if (this.stage && !this.reduced) this.move(detail.progress)
    }

    move(progress) {
        const t = Math.min(1, Math.max(0, (progress - .08) / .74))
        Object.entries(this.scrubValue).forEach(([key, [from, to]]) => this.stage.set(key, from + (to - from) * t))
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
