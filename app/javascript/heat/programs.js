/**
 * The three heat programs. Each says which fragment it runs, whether it reads an image,
 * its uniforms with their defaults, and the range a GUI may move each one in.
 */
import thermal from './glsl/thermal.frag.glsl'
import isotherm from './glsl/isotherm.frag.glsl'
import rise from './glsl/rise.frag.glsl'

export const PROGRAMS = {
    thermal: {
        fragment: thermal,
        image: true,
        palette: 'thermal',
        title: 'Thermal',
        about: 'A photograph read for heat. The line divides marble from reading; the pointer moves it and leaves heat behind.',
        params: {
            uSplit: { value: .5, min: 0, max: 1, step: .001, label: 'Line' },
            uSoft: { value: .004, min: 0, max: .2, step: .001, label: 'Edge' },
            uContrast: { value: 1.35, min: .5, max: 3, step: .01, label: 'Contrast' },
            uLift: { value: .04, min: -.5, max: .5, step: .01, label: 'Lift' },
            uTouch: { value: .55, min: 0, max: 1.5, step: .01, label: 'Touch heat' },
            uShimmer: { value: 1, min: 0, max: 3, step: .01, label: 'Shimmer' },
            uMarble: { value: .9, min: 0, max: 1.4, step: .01, label: 'Marble' },
            uPhoto: { value: 0, min: 0, max: 1, step: .01, label: 'Photograph' },
            uLine: { value: 1, min: 0, max: 2, step: .01, label: 'Line light' },
            uBands: { value: 0, min: 0, max: 24, step: 1, label: 'Sensor bands' },
            uGrain: { value: .05, min: 0, max: .3, step: .005, label: 'Grain' }
        },
        trail: { radius: .07, decay: .975, rise: .0012 }
    },
    isotherm: {
        fragment: isotherm,
        image: true,
        palette: 'thermal',
        title: 'Isotherm',
        about: 'The room as a weather map: lines of equal heat over the reading. Bodies drift; the pointer is one more body.',
        params: {
            uLevels: { value: 12, min: 3, max: 48, step: 1, label: 'Isotherms' },
            uWidth: { value: 1.2, min: .2, max: 4, step: .1, label: 'Line width' },
            uFill: { value: .22, min: 0, max: 1, step: .01, label: 'Fill' },
            uDrift: { value: 1, min: 0, max: 4, step: .01, label: 'Drift' },
            uImageMix: { value: .62, min: 0, max: 1, step: .01, label: 'Image' },
            uTouch: { value: .35, min: 0, max: 1, step: .01, label: 'Touch heat' },
            uBlur: { value: 4, min: 0, max: 6, step: .1, label: 'Blur' },
            uGrain: { value: .04, min: 0, max: .3, step: .005, label: 'Grain' }
        },
        trail: { radius: .12, decay: .985, rise: .0008 }
    },
    rise: {
        fragment: rise,
        image: false,
        palette: 'rise',
        title: 'Rise',
        about: 'The brand ground in motion: ink above, heat below, warm air climbing through it. The pointer warms the air.',
        params: {
            uLevel: { value: 1, min: 0, max: 1.4, step: .001, label: 'Heat level' },
            uWarp: { value: .22, min: 0, max: 1, step: .01, label: 'Warp' },
            uSpeed: { value: .06, min: 0, max: .5, step: .001, label: 'Speed' },
            uScale: { value: 1.6, min: .3, max: 6, step: .01, label: 'Scale' },
            uTouch: { value: .25, min: 0, max: 1, step: .01, label: 'Touch heat' },
            uHorizon: { value: 0, min: 0, max: .6, step: .01, label: 'Horizon' },
            uGrain: { value: .06, min: 0, max: .3, step: .005, label: 'Grain' }
        },
        trail: { radius: .16, decay: .97, rise: .002 }
    }
}

export const defaults = (name) =>
    Object.fromEntries(Object.entries(PROGRAMS[name].params).map(([key, spec]) => [key, spec.value]))
