export const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.), 0., 1.); }`

export const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes, uRange;
uniform float uDpr, uScroll, uTime, uGap, uSettle, uStreak;
uniform sampler2D uTone, uMan;
uniform vec4 uManBox, uField, uShapes[3], uQuiet[10];
uniform vec3 uRough;
out vec4 color;

float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

// smooth (cubic) lookup, so the lines around him have no kinks
float lift(vec2 uv) {
  vec2 size = vec2(textureSize(uMan, 0));
  vec2 st = uv * size - .5, i = floor(st), f = st - i, g = 1. - f;
  vec2 w0 = g * g * g / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w3 = f * f * f / 6., w2 = 1. - w0 - w1 - w3;
  vec2 a = w0 + w1, b = w2 + w3;
  vec2 p = (i - .5 + w1 / a) / size, q = (i + 1.5 + w3 / b) / size;
  return (texture(uMan, p).r * a.x + texture(uMan, vec2(q.x, p.y)).r * b.x) * a.y
       + (texture(uMan, vec2(p.x, q.y)).r * a.x + texture(uMan, q).r * b.x) * b.y;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float y = p.y + uScroll, x = p.x, t = uTime;

  // which streamline passes here: bent by him, then by the photos
  float man = 0.;
  if (uManBox.w > 0.) {
    vec2 uv = (vec2(x - uManBox.x, y - uManBox.y) / uManBox.z - uField.xz) / (uField.yw - uField.xz);
    if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) man = lift(uv) * uManBox.z * uManBox.w;
  }
  float level = y + man, open = 1.;
  for (int i = 0; i < 3; i++) {
    vec4 s = uShapes[i];
    if (s.z <= 0.) continue;
    vec2 q = (p - s.xy) / s.zw;
    float r2 = dot(q, q);
    level -= q.y / max(r2, 1.) * s.w * smoothstep(3.2, 1.5, sqrt(r2));
    open *= smoothstep(1., 1.35, r2);
  }

  // page colour
  float sway = uRes.y * .05 * (.62 * sin(x * .0021 + t * .24) + .38 * sin(x * .0046 - t * .17 + 2.));
  vec3 page = texture(uTone, vec2((y + sway + man * .42 - uRange.x) / uRange.y, .25)).rgb;
  page += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;

  vec4 ink = texture(uTone, vec2((y - uRange.x) / uRange.y, .75));
  if (ink.a > .003 && open > 0.) {
    // calm air: long, slow swells
    float wave = 7. * sin(x * .0034 + t * .55 + level * .0014) + 3.5 * sin(x * .0081 - t * .4 + level * .0025);
    // rough air: every layer does its own thing, but never so much that two lines cross
    float rough = uSettle;
    if (uRough.y > uRough.x) {
      float inside = smoothstep(0., 1., clamp(min(level - uRough.x, uRough.y - level) / 160. + .5, 0., 1.));
      rough = mix(rough, uRough.z, inside);
    }
    if (rough > .004) {
      float swell = .6 + .4 * sin(x * .0023 + level * .0075 + t * .35);
      wave += rough * swell * uGap * (
        .9 * sin(x * .0062 + t * 1.05 + level * .0085 + sin(level * .005 + t * .3))
      + .55 * sin(x * .0127 - t * 1.6 + level * .013 + 1.1 * sin(x * .0031 - t * .5))
      + .24 * sin(x * .0243 + t * 2.3 + level * .019));
    }
    float f = (level + wave) / uGap;
    float slope = length(vec2(dFdx(f), dFdy(f))) * uDpr * uGap;   // lines per pixel, 1 in open air
    float id = floor(f);
    float away = abs(f - id - .5) * uGap / max(slope, .12);        // distance to the line in pixels

    // a long soft streak travels along every line
    float h1 = hash(id), h2 = hash(id + 57.);
    float period = 1250. + 900. * h1, reach = 150. + 130. * h2;
    float s = mod(x - t * (150. + 120. * h2) + h1 * period * 3., period) - period * .5;
    float streak = uStreak * exp(-s * s / (reach * reach));

    float width = .56 + .62 * streak;
    float soft = .5 / uDpr + .22;
    float line = (1. - smoothstep(width - soft, width + soft, away)) * min(1., 1.1 * (width + .25) / soft);
    float strength = line * (.62 + 1.7 * streak) * smoothstep(.05, .3, slope);

    for (int i = 0; i < 10; i++) {
      vec4 q = uQuiet[i];
      if (q.z <= 0.) break;
      strength *= smoothstep(4., 90., length(max(abs(p - q.xy) - q.zw, 0.)));
    }
    page = mix(page, ink.rgb, clamp(ink.a * strength * open, 0., 1.));
  }
  color = vec4(page, 1.);
}`
