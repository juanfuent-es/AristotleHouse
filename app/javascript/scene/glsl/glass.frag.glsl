#define SAMPLES 7
varying vec3 vNormalView;
varying vec3 vView;
varying vec2 vLens;
uniform sampler2D uScene;
uniform sampler2D uBack;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uReveal;
uniform float uWeight;
uniform float uPaper;
// The material, as tuned in /?gui (GLASS in scene/index.js).
uniform float uSmoke;      // how much the glass covers what is behind
uniform float uRefraction; // how far it bends it
uniform float uDispersion; // how far apart red and blue come out
uniform float uIris;       // the foil on its edges
uniform float uShine;      // the light it returns
uniform float uGloss;      // how tight that light is
uniform float uRipple;     // the wave on its flat faces
uniform vec3 uDayTint;
uniform vec3 uNightTint;

vec3 at(vec2 uv) {
    return texture2D(uScene, clamp(uv, .001, .999)).rgb;
}

// Foil: the holographic cut used on the icon.
vec3 foil(float t) {
    vec3 lilac = vec3(.78, .72, 1.), pink = vec3(1., .31, .706), cyan = vec3(.56, .914, 1.), cream = vec3(1., .937, .76);
    t = fract(t) * 4.;
    if (t < 1.) return mix(lilac, cyan, t);
    if (t < 2.) return mix(cyan, cream, t - 1.);
    if (t < 3.) return mix(cream, pink, t - 2.);
    return mix(pink, lilac, t - 3.);
}

void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec3 v = normalize(vView);
    vec3 front = normalize(vNormalView);
    vec3 back = texture2D(uBack, uv).xyz * 2. - 1.;

    // A slow ripple keeps the flat faces alive.
    vec2 ripple = vec2(sin(vLens.y * 7. + uTime * .7), cos(vLens.x * 6. - uTime * .55)) * .16 * uRipple;
    vec3 n = normalize(front * .78 - back * .22 + vec3(ripple, 0.));

    float ratio = uResolution.x / uResolution.y;
    vec3 color = vec3(0.);
    vec3 weight = vec3(0.);
    for (int i = 0; i < SAMPLES; i++) {
        float t = float(i) / float(SAMPLES - 1);
        vec3 bend = refract(-v, n, 1. / (1.2 + .22 * uDispersion * t));
        vec2 shift = bend.xy * uRefraction * (.34 + .1 * uDispersion * t) - vLens * .07;
        shift.x /= ratio;
        // red leads, blue trails
        vec3 k = vec3(smoothstep(.55, 0., t), 1. - abs(t - .5) * 2., smoothstep(.45, 1., t)) + .02;
        color += at(uv + shift) * k;
        weight += k;
    }
    color /= weight;

    float fresnel = pow(1. - max(dot(front, v), 0.), 2.2);
    vec3 light = normalize(vec3(uPointer.x * .9 - .2, uPointer.y * .7 + .55, .75));
    float spec = pow(max(dot(reflect(-light, front), v), 0.), uGloss);
    float sheen = pow(max(dot(reflect(-normalize(vec3(.6, -.5, .6)), n), v), 0.), 12.);
    vec3 iris = foil(front.x * .35 + front.y * .5 + uv.x * .6 + uPointer.x * .15 + uTime * .02) * uIris;

    // The thinner the stroke, the more light it carries.
    float thin = smoothstep(.75, -.6, uWeight);
    // Smoked glass by day, frosted by night: it still bends what is behind, but by day it only
    // takes light away and by night it only adds it, so the word reads over any colour.
    float cut = smoothstep(.06, .7, fresnel);
    vec3 smoked = color * uDayTint / uSmoke + iris * (.01 + cut * .5 + sheen * .26);
    vec3 frosted = mix(color * 1.2 + iris * .5, uNightTint, clamp((.76 + .1 * thin) * uSmoke, 0., 1.)) + iris * sheen * .16;
    frosted = mix(frosted, color * .45 + iris * .75, cut * .8);
    vec3 glass = mix(frosted, smoked, uPaper) + vec3(1., .985, .95) * spec * uShine * mix(.9, .7, uPaper);
    gl_FragColor = vec4(mix(at(uv), glass, uReveal), 1.);
}
