import { Controller } from '@hotwired/stimulus'
import { gsap } from '../lib/motion'

// The film of a case. Our own file plays under the heat program: on play the reading moves
// aside, the film shows as it was shot and the pointer goes on leaving heat on it. Without a
// file, the Vimeo player takes the stage.
export default class extends Controller {
    static targets = ['video', 'frame', 'controls', 'play', 'label', 'sound', 'seek']
    static values = { embed: String }

    connect() {
        this.stop = this.stop.bind(this)
        document.addEventListener('turbo:before-cache', this.stop)
        if (!this.hasVideoTarget) return
        this.tick = () => { if (this.videoTarget.duration) this.seekTarget.value = 1000 * this.videoTarget.currentTime / this.videoTarget.duration }
        this.videoTarget.addEventListener('timeupdate', this.tick)
        this.observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) this.pause() })
        this.observer.observe(this.element)
    }

    disconnect() {
        document.removeEventListener('turbo:before-cache', this.stop)
        this.observer?.disconnect()
        this.stop()
    }

    get heat() {
        return this.application.getControllerForElementAndIdentifier(this.element, 'heat')
    }

    toggle() {
        if (!this.hasVideoTarget) return this.embed()
        if (this.element.hasAttribute('data-playing')) this.pause()
        else this.play()
    }

    embed() {
        const player = document.createElement('iframe')
        player.src = this.embedValue
        player.title = this.element.querySelector('h2').textContent
        player.allow = 'autoplay; fullscreen; picture-in-picture'
        player.referrerPolicy = 'strict-origin-when-cross-origin'
        player.className = 'size-full'
        this.frameTarget.replaceChildren(player)
        this.frameTarget.hidden = false
        this.controlsTarget.hidden = true
        this.heat?.stage?.pause() // nothing to draw behind the player
        player.focus()
    }

    play() {
        const video = this.videoTarget
        video.muted = false
        this.element.setAttribute('data-playing', '')
        this.soundTarget.hidden = this.seekTarget.hidden = false
        this.labelTarget.textContent = 'Pause'
        this.sound()
        this.part(1.2)
        video.play().catch(() => this.pause())
    }

    pause() {
        if (!this.element.hasAttribute('data-playing')) return
        this.videoTarget.pause()
        this.element.removeAttribute('data-playing')
        this.labelTarget.textContent = 'Play the film'
        this.part(.5)
    }

    // Moves the line between the film and its reading.
    part(line) {
        const stage = this.heat?.stage
        if (!stage) return
        stage.follow.enabled = false
        stage.wander = line > 1
        gsap.to(stage.uniforms.uSplit, { value: line, duration: 1.2, ease: 'expo.inOut', overwrite: true, onComplete: () => { stage.follow.enabled = line < 1 } })
    }

    mute() {
        this.videoTarget.muted = !this.videoTarget.muted
        this.sound()
    }

    sound() {
        this.soundTarget.textContent = this.videoTarget.muted ? 'Sound off' : 'Sound on'
    }

    seek() {
        this.videoTarget.currentTime = this.videoTarget.duration * this.seekTarget.value / 1000
    }

    stop() {
        if (this.hasVideoTarget) return this.pause()
        this.frameTarget.replaceChildren()
        this.frameTarget.hidden = true
        this.controlsTarget.hidden = false
    }
}
