/**
 * The bust in the artist's form, as the site draws it: the saved one, or the file that
 * was just chosen, before it is uploaded.
 * @author JuanFuent.es
 */
export default class BustView {
    constructor(el) {
        this.el = el
        this.canvas = el.querySelector('canvas')
        this.note = el.querySelector('[data-bust-note]')
        this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (el.dataset.bustView) this.show(el.dataset.bustView)
        document.querySelector('input[data-bust-file]')?.addEventListener('change', (e) => this.choose(e.target.files[0]))
    }

    choose(file) {
        if (this.url) URL.revokeObjectURL(this.url)
        this.url = file ? URL.createObjectURL(file) : null
        const url = this.url || this.el.dataset.bustView
        if (url) return this.show(url)
        this.clear()
        this.note.textContent = 'No bust yet'
    }

    // A disposed stage takes its WebGL context with it, so each one gets a new canvas.
    clear() {
        this.stage?.dispose()
        this.stage = null
        const canvas = this.canvas.cloneNode()
        this.canvas.replaceWith(canvas)
        this.canvas = canvas
    }

    async show(url) {
        const turn = this.turn = (this.turn || 0) + 1
        this.clear()
        this.note.textContent = 'Loading…'
        try {
            const { default: BustStage } = await import('../scene/bust_stage')
            if (turn !== this.turn) return
            const stage = this.stage = new BustStage({ canvas: this.canvas, host: this.el, heads: [{ url }], frame: 'card', level: .7, reduced: this.reduced })
            await stage.show(0)
            if (turn !== this.turn) return
            stage.enter(1)
            if (!this.reduced) stage.play()
            this.note.textContent = ''
        } catch (error) {
            if (turn !== this.turn) return
            console.warn(error)
            this.clear()
            this.note.textContent = 'This file cannot be shown'
        }
    }
}
