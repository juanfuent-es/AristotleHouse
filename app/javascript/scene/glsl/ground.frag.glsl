// The ground of the brand behind the busts: ink above, heat below, and air that climbs.
// At uLevel 1 it is bg-spectrum-rise, so the SVG it replaces matches.
#include "./common.glsl"
varying vec2 vUv;
uniform sampler2D uGround;
uniform float uLevel;
uniform float uDrift; // time as the wind moves it
uniform float uGlow;  // the warmth a head leaves in the air
uniform vec2 uFocus;

float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0., a = .5;
    mat2 r = mat2(.8, .6, -.6, .8);
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = r * p * 2.03 + 17.1; a *= .5; }
    return v;
}

void main() {
    float ratio = uResolution.x / uResolution.y;
    vec2 p = vec2(vUv.x * ratio, vUv.y) * 1.5;
    float bend = fbm(p + vec2(4.1, -uDrift * .6));
    float air = fbm(p + 1.1 * bend + vec2(0., -uDrift)) - .47;

    float h = 1. - vUv.y + (uLevel - 1.) * .7 + air * .34;
    float line = vUv.y - .4 + air * .2;
    h += uHorizon * .16 * exp(-line * line * 60.);
    vec2 f = vec2((vUv.x - uFocus.x) * ratio, vUv.y - uFocus.y);
    h += uGlow * exp(-dot(f, f) * 5.);
    h += touch(vUv) * .24;
    gl_FragColor = vec4(texture2D(uGround, vec2(clamp(h, .002, .998), .5)).rgb, 1.);
}
