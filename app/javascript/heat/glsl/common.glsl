// Shared by every heat program: resolution, time, the pointer trail, the palette and noise.
uniform vec2 uResolution;
uniform float uTime;
uniform sampler2D uTrail;   // where the pointer left heat (red), already rising
uniform sampler2D uRamp;    // the palette, cold (0) to hot (1), 256 × 1

vec3 ramp(float x) { return texture2D(uRamp, vec2(clamp(x, .002, .998), .5)).rgb; }
float touch(vec2 uv) { return texture2D(uTrail, uv).r; }

// Hash and value noise (no textures, no derivatives).
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.); // quintic: no creases between cells
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0., a = .5;
    mat2 r = mat2(.8, .6, -.6, .8);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.03 + 17.1; a *= .5; }
    return v;
}

// Image fitted like object-cover, anchored by uFocus (0..1, like object-position).
uniform vec2 uImageSize;
uniform vec2 uFocus;
vec2 cover(vec2 uv) {
    float rs = uResolution.x / uResolution.y, ri = uImageSize.x / max(uImageSize.y, 1.);
    vec2 scale = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.);
    return (uv - .5) * scale + .5 + (uFocus - .5) * (1. - scale);
}

float luma(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
float grain(vec2 uv, float t) { return hash(uv * uResolution + fract(t * 7.) * 100.) - .5; }
