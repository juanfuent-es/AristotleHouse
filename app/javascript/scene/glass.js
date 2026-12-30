/**
 * Extrudes the words of a DOM element as glass letters and keeps them pinned to it.
 * The element stays in the document as the accessible, indexable text.
 * The weight is fixed: the word is a name, it does not breathe.
 * @author JuanFuent.es
 */
import { Group, Mesh, ShaderMaterial, BackSide } from 'three'
import variableGlyph, { font, normalise, at } from './variable_glyph'
import vertexShader from './glsl/glass.vert.glsl'
import fragmentShader from './glsl/glass.frag.glsl'
import backShader from './glsl/back.frag.glsl'

const TRACKING = -.012
const WEIGHT = 700
const LIFT = font.cap / 2 / font.em

export default class Glass {
    constructor(lines, uniforms) {
        this.lines = [...lines]
        this.uniforms = uniforms
        this.group = new Group()
        this.letters = []
        this.build()
    }

    build() {
        const cache = {}
        this.rows = this.lines.map((el) => {
            const row = new Group()
            row.userData.el = el
            row.userData.letters = []
            const text = el.textContent.trim().toUpperCase()
            for (const char of text) {
                if (!font.glyphs[char]) continue
                cache[char] ||= variableGlyph(char)
                const weight = { value: normalise(WEIGHT) }
                const size = { value: font.cap / font.em }
                const letter = new Mesh(cache[char], new ShaderMaterial({
                    vertexShader,
                    fragmentShader,
                    uniforms: { ...this.uniforms, uWeight: weight, uSize: size, uReveal: { value: 0 } }
                }))
                letter.frustumCulled = false // the shader moves the vertices
                letter.userData = {
                    char,
                    material: letter.material,
                    back: new ShaderMaterial({ vertexShader, fragmentShader: backShader, side: BackSide, uniforms: { uWeight: weight, uSize: size } }),
                    x: 0,
                    y: 0
                }
                letter.position.y = LIFT
                row.add(letter)
                row.userData.letters.push(letter)
                this.letters.push(letter)
            }
            this.group.add(row)
            return row
        })
        this.layout()
    }

    // `unit` is world units per CSS pixel on the plane where the word stands.
    resize(width, height, unit) {
        this.rows.forEach((row) => {
            const rect = row.userData.el.getBoundingClientRect()
            const em = parseFloat(getComputedStyle(row.userData.el).fontSize)
            const ascent = font.ascender / font.em
            const descent = -font.descender / font.em
            const baseline = rect.top + (rect.height - (ascent + descent) * em) / 2 + ascent * em
            row.scale.setScalar(em * unit)
            row.position.set((rect.left + rect.width / 2 - width / 2) * unit, (height / 2 - baseline) * unit, 0)
        })
    }

    // Letters are set like the font would set them.
    layout() {
        this.rows.forEach((row) => {
            const { letters } = row.userData
            let x = 0
            letters.forEach((letter, i) => {
                const { char } = letter.userData
                const n = normalise(WEIGHT)
                if (i) {
                    const pair = font.kerning[letters[i - 1].userData.char + char]
                    x += (pair ? at(pair, n) / font.em : 0) + TRACKING
                }
                const advance = at(font.glyphs[char].advance, n) / font.em
                letter.userData.x = x + advance / 2
                x += advance
            })
            letters.forEach((letter) => {
                letter.userData.x -= x / 2
                letter.position.x = letter.userData.x
            })
        })
    }

    // Cuts the letters again, with another edge or another thickness.
    shape(cut) {
        const cache = {}
        const old = new Set(this.letters.map((letter) => letter.geometry))
        this.letters.forEach((letter) => { letter.geometry = cache[letter.userData.char] ||= variableGlyph(letter.userData.char, cut) })
        old.forEach((geometry) => geometry.dispose())
    }

    swap(back) {
        this.letters.forEach((letter) => { letter.material = back ? letter.userData.back : letter.userData.material })
    }

    dispose() {
        this.letters.forEach((letter) => {
            letter.geometry.dispose()
            letter.userData.material.dispose()
            letter.userData.back.dispose()
        })
    }
}
