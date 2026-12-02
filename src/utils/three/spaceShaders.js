/* Shaders GLSL de la escena espacial. */

export const NOISE = /* glsl */ `
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}
`

export const BASIC_VERTEX = /* glsl */ `
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vWorld;
varying vec2 vUv;
void main(){
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vPos = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

/* Gigante gaseoso: bandas turbulentas, tormenta, sombra de anillos y terminador suave. */
export const PLANET_FRAGMENT = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vWorld;
${NOISE}
void main(){
  vec3 p = normalize(vPos);
  float t = uTime * 0.015;
  float warp = fbm(p * 3.0 + vec3(t, 0.0, -t));
  float lat = p.y + (warp - 0.5) * 0.22;
  float bands = sin(lat * 14.0) * 0.5 + 0.5;
  float fine = fbm(vec3(p.x * 2.0 + t * 2.0, lat * 26.0, p.z * 2.0));
  float clouds = fbm(p * 7.0 + vec3(t * 3.0, warp, 0.0));

  vec3 col = mix(uA, uB, smoothstep(0.1, 0.9, bands) * 0.85 + 0.08);
  col = mix(col, uC, smoothstep(0.55, 0.9, fine) * 0.4);
  col = mix(col, col * 1.5 + 0.04, smoothstep(0.5, 0.85, clouds) * 0.5);

  // Gran tormenta ovalada
  vec2 sp = vec2(atan(p.z, p.x), p.y) - vec2(0.6, -0.28);
  float storm = smoothstep(0.26, 0.0, length(sp * vec2(1.0, 2.6)));
  float swirl = fbm(vec3(sp * 9.0 + storm * 4.0, t * 4.0));
  col = mix(col, mix(uC, vec3(1.0), 0.35) * (0.6 + swirl * 0.7), storm * 0.75);

  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(-0.55, 0.45, 0.7));
  float ndl = dot(n, lightDir);
  float diff = smoothstep(-0.2, 0.85, ndl);

  // Sombra que proyectan los anillos
  float ringShadow = smoothstep(0.05, 0.0, abs(p.y - 0.1 + p.x * 0.12)) * 0.3 * diff;

  vec3 viewDir = normalize(cameraPosition - vWorld);
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.2);

  col *= 0.22 + 0.9 * diff;
  col *= 1.0 - ringShadow;
  col += uC * rim * (0.12 + 0.45 * diff);
  gl_FragColor = vec4(col, 1.0);
}
`

export const ATMOS_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec3 vNormal;
varying vec3 vWorld;
void main(){
  vec3 viewDir = normalize(cameraPosition - vWorld);
  // Cara interior de la esfera: c vale 0 en el borde exterior y crece hacia el planeta
  float c = clamp(-dot(normalize(vNormal), viewDir), 0.0, 1.0);
  float f = pow(smoothstep(0.0, 0.62, c), 2.4);
  gl_FragColor = vec4(uColor, f * uIntensity);
}
`

export const RING_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uColor2;
uniform float uInner;
uniform float uOuter;
uniform float uOpacity;
varying vec3 vPos;
${NOISE}
void main(){
  float r = (length(vPos.xy) - uInner) / (uOuter - uInner);
  float ang = atan(vPos.y, vPos.x);
  float bands = 0.3 + 0.9 * fbm(vec3(r * 22.0, 0.0, 3.0));
  float grain = 0.9 + 0.1 * vnoise(vec3(ang * 40.0, r * 30.0, 0.0));
  float edge = smoothstep(0.0, 0.06, r) * smoothstep(1.0, 0.82, r);
  float gap = 1.0 - smoothstep(0.025, 0.0, abs(r - 0.58)) * 0.92;
  gap *= 1.0 - smoothstep(0.012, 0.0, abs(r - 0.83)) * 0.7;
  // Sombra del planeta sobre los anillos
  float shadow = 1.0 - smoothstep(0.55, 0.0, abs(ang - 2.3)) * 0.8;
  vec3 col = mix(uColor, uColor2, r);
  gl_FragColor = vec4(col * (0.55 + 0.6 * shadow), bands * grain * edge * gap * uOpacity * (0.35 + 0.65 * shadow));
}
`

export const NEBULA_FRAGMENT = /* glsl */ `
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform float uTime;
uniform float uOpacity;
varying vec2 vUv;
${NOISE}
void main(){
  vec2 uv = vUv * vec2(3.2, 2.2);
  float t = uTime * 0.01;
  vec3 q = vec3(uv, t);
  float w = fbm(q + fbm(q * 1.7 + 4.0) * 1.6);
  float d = fbm(q * 2.6 - 2.0);
  float mask = smoothstep(0.38, 0.85, w);
  vec3 col = mix(uA, uB, smoothstep(0.3, 0.8, d));
  col = mix(col, uC, smoothstep(0.62, 0.95, w) * 0.7);
  float dust = smoothstep(0.45, 0.7, fbm(q * 4.0 + 9.0));
  float vign = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.8, vUv.y);
  gl_FragColor = vec4(col, mask * (1.0 - dust * 0.6) * vign * uOpacity);
}
`

export const STAR_VERTEX = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vTwinkle;
varying float vBig;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vTwinkle = 0.6 + 0.4 * sin(uTime * (0.6 + aPhase * 2.2) + aPhase * 6.2831);
  vBig = step(4.0, aSize);
  gl_PointSize = aSize * uPixelRatio * (36.0 / -mv.z) * (0.8 + 0.2 * vTwinkle);
  vColor = aColor;
}
`

export const STAR_FRAGMENT = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vTwinkle;
varying float vBig;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = pow(smoothstep(0.5, 0.0, d), 2.4);
  float halo = smoothstep(0.5, 0.0, d) * 0.18;
  float spikes = (smoothstep(0.035, 0.0, abs(c.x)) + smoothstep(0.035, 0.0, abs(c.y))) * smoothstep(0.5, 0.05, d) * 0.5 * vBig;
  float a = (core + halo + spikes) * vTwinkle * uOpacity;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.6), a);
}
`

export const FLAME_VERTEX = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec3 p = position;
  float k = 1.0 - uv.y;
  p.x += sin(uTime * 22.0 + position.y * 14.0) * 0.012 * uv.y;
  p.z += cos(uTime * 19.0 + position.y * 11.0) * 0.012 * uv.y;
  p.y *= 1.0 + sin(uTime * 30.0) * 0.08;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

export const FLAME_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
varying vec2 vUv;
void main(){
  float base = pow(1.0 - vUv.y, 1.3);
  float flicker = 0.8 + 0.2 * sin(uTime * 40.0 + vUv.y * 20.0);
  vec3 col = mix(uColor, vec3(1.0), pow(1.0 - vUv.y, 4.0));
  gl_FragColor = vec4(col, base * flicker);
}
`

export const SHOOT_FRAGMENT = /* glsl */ `
uniform float uLife;
uniform vec3 uColor;
varying vec2 vUv;
void main(){
  float tail = smoothstep(0.0, 1.0, vUv.x);
  float thick = 1.0 - abs(vUv.y - 0.5) * 2.0;
  float fade = sin(uLife * 3.14159);
  gl_FragColor = vec4(uColor, pow(tail, 2.5) * pow(thick, 1.5) * fade);
}
`
