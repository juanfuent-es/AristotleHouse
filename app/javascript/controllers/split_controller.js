import { Controller } from '@hotwired/stimulus'
import { gsap, SplitText, EASE, reducedMotion } from '../lib/motion'

// Headlines rise into place line by line, like heat, when they enter the screen. Once.
// Without JavaScript, or with reduced motion, the text simply stands.
export default class extends Controller {
    static values = { delay: { type: Number, default: 0 } }

    connect() {
        if (reducedMotion()) return
        this.revert = this.revert.bind(this)
        document.addEventListener('turbo:before-cache', this.revert)
        this.element.setAttribute('data-splitting', '')
        document.fonts.ready.then(() => {
            if (!this.element.isConnected) return
            const seen = this.element.getBoundingClientRect().top < window.innerHeight
            this.split = SplitText.create(this.element, {
                type: 'lines',
                mask: 'lines',
                autoSplit: true,
                onSplit: (self) => {
                    // Display type sits on a 0.92 line: give each mask room for descenders without moving the layout.
                    // Only the vertical axis is masked, so a long word may still run past its column.
                    self.masks?.forEach((mask) => {
                        mask.classList.add('pb-[0.2em]', '-mb-[0.2em]')
                        mask.style.overflowX = 'visible'
                    })
                    return gsap.from(self.lines, {
                        yPercent: 110,
                        duration: 1.1,
                        ease: EASE,
                        stagger: 0.08,
                        delay: this.delayValue,
                        // what the page opens with does not wait for a scroll
                        scrollTrigger: seen ? null : { trigger: this.element, start: 'top 88%', once: true }
                    })
                }
            })
            this.element.removeAttribute('data-splitting')
        })
    }

    disconnect() {
        this.revert()
        document.removeEventListener('turbo:before-cache', this.revert)
    }

    revert() {
        this.split?.revert()
        this.split = null
        this.element.removeAttribute('data-splitting')
    }
}
