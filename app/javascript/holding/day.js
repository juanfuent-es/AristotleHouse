/**
 * The day in Dubai. It follows the real hour; the panel (/?gui) can take it to another one
 * and hold any part of the weather.
 * @author JuanFuent.es
 */
const FULL = 1440

const clamp = (from, to, value) => Math.min(1, Math.max(0, (value - from) / (to - from)))
const wrap = (minutes) => ((minutes % FULL) + FULL) % FULL
const near = (minutes) => wrap(minutes + FULL / 2) - FULL / 2 // the short way round

export default class Day {
    constructor({ hours, clock, live, reduced, onChange }) {
        this.hours = hours
        this.live = live
        this.reduced = reduced
        this.onChange = onChange
        const [h, m] = clock.split(':').map(Number)
        this.fixed = h * 60 + m
        this.offset = this.goal = 0
        this.held = {} // weather the panel holds
        this.formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        setInterval(() => { if (this.live && !document.hidden) this.tell() }, 10000)
    }

    get now() {
        if (!this.live) return this.fixed
        const [h, m] = this.formatter.format(new Date()).split(':').map(Number)
        return h * 60 + m
    }

    get minutes() {
        return wrap(this.now + this.offset)
    }

    // To an hour of the day, in minutes.
    go(minutes) {
        this.goal = this.offset + near(minutes - this.minutes)
        this.run()
    }

    back() {
        this.offset = near(this.offset)
        this.goal = 0
        this.run()
    }

    hold(weather) {
        this.held = weather
        this.tell()
    }

    run() {
        if (this.reduced) {
            this.offset = this.goal
            return this.tell()
        }
        if (this.running) return
        this.running = true
        let last = performance.now()
        const step = (now) => {
            const k = 1 - Math.exp(-Math.min(.05, Math.max(0, now - last) / 1000) * 5)
            last = now
            this.offset += (this.goal - this.offset) * k
            if (Math.abs(this.goal - this.offset) < .5) {
                this.offset = this.goal
                this.running = false
            } else requestAnimationFrame(step)
            this.tell()
        }
        requestAnimationFrame(step)
    }

    // Between the two hours around it. Nothing is invented: without a forecast there is no weather.
    weather(minutes) {
        const from = this.hours[Math.floor(minutes / 60)]
        const to = this.hours[(Math.floor(minutes / 60) + 1) % 24]
        const known = from && to && Object.fromEntries(Object.keys(from).map((key) => [key, from[key] + (to[key] - from[key]) * ((minutes % 60) / 60)]))
        const held = Object.keys(this.held).length
        return known || held ? { temperature: 27, humidity: 50, wind: 3, cloud: 0, ...known, ...this.held } : null
    }

    // The same reading as Climate#drive (app/models/climate.rb), for any minute.
    read() {
        const minutes = this.minutes
        const weather = this.weather(minutes)
        const away = Math.min(Math.abs(minutes - 360), Math.abs(minutes - 1080))
        return {
            minutes,
            clock: `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`,
            weather,
            drive: {
                day: minutes >= 360 && minutes < 1080 ? 1 : 0,
                horizon: Math.exp(-((away / 40) ** 2)),
                warmth: weather ? clamp(12, 46, weather.temperature) : .45,
                wind: weather ? clamp(0, 12, weather.wind) : .2,
                haze: weather ? clamp(30, 95, weather.humidity) : .4,
                cloud: weather ? clamp(0, 100, weather.cloud) : 0
            }
        }
    }

    tell() {
        this.onChange(this.read())
    }
}
