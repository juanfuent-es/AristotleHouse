// Isotherm: the image becomes a heat map drawn with contour lines, like a weather map
// of a room. Bodies of heat drift; the pointer is one more body in the room.
#include "./common.glsl"
varying vec2 vUv;
uniform sampler2D uImage;
uniform float uLevels;     // how many isotherms
uniform float uWidth;      // line width in pixels
uniform float uFill;       // how much colour between the lines
uniform float uDrift;      // speed of the moving bodies
uniform float uImageMix;   // 0 = only the drifting field, 1 = only the image
uniform float uTouch;
uniform float uBlur;
uniform float uGrain;

void main() {
    float t = uTime * uDrift;
    vec2 p = vUv * vec2(uResolution.x / uResolution.y, 1.);
    vec2 w = p + .25 * vec2(fbm(p * 1.6 + vec2(0., t * .3)), fbm(p * 1.6 + vec2(5.2, -t * .25)));
    float drift = fbm(w * 2.2 + vec2(t * .08, -t * .2));

    float img = luma(texture2D(uImage, cover(vUv), uBlur).rgb);
    float field = mix(drift, img, uImageMix) + touch(vUv) * uTouch;
    field = clamp(field, 0., 1.);

    float v = field * uLevels;
    float f = fract(v);
    float d = min(f, 1. - f) / max(fwidth(v), 1e-4);
    float line = 1. - smoothstep(uWidth * .5, uWidth * .5 + 1., d);
    float major = step(4.5, mod(floor(v + .5), 5.)); // every fifth line is brighter

    vec3 band = ramp(floor(v) / uLevels) * uFill;
    vec3 col = band + line * ramp(field) * (.75 + .5 * major);
    col += grain(vUv, uTime) * uGrain;
    gl_FragColor = vec4(col, 1.);
}
