import * as THREE from "three"

/**
 * Each point keeps one identity through all five scenes. The vertex shader
 * changes its destination, so reversing scroll retraces the same path.
 * Coordinates are in viewport heights, with local perspective for each object.
 */
export function createChapterParticles(mobile: boolean) {
  const count = mobile ? 8800 : 18400
  const seeds = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    seeds[i * 3] = (i + 0.5) / count
    seeds[i * 3 + 1] = Math.random()
    seeds[i * 3 + 2] = Math.random()
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3))
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uAspect: { value: 1 },
      uDpr: { value: 1 },
      uDark: { value: 1 },
      uPointer: { value: new THREE.Vector2() },
      uOrigin: { value: new THREE.Vector2() },
      uRadius: { value: 0.21 },
      uOrbitTime: { value: 0 },
      uWindow: { value: new THREE.Vector4() },
      uStack: { value: new THREE.Vector4() },
      uLayer: { value: new THREE.Vector4(1, 0, 0, 0) },
      uProject: { value: new THREE.Color(0xf5c518) },
      uTravel: { value: 0 },
      uPulse: { value: 0 },
      uMobile: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime, uProgress, uAspect, uDpr, uDark, uTravel, uPulse, uMobile;
      uniform vec2 uPointer, uOrigin;
      uniform float uRadius, uOrbitTime;
      uniform vec4 uWindow, uStack, uLayer;
      uniform vec3 uProject;
      varying vec3 vColor;
      varying float vAlpha;
      const float TAU = 6.2831853;

      mat2 turn(float a) {
        float c = cos(a), s = sin(a);
        return mat2(c, s, -s, c);
      }

      // Uniform distance along the perimeter, including the four corners.
      vec2 square(float fraction) {
        float a = fract(fraction) * 4.0;
        return vec2(clamp(abs(a - 2.0) * 2.0 - 2.0, -1.0, 1.0), clamp(2.0 - abs(mod(a + 1.0, 4.0) - 2.0) * 2.0, -1.0, 1.0));
      }

      // One rotating shell of rippled latitude lines, three inclined streams.
      // Coordinates are local to the atom until the final perspective divide.
      vec3 atom(vec3 s, out vec3 tint, out float alpha, out float size) {
        float spin = uOrbitTime;
        float intro = exp(-uTime * 1.8);
        float release = smoothstep(0.0, 0.55, uProgress);
        float noise = sin(s.z * 937.0 + s.x * 327.0);
        vec3 p;
        vec3 amber = vec3(1.0, 0.43, 0.022);
        vec3 sun = vec3(1.0, 0.85, 0.46);

        if (s.y < 0.57) {
          float h = s.x * 2.0 - 1.0;
          float latitude = sqrt(max(0.0, 1.0 - h * h));
          float a = TAU * 46.0 * s.x + spin * 0.24;
          float wave = sin(3.0 * a + h * 6.0 - spin * 0.68);
          float fold = sin(2.0 * a - h * 8.0 + spin * 0.42);
          p = vec3(latitude * cos(a), h, latitude * sin(a));
          p.y += latitude * (0.09 * wave + 0.045 * fold + 0.014 * noise);
          p = normalize(p) * (0.454 + 0.021 * fold + 0.014 * wave + 0.012 * noise);
          p.yz = turn(0.38 + 0.17 * sin(spin * 0.35) + uPointer.y * 0.21) * p.yz;
          p.xy = turn(-0.48 + uPointer.x * 0.22 + release * 1.4) * p.xy;
          float rim = pow(1.0 - abs(normalize(p).z), 2.0);
          float current = pow(0.5 + 0.5 * sin(a * 2.0 + h * 7.0 - spin), 4.0);
          float lit = smoothstep(-0.14, 0.38, p.z);
          tint = mix(amber, sun, current * 0.8 + rim * 0.2);
          tint *= 0.55 + 1.35 * rim + current * 0.85 + uPulse;
          alpha = (0.12 + 0.5 * lit + 0.62 * rim) * (0.32 + s.z * 0.68);
          size = 1.3 + 0.9 * s.z + 0.55 * current;
        } else {
          float lane = (s.y - 0.57) * (3.0 / 0.43);
          float i = floor(lane);
          float strand = fract(lane);
          float phase = spin * (0.68 + 0.13 * i) + i * 2.21 + 0.39;
          float lag = s.x * TAU;
          float a = phase - lag;
          float trail = exp(-lag * 1.85);
          float spark = exp(-lag * 44.0);
          float drift = sin(a * 4.0 + i + spin * 0.56);
          float scatter = (0.012 + 0.08 * pow(s.z, 5.0)) * (1.0 - spark);
          float r = 0.95 + i * 0.036 + (strand - 0.5) * scatter;
          r += sign(strand - 0.5) * 0.018 * drift * (1.0 - spark);
          p = vec3(cos(a) * r, sin(a) * r, scatter * noise * 0.48);
          p.yz = turn(1.18 + 0.12 * sin(spin * 0.32 + i * 2.1)) * p.yz;
          p.xy = turn(-0.56 + i * 1.047 + 0.1 * sin(spin * 0.31) + intro * 0.52 + release) * p.xy;
          p.xz = turn(uPointer.x * 0.16) * p.xz;
          p.yz = turn(uPointer.y * 0.14) * p.yz;
          float front = smoothstep(-0.95, 0.95, p.z);
          float occlusion = smoothstep(0.425, 0.5, length(p.xy));
          float visibility = p.z < 0.0 ? occlusion : 1.0;
          vec3 track = i == 1.0 ? vec3(0.28, 0.68, 1.0) : mix(amber, sun, strand);
          tint = track * (0.7 + 0.48 * front + 2.5 * trail) + sun * spark * 6.0;
          alpha = visibility * (0.36 + 0.45 * front + 0.36 * trail) * (1.0 - s.z * 0.64);
          size = 1.35 + front * 0.72 + trail * 0.82 + spark * 3.7;
        }

        p *= 1.0 + 0.025 * sin(spin * 1.25) + uPulse * 0.09 - intro * 0.13;
        p.xy *= uRadius / (1.0 - p.z * 0.12);
        p.xy += uOrigin + vec2(0.0, sin(uTime * 0.62) * 0.007);
        p.z *= 0.45;
        return p;
      }


      vec3 helix(vec3 s) {
        float h = s.x - 0.5;
        float a = h * 12.8 + uTime * 0.39;
        float r = s.y > 0.76 ? (s.z * 2.0 - 1.0) : sign(s.y - 0.38);
        if (s.y > 0.76) a = floor(a * 5.0) * 0.2;
        float thickness = (s.z - 0.5) * 0.035;
        float radius = 0.29 * r + thickness;
        vec3 p = vec3(cos(a) * radius, h * 1.8, sin(a) * radius);
        p.xy = turn(-0.48 + 0.07 * uPointer.x) * p.xy;
        p.xy *= 1.0 / (1.0 - p.z * 0.42);
        p.x -= uAspect * 0.28;
        return p;
      }

      vec3 tunnel(vec3 s) {
        // A continuous flight through successively rotated rectangular frames.
        float section = floor(s.y * 14.0);
        float depth = fract((section + uTime * 0.36 + uTravel * 12.0) / 14.0);
        vec2 uv = square(s.x);
        float scale = 0.13 / (1.25 - depth);
        vec2 circle = vec2(cos(s.x * TAU), sin(s.x * TAU));
        float roundness = smoothstep(0.1, 0.9, uProject.r) * (1.0 - uProject.b);
        uv = mix(uv, circle, roundness);
        uv *= vec2(uWindow.z, uWindow.w) * scale;
        uv = turn((1.0 - depth) * 0.54 + 0.07 * sin(uTime * 0.34) + uTravel * 0.49) * uv;
        uv += (s.z - 0.5) * 0.002;
        uv += uPointer * (depth - 0.5) * 0.027;
        return vec3(uv + uWindow.xy, depth - 0.5);
      }

      vec3 layers(vec3 s, float layer, float lit) {
        float width = min(uStack.z * 0.29, uStack.w * 0.32);
        vec2 coord = square(s.x);
        float y = 0.0;
        if (s.z < 0.45) {
          // Traces, vias and the outline of the die inside each plate.
          coord = vec2(s.x * 2.0 - 1.0, fract(s.y * 4.0) * 2.0 - 1.0);
          coord.y = floor(coord.y * 12.0) / 12.0;
          if (s.z < 0.225) coord = coord.yx;
          if (s.z < 0.08) coord = square(s.x) * 0.42;
        } else if (s.z < 0.57) {
          coord = sign(coord) * 0.85;
          y = (fract(s.y * 4.0) - 0.5) * 0.48;
        } else {
          y = step(0.76, s.z) * 0.065;
        }
        vec3 p = vec3(coord.x, y + (1.5 - layer) * 0.5 + lit * 0.14, coord.y);
        p.xz = turn(0.76 + 0.15 * sin(0.27 * uTime) + 0.22 * uPointer.x) * p.xz;
        p.yz = turn(0.41 + 0.10 * uPointer.y) * p.yz;
        p.xy *= width / (1.0 - p.z * 0.075);
        p.xy += uStack.xy;
        p.y += uStack.w * 0.04;
        p.z *= 0.23;
        return p;
      }

      vec3 signal(vec3 s) {
        float x = s.x * 2.0 - 1.0;
        float lane = floor(s.y * 42.0) / 42.0;
        float phase = x * 5.4 + lane * 2.8 - uTime * 0.62;
        float envelope = 0.075 + 0.025 * sin(2.0 * x + uTime) + uPulse * 0.05;
        float y = sin(phase) * envelope + 0.065 * sin(phase * 1.54 + lane * 3.0);
        return vec3(x * uAspect * 0.58, y - 0.19 - 0.12 * lane + (s.z - 0.5) * 0.005, lane * 0.5);
      }

      void main() {
        vec3 s = position;
        float layer = floor(s.y * 4.0);
        float lit = uLayer[int(layer)];
        float chapter = min(3.0, floor(uProgress));
        float t = smoothstep(0.04 + s.z * 0.20, 0.78 + s.z * 0.18, uProgress - chapter);
        vec3 atomColor = vec3(0.0);
        float atomAlpha = 0.0;
        float atomSize = 0.0;
        vec3 a, b;
        if (chapter < 0.5) {
          a = atom(s, atomColor, atomAlpha, atomSize);
          b = helix(s);
        } else if (chapter < 1.5) {
          a = helix(s);
          b = tunnel(s);
        } else if (chapter < 2.5) {
          a = tunnel(s);
          b = layers(s, layer, lit);
        } else {
          a = layers(s, layer, lit);
          b = signal(s);
        }

        // A burst in depth separates the silhouettes during a transition.
        float burst = 4.0 * t * (1.0 - t);
        vec3 p = mix(a, b, t);
        float theta = s.x * TAU * 3.0 + s.y * 5.0 + t * 2.8;
        p.xy += vec2(cos(theta), sin(theta)) * burst * (0.05 + 0.36 * s.y);
        p.z += burst * (s.z - 0.33);
        float near = clamp(p.z + 0.5, 0.0, 1.0);
        float work = max(0.0, 1.0 - abs(chapter + t - 2.0));
        float tech = max(0.0, 1.0 - abs(chapter + t - 3.0));
        float contact = max(0.0, chapter + t - 3.0);
        float hero = 1.0 - smoothstep(0.0, 0.6, chapter + t);
        float pulse = pow(0.5 + 0.5 * cos(20.0 * s.x - uTime * 2.2), 8.0);

        vec3 gold = vec3(1.0, 0.55, 0.036);
        vec3 base = mix(gold, vec3(1.0, 0.88, 0.54), s.z * s.z);
        base = mix(base, uProject, work);
        base = mix(base, mix(vec3(0.16, 0.57, 0.97), gold, lit), tech);
        base = mix(base, mix(gold, vec3(1.0, 0.27, 0.035), s.y), contact);
        float energy = 0.58 + near * 0.63 + pulse * 0.64;
        energy += tech * lit * 0.72 + work * uPulse;
        // In daylight the particles act like ink. Keep each project's hue,
        // but use dark cobalt and ochre for the two sides of the atom.
        vec3 blueInk = vec3(0.006, 0.034, 0.14);
        vec3 goldInk = vec3(0.27, 0.065, 0.002);
        vec3 ink = mix(goldInk, uProject * 0.16, work);
        ink = mix(ink, mix(blueInk, goldInk, lit), tech);
        vColor = mix(ink, base * energy, uDark);
        float alpha = mix(0.24, 0.9, near) * (0.52 + 0.48 * s.z);
        alpha *= mix(1.0, smoothstep(0.0, 0.16, near) * (1.0 - smoothstep(0.9, 1.0, near)), work);
        alpha *= mix(1.0, 0.54 + lit, tech);
        vec2 windowUV = abs(p.xy - uWindow.xy) / max(uWindow.zw, vec2(0.01));
        alpha *= 1.0 - work * smoothstep(0.41, 0.5, max(windowUV.x, windowUV.y));
        float profile = max(0.0, 1.0 - abs(chapter + t - 1.0));
        alpha *= 1.0 - profile * smoothstep(-0.18, -0.06, p.x / uAspect) * 0.94;
        // The helix and wave pass behind copy. Hold them back on paper,
        // especially near the profile heading and the bottom contact links.
        alpha *= 1.0 - (1.0 - uDark) * profile * smoothstep(0.19, 0.35, p.y) * 0.82;
        float wave = mix(0.20 * (1.0 - smoothstep(0.35, 0.44, -p.y)), 0.31, uDark);
        alpha *= mix(1.0, wave, contact);
        alpha *= mix(1.0, 0.26 + tech * 0.74, uMobile);
        // A shaded navy nucleus stays distinct from the amber trails in front.
        float core = 1.0 - step(0.57, s.y);
        vec3 atomInk = mix(blueInk, goldInk, step(atomColor.b, atomColor.r));
        vec3 shellInk = mix(blueInk * 0.36, vec3(0.01, 0.16, 0.42), clamp(atomColor.g, 0.0, 1.0));
        atomInk = mix(atomInk, shellInk, core);
        vColor = mix(vColor, mix(atomInk, atomColor, uDark), hero);
        vAlpha = mix(alpha, atomAlpha, hero) * (1.0 - burst * 0.87);
        float size = 1.2 + near * 1.3 + pulse * 0.4 + burst * s.y - 0.55 * work;
        gl_PointSize = max(1.0, uDpr * (mix(size, atomSize, hero) + 0.55 * (1.0 - uDark)));
        gl_Position = vec4(p.x * 2.0 / uAspect, p.y * 2.0, -p.z * 0.4, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uDark;

      void main() {
        float radius = distance(gl_PointCoord, vec2(0.5));
        float coverage = vAlpha * (1.0 - smoothstep(0.15, 0.5, radius));
        // Linear blending against a bright surface washes out half-covered
        // pixels after tone mapping. Increase coverage while retaining soft edges.
        float transmission = 1.0 - clamp(coverage, 0.0, 1.0);
        float daylight = 1.0 - pow(transmission, 4.0);
        gl_FragColor = vec4(vColor, mix(daylight, coverage, uDark));
      }
    `,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 5
  return points
}
