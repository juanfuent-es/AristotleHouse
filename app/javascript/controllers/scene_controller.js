import { Controller } from '@hotwired/stimulus'
import { ScrollTrigger, reducedMotion } from '../lib/motion'

// A scene of The House. Says how far the reader is through it, from 0 to 1, with
// `scene:progress`, so busts, letters, columns and steps can move with the scroll.
//
//   data-scene-pinned-value   true: counts while its sticky stage holds still
//                             false: counts while the section crosses the screen
export default class extends Controller {
    static values = { pinned: Boolean }

    connect() {
        if (reducedMotion()) return // every part stays in its final state
        const tell = ({ progress }) => {
            this.progress = progress
            this.dispatch('progress', { detail: { progress }, bubbles: false })
        }
        this.trigger = ScrollTrigger.create({
            trigger: this.element,
            start: this.pinnedValue ? 'top top' : 'top bottom',
            end: this.pinnedValue ? 'bottom bottom' : 'bottom top',
            onUpdate: tell,
            onRefresh: tell
        })
    }

    disconnect() {
        this.trigger?.kill()
    }
}
