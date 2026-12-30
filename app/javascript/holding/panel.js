/**
 * /?gui — the hour and the weather of Dubai on a dat.GUI panel, next to what they move.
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

export default function panel(day, scene, effect) {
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

    const colours = gui.addFolder('Colours')
    const tuned = Object.entries(effect).map(([key, { min, max, step, label }]) =>
        colours.add(scene.effect[key], 'value', min, max, step).name(label).onChange(() => { if (scene.reduced) scene.render() }))
    colours.open()

    gui.add({ reset: () => {
        Object.entries(effect).forEach(([key, { value }]) => { scene.effect[key].value = value })
        tuned.forEach((controller) => controller.updateDisplay())
        if (scene.reduced) scene.render()
    } }, 'reset').name('Reset colours')
    const copy = { copy: () => {
        const settings = Object.fromEntries(Object.keys(effect).map((key) => [key, scene.effect[key].value]))
        navigator.clipboard?.writeText(JSON.stringify({ ...state, ...settings }))
    } }
    gui.add(copy, 'copy').name('Copy settings')

    // The sliders follow the day while nobody holds them.
    return ({ minutes, weather }) => {
        state.hour = minutes / 60
        if (weather) Object.assign(state, weather)
        Object.values(controllers).forEach((controller) => { if (!controller.domElement.contains(document.activeElement)) controller.updateDisplay() })
    }
}
