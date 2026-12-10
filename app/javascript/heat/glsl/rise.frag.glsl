// Rise: the ground of the brand, ink above and heat below, in motion. Warm air climbs
// through it; the pointer warms the air around it. uLevel says how high the heat goes.
#include "./common.glsl"
varying vec2 vUv;
uniform float uLevel;      // 0 = cold, 1 = as on the cover
uniform float uWarp;       // how much the air bends the bands
uniform float uSpeed;
uniform float uScale;
uniform float uTouch;
uniform float uGrain;
uniform float uHorizon;    // a line of heat on the horizon (sunrise, sunset)

void main() {
    float t = uTime * uSpeed;
    vec2 p = vUv * vec2(uResolution.x / uResolution.y, 1.) * uScale;
    vec2 q = vec2(fbm(p + vec2(0., -t * .6)), fbm(p + vec2(4.1, -t * .5)));
    float air = fbm(p + 1.1 * q + vec2(0., -t));

    // Bottom is hot: 1 at the floor, 0 at the top, raised by uLevel.
    float h = (1. - vUv.y) * .7 + uLevel * .62 - .32;
    h += (air - .5) * uWarp;
    h += touch(vUv) * uTouch;
    float line = vUv.y - .34 + (air - .5) * .08;
    h += uHorizon * exp(-line * line * 80.);

    vec3 col = ramp(h);
    col += grain(vUv, uTime) * uGrain;
    gl_FragColor = vec4(col, 1.);
}
