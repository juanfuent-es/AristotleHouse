import { Controller } from '@hotwired/stimulus'
import Climate from '../climate'
import { gsap, reducedMotion } from '../lib/motion'

// The entrance of Home in three beats (docs/exploration.md, 9.0). The first two need no
// JavaScript: the heat rises (SVG) and the name stands on it. The third is here: when the
// bust is ready, the name flies up to its place in the header and leaves the room to him.
// Once per session; after that Home opens on the face.
//
// It also keeps the reading of Dubai (hour, temperature) and hands its air to the bust.
const SEEN = 'ah:entrance'

export default class extends Controller {
    static targets = ['mark', 'ink', 'bone', 'ground', 'clock', 'temperature', 'weather']

    connect() {
        this.finish = this.finish.bind(this)
        document.addEventListener('turbo:before-cache', this.finish)
        this.formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' })
        this.climate = new Climate((reading, live) => this.read(reading, live))
        if (reducedMotion() || this.seen()) this.finish()
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.finish)
        this.finish()
        this.climate.stop()
        clearInterval(this.ticking)
    }

    seen() {
        try {
            return sessionStorage.getItem(SEEN) === '1'
        } catch {
            return false
        }
    }

    // The bust is here: from now on his ground is the background.
    face() {
        gsap.delayedCall(1.2, () => { if (this.hasGroundTarget) this.groundTarget.setAttribute('hidden', '') })
        this.leave()
    }

    // No WebGL: the still face takes the same place.
    still() {
        this.leave()
    }

    leave() {
        try { sessionStorage.setItem(SEEN, '1') } catch { /* private window: it plays again */ }
        const home = document.querySelector('[data-site-mark] img')
        if (this.finished || !home || window.scrollY > 80) return this.finish()
        const from = this.markTarget.getBoundingClientRect()
        const to = home.getBoundingClientRect()
        this.flight = gsap.timeline({ delay: 0.5, onComplete: this.finish })
            .to(this.markTarget, {
                x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width,
                transformOrigin: '0 0', duration: 1.5, ease: 'expo.inOut'
            })
            .to(this.boneTarget, { opacity: 1, duration: 0.4, ease: 'none' }, 0.5)
            .to(this.inkTarget, { opacity: 0, duration: 0.4, ease: 'none' }, 0.5)
    }

    finish() {
        this.finished = true
        this.flight?.kill()
        this.markTarget.setAttribute('data-gone', '')
        gsap.set([this.markTarget, this.boneTarget, this.inkTarget], { clearProps: 'all' })
        document.body.removeAttribute('data-entering')
    }

    read({ clock, weather, drive }, live) {
        clearInterval(this.ticking)
        const tick = () => { this.clockTarget.textContent = live ? this.formatter.format(new Date()) : clock }
        tick()
        if (live) this.ticking = setInterval(tick, 10000)
        this.weatherTarget.hidden = !weather
        if (weather) this.temperatureTarget.textContent = `${Math.round(weather.temperature)}°C`
        this.dispatch('air', { detail: drive })
    }
}
