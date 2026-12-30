/**
 * /?gui — the hour and the weather of Dubai, the glass of the name and the colours, on a
 * dat.GUI panel.
 * It opens on the real reading; "Live" goes back to it. "Copy settings" gives the JSON.
 * @author JuanFuent.es
 */
import * as dat from 'dat.gui'

const WEATHER = {
    temperature: [5, 50, .5, 'Temperature °C'],
    humidity: [0, 100, 1, 'Humidity %'],
    wind: [0, 15, .1, 'Wind m/s'],
    cloud: [0, 100, 1, 'Cloud %']
}

export default function panel(day, scene, { EFFECT, GLASS }) {
    const gui = new dat.GUI({ width: 300 })
    const reading = day.read()
    const state = { hour: reading.minutes / 60, ...Object.fromEntries(Object.keys(WEATHER).map((key) => [key, reading.weather?.[key] ?? 0])) }
    const held = {}

    const dubai = gui.addFolder('Dubai')
    const controllers = { hour: dubai.add(state, 'hour', 0, 23.98, .01).name('Hour').onChange((hour) => day.go(hour * 60)) }
    Object.entries(WEATHER).forEach(([key, [min, max, step, label]]) => {
        controllers[key] = dubai.add(state, key, min, max, step).name(label).onChange((value) => {
            held[key] = value
            day.hold({ ...held })
        })
    })
    dubai.add({ live: () => {
        Object.keys(held).forEach((key) => delete held[key])
        day.hold({})
        day.back()
    } }, 'live').name('Live: Dubai now')
    dubai.open()

    // Each folder keeps plain values; the scene turns them into what the shaders read.
    const tuned = {}
    const folder = (name, specs) => {
        const box = gui.addFolder(name)
        const controllers = Object.entries(specs).map(([key, { value, min, max, step, colour, label }]) => {
            tuned[key] = value
            const controller = colour ? box.addColor(tuned, key) : box.add(tuned, key, min, max, step)
            return controller.name(label).onChange((now) => scene.tune(key, now))
        })
        box.add({ reset: () => {
            Object.entries(specs).forEach(([key, { value }]) => {
                tuned[key] = value
                scene.tune(key, value)
            })
            controllers.forEach((controller) => controller.updateDisplay())
        } }, 'reset').name('Reset')
        return box
    }
    folder('Text material', GLASS).open()
    folder('Colours', EFFECT) // closed, to keep the panel short

    gui.add({ copy: () => navigator.clipboard?.writeText(JSON.stringify({ ...state, ...tuned })) }, 'copy').name('Copy settings')

    // The sliders follow the day while nobody holds them.
    return ({ minutes, weather }) => {
        state.hour = minutes / 60
        if (weather) Object.assign(state, weather)
        Object.values(controllers).forEach((controller) => { if (!controller.domElement.contains(document.activeElement)) controller.updateDisplay() })
    }
}
