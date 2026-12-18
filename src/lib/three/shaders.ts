import * as THREE from "three"

/**
 * Procedural horizon grid shader:
 * - multi-harmonic height field + click shockwave ripple
 * - anti-aliased grid lines via screen-space derivatives (fwidth)
 * - pointer world-space spotlight + Solar Gold telemetry wave
 */
export function createHorizonGridMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uGridColor: { value: new THREE.Color(0x2a3040) },
      uAccentColor: { value: new THREE.Color(0xf5c518) },
      uPointerWorld: { value: new THREE.Vector3(0, -2.35, 0) },
      uPointerStrength: { value: 0 },
      uShockOrigin: { value: new THREE.Vector3(0, -2.35, 0) },
      uShockProgress: { value: 1 },
      uOpacity: { value: 0.9 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uScroll;
      uniform vec3 uPointerWorld;
      uniform float uPointerStrength;
      uniform vec3 uShockOrigin;
      uniform float uShockProgress;

      varying vec3 vWorldPos;
      varying float vElevation;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        float d = length(world.xz);

        float waveA = sin(world.x * 0.35 + uTime * 0.45 + uScroll * 0.8) * 0.18;
        float waveB = cos(world.z * 0.32 - uTime * 0.38) * 0.18;
        float ridge = sin((world.x + world.z) * 0.18 + uTime * 0.25) * 0.24;
        float horizonBowl = smoothstep(2.0, 20.0, d) * (waveA + waveB + ridge);

        float pDist = length(world.xz - uPointerWorld.xz);
        float pointerDip = -exp(-pDist * pDist * 0.14) * 0.28 * uPointerStrength;

        float sDist = length(world.xz - uShockOrigin.xz);
        float edge = sDist - uShockProgress * 18.0;
        float shockRing = exp(-edge * edge * 0.45) * (1.0 - uShockProgress);
        float shockLift = shockRing * 0.38;

        world.y += horizonBowl + pointerDip + shockLift;
        vWorldPos = world.xyz;
        vElevation = horizonBowl + shockLift;

        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uGridColor;
      uniform vec3 uAccentColor;
      uniform vec3 uPointerWorld;
      uniform float uPointerStrength;
      uniform vec3 uShockOrigin;
      uniform float uShockProgress;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying float vElevation;

      float gridLine(vec2 coord, float scale, float width) {
        vec2 p = coord * scale;
        vec2 grid = abs(fract(p - 0.5) - 0.5) / fwidth(p);
        float line = min(grid.x, grid.y);
        return 1.0 - min(line / width, 1.0);
      }

      void main() {
        float minor = gridLine(vWorldPos.xz, 0.8, 1.15);
        float major = gridLine(vWorldPos.xz, 0.2, 1.4);

        float radialFade = 1.0 - smoothstep(6.0, 22.0, length(vWorldPos.xz));
        float pDist = length(vWorldPos.xz - uPointerWorld.xz);
        float spot = exp(-pDist * pDist * 0.11) * uPointerStrength;

        float sDist = length(vWorldPos.xz - uShockOrigin.xz);
        float edge = sDist - uShockProgress * 18.0;
        float shockBand = exp(-edge * edge * 0.65) * (1.0 - uShockProgress);

        float sweep = 0.5 + 0.5 * sin(vWorldPos.z * 0.25 - uTime * 1.15);
        float pulseLine = major * pow(sweep, 6.0);

        vec3 baseCol = mix(uGridColor, uAccentColor, clamp(spot * 0.85 + shockBand * 1.2 + pulseLine * 0.65, 0.0, 1.0));
        float alpha = (minor * 0.22 + major * 0.48 + spot * 0.42 + shockBand * 0.65 + max(0.0, vElevation) * 0.12) * radialFade * uOpacity;

        if (alpha < 0.004) discard;
        gl_FragColor = vec4(baseCol, clamp(alpha, 0.0, 0.92));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

/**
 * Custom GPU atmospheric bokeh particles.
 */
export function createParticleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uSwirl: { value: 0.25 },
      uColorBase: { value: new THREE.Color(0x9aa4b8) },
      uColorAccent: { value: new THREE.Color(0xf5c518) },
      uOpacity: { value: 0.72 },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aPhase;
      attribute float aAccent;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSwirl;

      varying float vAlpha;
      varying float vAccent;

      void main() {
        vec3 p = position;
        float angle = uTime * 0.08 * uSwirl + aPhase * 0.35;
        float c = cos(angle);
        float s = sin(angle);
        p.xz = mat2(c, -s, s, c) * p.xz;
        p.y += sin(uTime * 0.55 + aPhase) * 0.22;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        float dist = max(1.0, -mvPosition.z);

        gl_PointSize = aScale * uPixelRatio * (52.0 / dist);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.55 + 0.45 * sin(uTime * 1.5 + aPhase * 2.0);
        vAlpha = twinkle * (1.0 - smoothstep(4.0, 24.0, dist));
        vAccent = aAccent;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorBase;
      uniform vec3 uColorAccent;
      uniform float uOpacity;

      varying float vAlpha;
      varying float vAccent;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float r = length(uv);
        if (r > 0.5) discard;

        float soft = pow(1.0 - r * 2.0, 1.85);
        vec3 col = mix(uColorBase, uColorAccent, vAccent);
        gl_FragColor = vec4(col, soft * vAlpha * uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

/**
 * Filmic final pass before OutputPass:
 * - soft edge vignette
 * - micro chromatic dispersion scaled by scroll velocity
 * - temporal film grain to prevent dark banding
 */
export const FilmicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVelocity: { value: 0 },
    uDaylight: { value: 0 },
    uVignette: { value: 0.34 },
    uGrain: { value: 0.024 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVelocity;
    uniform float uDaylight;
    uniform float uVignette;
    uniform float uGrain;

    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);
      vec2 shift = centered * (0.0018 + min(abs(uVelocity), 1.0) * 0.0045) * dist;

      // Keep the ink edges sharp and lift only the paper highlights.
      shift *= 1.0 - uDaylight;
      float r = texture2D(tDiffuse, vUv + shift).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - shift).b;
      vec3 color = vec3(r, g, b);
      color += uDaylight * 0.65 * smoothstep(vec3(0.68), vec3(1.0), color);

      float vig = 1.0 - smoothstep(0.25, 0.95, dist);
      color *= mix(1.0 - uVignette, 1.0, vig);

      float grain = (rand(vUv + fract(uTime * 0.73)) - 0.5) * uGrain;
      color += grain;

      gl_FragColor = vec4(max(color, 0.0), 1.0);
    }
  `,
}
