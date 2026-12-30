/**
 * The quiet layer of the holding screen: Dubai (hour, air), the sight, and the three ideas
 * that turn the bust. They pass on their own until somebody chooses one.
 * @author JuanFuent.es
 */
const STAY = 9000 // ms with each idea

export default class Interface {
    constructor(root, { reduced, onTurn }) {
        this.onTurn = onTurn
        this.root = root
        this.parts = {}
        root.querySelectorAll('[data-ui]').forEach((el) => { this.parts[el.dataset.ui] = el })
        this.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced
        this.formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' })
        this.views = [...root.querySelectorAll('[data-view]')]
        this.ideas = [...root.querySelectorAll('[data-idea]')]
        this.views.forEach((button) => button.addEventListener('click', () => {
            clearInterval(this.passing)
            this.turn(button.dataset.view)
        }))
        if (!reduced) this.passing = setInterval(() => this.next(), STAY)
    }

    get view() {
        return this.views.find((button) => button.getAttribute('aria-pressed') === 'true').dataset.view
    }

    // Nothing moves on while somebody is reading or choosing.
    next() {
        if (document.hidden || this.root.querySelector('[data-ideas]:hover, [data-view]:hover, [data-view]:focus-visible')) return
        const index = this.views.findIndex((button) => button.dataset.view === this.view)
        this.turn(this.views[(index + 1) % this.views.length].dataset.view)
    }

    turn(view) {
        this.views.forEach((button) => button.setAttribute('aria-pressed', button.dataset.view === view))
        this.ideas.forEach((idea) => idea.toggleAttribute('data-current', idea.dataset.idea === view))
        this.onTurn(view)
    }

    text(name, value) {
        if (this.parts[name].textContent !== value) this.parts[name].textContent = value
    }

    climate({ clock, weather }, live) {
        clearInterval(this.ticking)
        const tick = () => this.text('clock', live ? this.formatter.format(new Date()) : clock)
        tick()
        if (live) this.ticking = setInterval(tick, 10000)
        this.root.classList.toggle('has-weather', !!weather)
        if (!weather) return
        this.text('temperature', `${Math.round(weather.temperature)}°C`)
        this.text('humidity', `${Math.round(weather.humidity)}%`)
        this.text('wind', `${weather.wind.toFixed(1)} m/s`)
    }

    paper(day) {
        document.documentElement.classList.toggle('day', day)
        document.documentElement.classList.toggle('night', !day)
        document.querySelector('meta[name=theme-color]')?.setAttribute('content', day ? '#F2EFE8' : '#0B0A0F')
    }

    // A small sight follows the pointer, a little late.
    frame(cursor) {
        if (!this.fine) return
        const { sight } = this.parts
        sight.classList.toggle('is-on', !!cursor)
        if (!cursor) {
            this.position = null
            return
        }
        this.position ||= { ...cursor }
        this.position.x += (cursor.x - this.position.x) * .2
        this.position.y += (cursor.y - this.position.y) * .2
        sight.style.transform = `translate3d(${this.position.x.toFixed(1)}px, ${this.position.y.toFixed(1)}px, 0)`
    }
}
