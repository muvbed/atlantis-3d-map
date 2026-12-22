export const PSNOISE_2D = `
vec4 mod289(vec4 x) {
  return x - floor(x / 289.0) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 10.0) * x);
}

float psnoise(vec2 pos, vec2 period) {
  vec2 Pi = mod(floor(pos), period);
  vec2 Pf = fract(pos);

  vec2 Pi1 = mod(Pi + 1.0, period);

  vec4 ix = vec4(Pi.x, Pi1.x, Pi.x, Pi1.x);
  vec4 iy = vec4(Pi.y, Pi.y, Pi1.y, Pi1.y);

  vec4 i = permute(permute(ix) + iy);

  vec4 fx = vec4(Pf.x, Pf.x - 1.0, Pf.x, Pf.x - 1.0);
  vec4 fy = vec4(Pf.y, Pf.y, Pf.y - 1.0, Pf.y - 1.0);

  vec4 gx = fract(i / 41.0) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;

  vec2 g00 = vec2(gx.x, gy.x);
  vec2 g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z);
  vec2 g11 = vec2(gx.w, gy.w);

  vec4 norm = inversesqrt(vec4(
    dot(g00, g00),
    dot(g10, g10),
    dot(g01, g01),
    dot(g11, g11)
  ));

  g00 *= norm.x;
  g10 *= norm.y;
  g01 *= norm.z;
  g11 *= norm.w;

  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));

  vec2 fade_xy = Pf * Pf * (3.0 - 2.0 * Pf);

  vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
  float n_xy = mix(n_x.x, n_x.y, fade_xy.y);

  return 2.3 * n_xy;
}
`;
