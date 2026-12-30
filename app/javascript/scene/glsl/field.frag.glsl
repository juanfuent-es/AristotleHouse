// The colours of Dubai: warm air climbing behind the bust, as in Rise (heat/glsl/rise.frag.glsl)
// and the entrance of the site. It cools towards the sky and is quiet under the name.
#include "./common.glsl"
varying vec2 vUv;
uniform float uHeat;
uniform vec2 uFocus;
uniform float uDrift; // time as the wind moves it
uniform float uLevel;
uniform float uWarp;
uniform float uScale;
uniform float uTouch;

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
    vec2 p = vec2((vUv.x - .5) * ratio, vUv.y) * uScale;
    float bend = fbm(p + vec2(4.1, -uDrift * .6));
    float air = fbm(p + 1.1 * bend + vec2(0., -uDrift)) - .47;

    // Hottest just above the name; the air bends it as it climbs.
    float y = vUv.y + air * uWarp;
    float s = smoothstep(1.02, .46, y);
    // Midday and dusk burn, the night glows violet.
    s *= mix(.5, .8, uWarmth) + uHorizon * .34 + uPaper * .22;
    // The glow the bust leaves in the air.
    vec2 f = vec2((vUv.x - .5) * ratio, vUv.y - .5) - uFocus;
    s += mix(.06, .2, uHaze) * exp(-dot(f, f) * 5.);
    s *= uLevel * mix(1., .85, uCloud);
    // Quiet ground behind the words.
    s *= smoothstep(.36, .62, vUv.y + air * .16);
    // The pointer leaves a stroke of the spectrum: hot where it is, violet as it cools.
    s += touch(vUv) * .8 * uTouch;

    gl_FragColor = vec4(read(min(s, .97) * uHeat), 1.);
}
