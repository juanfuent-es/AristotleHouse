// Thermal: a photograph read for heat. Left of the line the image is marble (its
// luminance in grey); right of it, the same luminance mapped onto the palette.
// The pointer moves the line and leaves heat that shows through the marble.
#include "./common.glsl"
varying vec2 vUv;
uniform sampler2D uImage;
uniform float uSplit;      // where the line is, 0..1
uniform float uSoft;       // how soft the edge is
uniform float uContrast;
uniform float uLift;       // brightness of the reading
uniform float uTouch;      // how much the pointer heats
uniform float uShimmer;    // hot air moving over the reading
uniform float uMarble;     // brightness of the marble side
uniform float uPhoto;      // 0 = marble, 1 = the photograph as it was shot
uniform float uLine;       // the light of the line
uniform float uGrain;
uniform float uBands;      // 0 = smooth, > 0 = quantised like a sensor

void main() {
    float t = uTime;
    float n = fbm(vUv * vec2(3., 4.) + vec2(t * .03, -t * .08));
    vec2 wobble = (vec2(fbm(vUv * 6. + t * .1), fbm(vUv * 6. - t * .1)) - .5) * .006 * uShimmer;
    vec3 src = texture2D(uImage, cover(vUv + wobble)).rgb;
    float l = luma(src);

    float heat = touch(vUv);
    float reading = (l - .5) * uContrast + .5 + uLift + (n - .5) * .25 * uShimmer + heat * uTouch;
    if (uBands > 0.) reading = floor(reading * uBands + .5) / uBands;
    vec3 thermal = ramp(reading);

    // The line wavers like air above a flame.
    float edge = vUv.x - uSplit + (n - .5) * .05 * uShimmer;
    float side = smoothstep(-uSoft, uSoft, edge);
    float mask = max(side, smoothstep(.08, .55, heat));
    vec3 marble = mix(vec3(pow(l, 1.15) * uMarble), texture2D(uImage, cover(vUv)).rgb, uPhoto);
    vec3 col = mix(marble, thermal, mask);

    col += uLine * vec3(1., .94, .76) * (exp(-abs(edge) * 900.) * .9 + exp(-abs(edge) * 60.) * .12);
    col += grain(vUv, t) * uGrain;
    gl_FragColor = vec4(col, 1.);
}
