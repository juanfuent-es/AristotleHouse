// The pointer's heat. Each frame keeps most of the last one, lets it rise and spread,
// and adds a warm spot where the pointer is, stronger when it moves fast.
varying vec2 vUv;
uniform sampler2D uPrevious;
uniform vec2 uPointer;     // 0..1, y up
uniform vec2 uVelocity;    // in uv per frame
uniform float uActive;     // 1 while the pointer is over the element
uniform float uRadius;
uniform float uDecay;
uniform float uRise;
uniform vec2 uTexel;
uniform float uAspect;

void main() {
    vec2 uv = vUv - vec2(0., uRise);           // heat rises
    float c = texture2D(uPrevious, uv).r * .6;
    c += texture2D(uPrevious, uv + vec2(uTexel.x, 0.)).r * .1;
    c += texture2D(uPrevious, uv - vec2(uTexel.x, 0.)).r * .1;
    c += texture2D(uPrevious, uv + vec2(0., uTexel.y)).r * .1;
    c += texture2D(uPrevious, uv - vec2(0., uTexel.y)).r * .1;
    c *= uDecay;

    vec2 d = vUv - uPointer;
    d.x *= uAspect;
    float speed = clamp(length(uVelocity) * 40., 0., 1.);
    float spot = exp(-dot(d, d) / (uRadius * uRadius)) * uActive * (.18 + .55 * speed);
    gl_FragColor = vec4(min(c + spot, 1.5), 0., 0., 1.);
}
