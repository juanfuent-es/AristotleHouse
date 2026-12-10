/**
 * Palettes for the heat programs, cold (0) to hot (1). The first two are the contract's
 * gradients (3.7); the rest are the spectra of the holding screen (scene/spectra.js).
 */
// Kept free of Three.js so pages can list palettes without loading it; textures are made in stage.js.

export const PALETTES = {
    // bg-spectrum-rise, read from the top (ink) to the floor (heat).
    rise: [[0, '#0b0a0f'], [.3, '#0b0a0f'], [.44, '#1e1475'], [.5, '#3e2bbb'], [.56, '#5034e9'], [.61, '#c0acff'], [.72, '#e266c4'], [.78, '#f243a0'], [.89, '#ff5074'], [.94, '#ff8a70'], [1, '#ffefc2']],
    // A thermal camera in the brand's colours: ink, lyceum, lavender, signal, ember, heat.
    thermal: [[0, '#0b0a0f'], [.18, '#1e1475'], [.36, '#4b2ef5'], [.54, '#c7b8ff'], [.7, '#ff4fb4'], [.85, '#ff7a5c'], [1, '#ffefc2']],
    // The holding screen's spectra (scene/spectra.js).
    lyceum: [[0, '#07060D'], [.18, '#1B1464'], [.36, '#4B2EF5'], [.52, '#C7B8FF'], [.66, '#FF4FB4'], [.78, '#FF2E7E'], [.88, '#FF7A5C'], [1, '#FFEFC2']],
    ring: [[0, '#07060D'], [.2, '#1B1464'], [.38, '#5B3BFF'], [.55, '#FF3FA8'], [.68, '#C9B6FF'], [.82, '#FF6FB8'], [.92, '#FFB08A'], [1, '#FFF3D6']],
    lday: [[0, '#F2EFE8'], [.32, '#F2EFE8'], [.48, '#C7B8FF'], [.62, '#6E52FF'], [.76, '#FF4FB4'], [.9, '#FF7A5C'], [1, '#FFD9A0']],
    ultra: [[0, '#0B0A14'], [.3, '#2A1FA8'], [.55, '#5F5CFF'], [.75, '#A9A6FF'], [.88, '#FF9A84'], [1, '#F3EEE4']]
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// 256 steps in display space: the programs write them untouched.
function table(stops) {
    const data = new Uint8Array(256 * 4)
    for (let i = 0; i < 256; i++) {
        const x = i / 255
        let k = 0
        while (k < stops.length - 2 && x > stops[k + 1][0]) k++
        const [p0, c0] = stops[k]
        const [p1, c1] = stops[k + 1]
        const t = Math.min(1, Math.max(0, (x - p0) / (p1 - p0 || 1)))
        const a = rgb(c0)
        const b = rgb(c1)
        for (let j = 0; j < 3; j++) data[i * 4 + j] = Math.round(a[j] + (b[j] - a[j]) * t)
        data[i * 4 + 3] = 255
    }
    return data
}

export const paletteTable = (name) => table(PALETTES[name] || PALETTES.thermal)
