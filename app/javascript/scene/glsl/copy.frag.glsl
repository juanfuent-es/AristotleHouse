varying vec2 vUv;
uniform sampler2D uScene;
uniform float uTime;

float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

// Grain keeps the gradient from banding.
void main() {
    float grain = hash(gl_FragCoord.xy + floor(uTime * 18.) * 7.13) - .5;
    gl_FragColor = vec4(texture2D(uScene, vUv).rgb + grain * .05, 1.);
}
