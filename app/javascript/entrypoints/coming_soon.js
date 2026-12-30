import Credits from '../components/credits'
import Foil from '../components/foil'
import Climate from '../climate'
import Day from '../holding/day'
import Interface from '../holding/interface'

/**
 * The page works without this file: poster image and real text are in the HTML.
 * WebGL replaces them once the model is ready.
 */
new Credits()
new Foil()

const root = document.querySelector('[data-holding]')
const canvas = root.querySelector('canvas')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const query = new URLSearchParams(location.search)
let scene, follow

const ui = new Interface(root, { reduced })

// The server already wrote the hour and the 24 hours of air: the screen never waits for them.
const reading = JSON.parse(root.dataset.reading)
const day = new Day({
    hours: JSON.parse(root.dataset.hours),
    clock: reading.clock,
    live: !query.has('at'),
    reduced,
    onChange: (reading) => {
        ui.read(reading)
        follow?.(reading)
        scene?.climate(reading.drive)
    }
})
day.tell()

// /climate.json keeps the present up to date; the rest of the day stays as forecast.
new Climate(({ clock, weather }) => {
    if (!weather) return
    const hour = Number(clock.slice(0, 2))
    day.hours[hour] = weather
    day.hours[(hour + 1) % 24] ||= weather
    day.tell()
})

function supported() {
    try {
        return !!document.createElement('canvas').getContext('webgl2')
    } catch {
        return false
    }
}

// Without the scene the poster is a night picture, so the page goes back to night.
function still() {
    root.classList.remove('is-live', 'is-settled')
    root.classList.add('is-still')
    ui.paper(false)
}

async function start() {
    const { default: HoldingScene, EFFECT, GLASS } = await import('../scene')
    const small = window.innerWidth < 768
    const holding = new HoldingScene({
        canvas,
        lines: root.querySelectorAll('[data-glass]'),
        model: small ? canvas.dataset.modelSmall : canvas.dataset.model,
        reduced,
        onFrame: (cursor) => ui.frame(cursor),
        onPaper: (day) => ui.paper(day)
    })
    await holding.load()
    scene = holding
    scene.climate(day.read().drive, true) // it comes in already at the hour of Dubai
    root.classList.add('is-live')
    scene.start()
    if (query.has('gui')) follow = (await import('../holding/panel')).default(day, scene, { EFFECT, GLASS })
    // Once the scene covers the rising ground, the ground stops drawing.
    canvas.addEventListener('transitionend', () => {
        if (root.classList.contains('is-live')) root.classList.add('is-settled')
    }, { once: true })
    canvas.addEventListener('scene:lost', still)
    if (import.meta.env.MODE !== 'production') window.holding = scene
}

if (supported()) start().catch((error) => {
    console.error(error)
    still()
})
