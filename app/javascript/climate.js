/**
 * Keeps the page in step with the air over Dubai.
 * The server holds the forecast; this only asks for the current reading.
 * @author JuanFuent.es
 */
const EVERY = 5 * 60 * 1000

export default class Climate {
    constructor(onChange) {
        this.onChange = onChange
        // ?at=17:10 opens the page as it will be at that hour in Dubai
        this.at = new URLSearchParams(location.search).get('at')
        this.check()
        this.timer = setInterval(() => { if (!document.hidden) this.check() }, EVERY)
        this.onVisibility = () => {
            if (!document.hidden && Date.now() - this.last > EVERY) this.check()
        }
        document.addEventListener('visibilitychange', this.onVisibility)
    }

    // For pages that Turbo leaves behind.
    stop() {
        this.stopped = true
        clearInterval(this.timer)
        document.removeEventListener('visibilitychange', this.onVisibility)
    }

    // An hour to simulate ("13:00"), or null for the present.
    simulate(at) {
        this.at = at
        return this.check()
    }

    async check() {
        this.last = Date.now()
        const { at } = this
        try {
            const response = await fetch(`/climate.json${at ? `?at=${encodeURIComponent(at)}` : ''}`)
            if (!response.ok) return
            const reading = await response.json()
            if (at === this.at && !this.stopped) this.onChange(reading, !at) // a newer choice wins
        } catch {
            // Offline: the last reading stays.
        }
    }
}
