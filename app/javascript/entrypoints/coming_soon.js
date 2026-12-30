import Credits from '../components/credits'
import Foil from '../components/foil'
import Climate from '../climate'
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
const ui = new Interface(root, { reduced, onTurn: (view) => scene?.turn(view) })
let scene

// The server already wrote the hour and the air: the screen never waits for /climate.json,
// which only keeps them up to date.
const reading = JSON.parse(root.dataset.reading)
let air = reading.drive
ui.climate(reading, !new URLSearchParams(location.search).has('at'))

const climate = new Climate((reading, live) => {
    ui.climate(reading, live)
    air = reading.drive
    scene?.climate(air)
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
    const { default: HoldingScene } = await import('../scene')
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
    scene.turn(ui.view, true)
    scene.climate(air, 0) // it comes in already at the hour of Dubai
    root.classList.add('is-live')
    scene.start()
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
