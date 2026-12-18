import * as THREE from "three"
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"
import { OutputPass } from "three/addons/postprocessing/OutputPass.js"
import { RenderPass } from "three/addons/postprocessing/RenderPass.js"
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js"
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js"

import { createChapterParticles } from "./chapter-particles"
import {
  OPENING,
  computeScrollProgress,
  measureChapterAnchors,
  PROJECT_RIM_COLORS,
  type ChapterAnchor,
} from "./chapters"
import {
  createHorizonGridMaterial,
  createParticleMaterial,
  FilmicPostShader,
} from "./shaders"

export type WorldEngineOptions = {
  onFirstFrame?: () => void
  onContextLost?: () => void
}

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt))
}

// Bloom and film grain run at the size of the drawing buffer, including on 4K displays.
function renderRatio(width: number, height: number) {
  const pixels = width < 768 ? 600_000 : 1_600_000
  return Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(pixels / (width * height)))
}

function readIsDarkTheme(): boolean {
  return document.documentElement.classList.contains("dark")
}

/** Single WebGL scene shared by the scroll chapters on this page. */
export class CinematicWorldEngine {
  private readonly canvas: HTMLCanvasElement
  private readonly options: WorldEngineOptions

  private readonly renderer: THREE.WebGLRenderer
  private readonly scene: THREE.Scene
  private readonly camera: THREE.PerspectiveCamera
  private readonly composer: EffectComposer
  private readonly bloomPass: UnrealBloomPass
  private readonly filmicPass: ShaderPass
  private readonly timer = new THREE.Timer()
  private elapsed = 0
  private orbitTime = 0
  private slowFrames = 0
  private renderScale = 1

  private readonly pathRig = new THREE.Object3D()
  private readonly inputRig = new THREE.Object3D()
  private readonly worldRoot = new THREE.Group()

  private readonly gridMaterial: THREE.ShaderMaterial
  private readonly particleMaterial: THREE.ShaderMaterial
  private readonly disposableGeometries: THREE.BufferGeometry[] = []

  private readonly story: ReturnType<typeof createChapterParticles>
  private readonly heroWindow: SVGSVGElement | null
  private heroCenterY = 0
  private readonly projectWindow: HTMLElement | null
  private readonly stackWindow: HTMLElement | null
  private readonly projectColor = new THREE.Color()
  private readonly layerWeights = new THREE.Vector4()
  private travel = 0
  private targetTravel = 0
  private anchors: ChapterAnchor[] = []
  private isMobile = false
  private firstFrameFired = false
  private destroyed = false
  private paused = false

  // Scroll & interactive state (no React re-renders)
  private targetScrollProgress = 0
  private smoothScrollProgress = 0
  private scrollVelocity = 0
  private lastScrollY = 0
  private shockProgress = 1
  private corePulse = 0

  private readonly pointerNdc = new THREE.Vector2(0, 0)
  private readonly smoothPointer = new THREE.Vector2(0, 0)
  private pointerStrength = 0
  private pointerTargetStrength = 0
  private isDark = true
  private themeMix = 1 // 1 = dark, 0 = light

  // Pre-allocated scratch math objects (zero allocations in animate loop)
  private readonly raycaster = new THREE.Raycaster()
  private readonly groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 2.35)
  private readonly pointerWorld = new THREE.Vector3(0, -2.35, 0)
  private readonly scratchVecA = new THREE.Vector3()
  private readonly scratchVecB = new THREE.Vector3()
  private readonly scratchColorA = new THREE.Color()
  private readonly scratchColorB = new THREE.Color()
  private readonly darkBgColor = new THREE.Color(0x06070b)
  private readonly lightBgColor = new THREE.Color(0xf4f4ef)
  private readonly darkGridColor = new THREE.Color(0x2d3548)
  private readonly lightGridColor = new THREE.Color(0xb8beca)
  private readonly darkParticleBase = new THREE.Color(0x94a3b8)
  private readonly lightParticleBase = new THREE.Color(0x475569)
  private readonly darkGold = new THREE.Color(0xf5c518)
  private readonly lightGold = new THREE.Color(0xd99b08)

  private resizeObserver: ResizeObserver | null = null
  private themeObserver: MutationObserver | null = null
  private anchorTimer: number | null = null

  constructor(canvas: HTMLCanvasElement, options: WorldEngineOptions = {}) {
    this.canvas = canvas
    this.options = options
    this.isMobile = window.innerWidth < 768
    this.isDark = readIsDarkTheme()
    this.themeMix = this.isDark ? 1 : 0

    const width = Math.max(1, window.innerWidth)
    const height = Math.max(1, window.innerHeight)
    const dpr = renderRatio(width, height)

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    })
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(width, height, false)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = this.isDark ? 1.05 : 0.96

    this.scene = new THREE.Scene()
    const initialBg = this.isDark ? this.darkBgColor : this.lightBgColor
    this.scene.background = initialBg.clone()

    // Camera Rig hierarchy: pathRig -> inputRig -> camera
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80)
    this.pathRig.add(this.inputRig)
    this.inputRig.add(this.camera)
    this.scene.add(this.pathRig)

    this.heroWindow = document.querySelector(".orbital-sketch")
    this.projectWindow = document.querySelector("[data-project-window]")
    this.stackWindow = document.querySelector("[data-stack-window]")
    this.story = createChapterParticles(this.isMobile)
    this.scene.add(this.story)
    const id = this.projectWindow?.closest<HTMLElement>("[data-project]")?.dataset.project
    this.projectColor.setHex(PROJECT_RIM_COLORS[id ?? "uctalent"] ?? 0xf5c518)
    this.story.material.uniforms.uProject.value.copy(this.projectColor)

    // World Hierarchy
    this.scene.add(this.worldRoot)
    const environmentGroup = new THREE.Group()
    environmentGroup.name = "environment"
    const atmosphereGroup = new THREE.Group()
    atmosphereGroup.name = "atmosphere"
    this.worldRoot.add(environmentGroup, atmosphereGroup)

    // Horizon grid
    const gridGeo = new THREE.PlaneGeometry(52, 52, this.isMobile ? 56 : 96, this.isMobile ? 56 : 96)
    this.disposableGeometries.push(gridGeo)
    this.gridMaterial = createHorizonGridMaterial()
    const gridMesh = new THREE.Mesh(gridGeo, this.gridMaterial)
    gridMesh.rotation.x = -Math.PI / 2
    gridMesh.position.y = -2.35
    gridMesh.matrixAutoUpdate = false
    gridMesh.updateMatrix()
    environmentGroup.add(gridMesh)

    // GPU particle field
    const pCount = this.isMobile ? 520 : 1400
    const positions = new Float32Array(pCount * 3)
    const scales = new Float32Array(pCount)
    const phases = new Float32Array(pCount)
    const accents = new Float32Array(pCount)

    for (let i = 0; i < pCount; i += 1) {
      const r = 2.2 + Math.random() * 14.5
      const theta = Math.random() * Math.PI * 2
      const y = (Math.random() - 0.38) * 9.5
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(theta) * r
      scales[i] = 0.55 + Math.random() * 1.45
      phases[i] = Math.random() * Math.PI * 2
      accents[i] = Math.random() > 0.72 ? 1.0 : 0.0
    }

    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    pGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1))
    pGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1))
    pGeo.setAttribute("aAccent", new THREE.BufferAttribute(accents, 1))
    this.disposableGeometries.push(pGeo)

    this.particleMaterial = createParticleMaterial()
    this.particleMaterial.uniforms.uPixelRatio.value = dpr
    const particles = new THREE.Points(pGeo, this.particleMaterial)
    particles.frustumCulled = false
    atmosphereGroup.add(particles)

    // EffectComposer owns its half-float targets. Avoid a second MSAA framebuffer.
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.23,
      0.42,
      1.04
    )
    this.composer.addPass(this.bloomPass)
    this.filmicPass = new ShaderPass(FilmicPostShader)
    this.composer.addPass(this.filmicPass)
    this.composer.addPass(new OutputPass())

    // Initial calibration & listeners
    this.lastScrollY = window.scrollY
    this.onResize()
    this.smoothScrollProgress = this.targetScrollProgress

    this.syncThemeUniforms(this.themeMix)
    this.bindEvents()
    this.timer.connect(document)
    this.renderer.setAnimationLoop(this.animate)
  }

  private bindEvents() {
    window.addEventListener("scroll", this.onScroll, { passive: true })
    window.addEventListener("pointermove", this.onPointerMove, { passive: true })
    window.addEventListener("pointerdown", this.onPointerDown, { passive: true })
    document.addEventListener("pointerleave", this.onPointerLeave)
    document.addEventListener("visibilitychange", this.onVisibilityChange)
    window.addEventListener("portfolio:project-stage", this.onProjectStage as EventListener)
    this.canvas.addEventListener("webglcontextlost", this.onWebglContextLost)

    this.resizeObserver = new ResizeObserver((entries) => {
      if (entries.some((entry) => entry.target === this.canvas)) this.onResize()
      else this.measureChapters()
    })
    this.resizeObserver.observe(this.canvas)
    this.resizeObserver.observe(document.body)
    if (this.heroWindow) this.resizeObserver.observe(this.heroWindow)
    if (this.projectWindow) this.resizeObserver.observe(this.projectWindow)
    if (this.stackWindow) this.resizeObserver.observe(this.stackWindow)

    this.themeObserver = new MutationObserver(() => {
      this.isDark = readIsDarkTheme()
    })
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    // Re-measure anchors once fonts/images finish settling
    document.fonts?.ready.then(() => {
      if (!this.destroyed) {
        this.measureChapters()
      }
    })
    this.anchorTimer = window.setTimeout(() => {
      if (!this.destroyed) {
        this.measureChapters()
      }
    }, 650)
  }

  private measureChapters() {
    this.anchors = measureChapterAnchors()
    // Match the opening frame to its static sketch, even after a deep link.
    const { uOrigin, uRadius } = this.story.material.uniforms
    const rect = this.heroWindow?.getBoundingClientRect()
    const { innerWidth: width, innerHeight: height } = window
    if (rect?.width) {
      uOrigin.value.x = (rect.left + rect.width / 2 - width / 2) / height
      this.heroCenterY = rect.top + window.scrollY + rect.height / 2
      uRadius.value = rect.width * 0.44 / height
    } else {
      const side = this.isMobile ? 0.36 : 0.16
      uOrigin.value.set(side * width / height, 0.08)
      uRadius.value = Math.min(0.22, width * 0.37 / height)
    }
    this.targetScrollProgress = computeScrollProgress(window.scrollY, this.anchors)
    this.updateStoryLayout()
  }

  private updateStoryLayout() {
    const muted = this.isMobile ? 0.32 : 0.49
    const home = this.anchors.length > 0
    this.canvas.style.setProperty("--scene-opacity", home ? "1" : String(muted))
    if (!home) return

    // Read layout only on scroll or resize. The draw loop works entirely from uniforms.
    const { uOrigin, uWindow, uStack } = this.story.material.uniforms
    const height = Math.max(1, window.innerHeight)
    const width = window.innerWidth
    // Small screens reserve an inline slot below the CTAs. Follow it offscreen
    // until the particles re-enter as the profile helix.
    const offset = width < 1024 ? window.scrollY : 0
    uOrigin.value.y = Math.min(0.75, 0.5 - (this.heroCenterY - offset) / height)
    const measure = (el: HTMLElement | null, value: THREE.Vector4) => {
      const rect = el?.getBoundingClientRect()
      if (!rect?.width) {
        value.set(0, 0, width / height, 0.6)
        return
      }
      value.set(
        (rect.left + rect.width / 2 - width / 2) / height,
        THREE.MathUtils.clamp(0.5 - (rect.top + rect.height / 2) / height, -1, 1),
        rect.width / height,
        rect.height / height
      )
    }
    measure(this.projectWindow, uWindow.value)
    measure(this.stackWindow, uStack.value)
    const start = this.anchors[2].top
    const distance = this.anchors[3].top - start - height
    this.targetTravel = THREE.MathUtils.clamp((window.scrollY - start) / Math.max(1, distance), 0, 1)
  }

  private readonly onScroll = () => {
    const sy = window.scrollY
    const dy = sy - this.lastScrollY
    this.lastScrollY = sy
    this.scrollVelocity = THREE.MathUtils.clamp(
      this.scrollVelocity + dy * 0.0025,
      -1.2,
      1.2
    )
    this.targetScrollProgress = computeScrollProgress(sy, this.anchors)
    this.updateStoryLayout()
  }

  private readonly onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return
    this.pointerNdc.set(
      (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      -(event.clientY / Math.max(1, window.innerHeight)) * 2 + 1
    )
    this.pointerTargetStrength = 1
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    this.pointerNdc.set(
      (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      -(event.clientY / Math.max(1, window.innerHeight)) * 2 + 1
    )
    this.raycaster.setFromCamera(this.pointerNdc, this.camera)
    if (this.raycaster.ray.intersectPlane(this.groundPlane, this.scratchVecA) !== null) {
      this.gridMaterial.uniforms.uShockOrigin.value.copy(this.scratchVecA)
      this.shockProgress = 0
    }
    this.corePulse = 1
  }

  private readonly onPointerLeave = () => {
    this.pointerTargetStrength = 0
  }

  private readonly onVisibilityChange = () => {
    if (document.hidden) {
      this.paused = true
      this.renderer.setAnimationLoop(null)
    } else if (!this.destroyed) {
      this.paused = false
      this.renderer.setAnimationLoop(this.animate)
    }
  }

  private readonly onProjectStage = (event: CustomEvent<{ id?: string }>) => {
    const id = event.detail?.id
    if (id && PROJECT_RIM_COLORS[id]) this.projectColor.setHex(PROJECT_RIM_COLORS[id])
    this.corePulse = Math.max(this.corePulse, 0.72)
  }

  private readonly onWebglContextLost = (event: Event) => {
    event.preventDefault()
    this.renderer.setAnimationLoop(null)
    this.options.onContextLost?.()
  }

  private readonly onResize = () => {
    if (this.destroyed) return
    const width = Math.max(1, window.innerWidth)
    const height = Math.max(1, window.innerHeight)
    this.isMobile = width < 768
    const dpr = renderRatio(width, height) * this.renderScale
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    if (this.renderer.getPixelRatio() !== dpr) {
      this.renderer.setPixelRatio(dpr)
      this.composer.setPixelRatio(dpr)
    }
    this.renderer.setSize(width, height, false)
    this.composer.setSize(width, height)
    this.particleMaterial.uniforms.uPixelRatio.value = dpr
    const uniforms = this.story.material.uniforms
    uniforms.uDpr.value = Math.max(0.85, dpr)
    uniforms.uAspect.value = width / height
    uniforms.uMobile.value = width < 1024 ? 1 : 0
    this.measureChapters()
  }

  private syncThemeUniforms(mixVal: number) {
    // mixVal: 1 = dark, 0 = light
    this.scratchColorA.copy(this.lightBgColor).lerp(this.darkBgColor, mixVal)
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(this.scratchColorA)
    }
    this.gridMaterial.uniforms.uGridColor.value
      .copy(this.lightGridColor)
      .lerp(this.darkGridColor, mixVal)

    this.scratchColorB.copy(this.lightGold).lerp(this.darkGold, mixVal)
    this.gridMaterial.uniforms.uAccentColor.value.copy(this.scratchColorB)

    this.particleMaterial.uniforms.uColorBase.value
      .copy(this.lightParticleBase)
      .lerp(this.darkParticleBase, mixVal)
    this.particleMaterial.uniforms.uColorAccent.value.copy(this.scratchColorB)

    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(0.95, 1.06, mixVal)
    this.bloomPass.strength = 0.23 * mixVal
    this.filmicPass.uniforms.uDaylight.value = 1 - mixVal
    this.filmicPass.uniforms.uVignette.value = THREE.MathUtils.lerp(0.12, 0.35, mixVal)
    this.filmicPass.uniforms.uGrain.value = THREE.MathUtils.lerp(0.008, 0.015, mixVal)
  }

  private readonly animate = () => {
    if (this.destroyed || this.paused) return

    this.timer.update()
    const dt = Math.min(this.timer.getDelta(), 0.15)
    // Lower only the backing buffer if the device consistently misses 30 fps.
    // Ignore isolated shader compilation, navigation and tab-switch stalls.
    if (this.renderScale > 0.6) {
      this.slowFrames = dt > 0.036 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 2)
      if (this.slowFrames >= 14) {
        this.slowFrames = 0
        this.renderScale *= 0.76
        this.onResize()
      }
    }

    // Cap visual time after a long frame. Scroll still catches up in real time.
    const step = Math.min(dt, 0.05)
    this.elapsed += step
    const elapsed = this.elapsed

    // Smooth chapter & theme state
    this.smoothScrollProgress = damp(
      this.smoothScrollProgress,
      this.targetScrollProgress,
      10.0,
      dt
    )
    this.scrollVelocity = damp(this.scrollVelocity, 0, 7.5, dt)
    this.corePulse = damp(this.corePulse, 0, 4.5, dt)

    if (this.shockProgress < 1) {
      this.shockProgress = Math.min(1, this.shockProgress + dt * 0.78)
    }

    const targetThemeMix = this.isDark ? 1 : 0
    // The page already reveals the new theme with a circular transition.
    // Match its text and canvas on the same frame instead of fading twice.
    if (this.themeMix !== targetThemeMix) {
      this.themeMix = targetThemeMix
      this.syncThemeUniforms(this.themeMix)
    }

    // Damped pointer parallax
    this.smoothPointer.x = damp(this.smoothPointer.x, this.pointerNdc.x, 6.0, dt)
    this.smoothPointer.y = damp(this.smoothPointer.y, this.pointerNdc.y, 6.0, dt)
    this.pointerStrength = damp(this.pointerStrength, this.pointerTargetStrength, 5.0, dt)

    const progress = this.smoothScrollProgress
    const pose = this.isMobile ? OPENING.mobile : OPENING.desktop
    const opening = Math.exp(-elapsed * 1.45)
    this.pathRig.position.fromArray(pose.position)
    this.pathRig.position.z -= 0.68 * opening + progress * 0.52
    this.pathRig.position.z += 0.13 * Math.sin(elapsed * 0.38)
    this.camera.fov = pose.fov + Math.min(Math.abs(this.scrollVelocity) * 1.8, 2.6)
    this.camera.updateProjectionMatrix()

    // Local pointer parallax on inputRig (never pollutes pathRig)
    const parallaxScale = this.isMobile ? 0.12 : 0.42
    this.inputRig.position.set(
      this.smoothPointer.x * parallaxScale,
      this.smoothPointer.y * parallaxScale * 0.65,
      0
    )
    this.pathRig.updateMatrixWorld()
    this.camera.lookAt(pose.target[0], pose.target[1], pose.target[2])
    this.camera.updateMatrixWorld()

    // Keep orbit phase continuous while scrolling and clicking. The same points
    // form the hero, helix, project frames, stack and closing wave.
    const collapse = THREE.MathUtils.smoothstep(progress, 0.04, 0.55)
    const hero = 1 - collapse
    this.orbitTime += step * (1 + 0.43 * Math.abs(this.scrollVelocity) + 1.2 * this.corePulse)
    const u = this.story.material.uniforms
    u.uOrbitTime.value = this.orbitTime
    u.uPointer.value.copy(this.smoothPointer).multiplyScalar(this.pointerStrength)
    u.uTime.value = elapsed
    u.uProgress.value = progress
    u.uPulse.value = this.corePulse
    u.uDark.value = this.themeMix
    if (progress > 1) {
      const response = 1 - Math.exp(-dt * 8)
      const layer = Number(this.stackWindow?.dataset.layer ?? 0)
      this.layerWeights.set(0, 0, 0, 0).setComponent(layer, 1)
      u.uLayer.value.lerp(this.layerWeights, response)
      u.uProject.value.lerp(this.projectColor, response)
      this.travel = damp(this.travel, this.targetTravel, 9, dt)
      u.uTravel.value = this.travel
    }

    // Raycast pointer onto horizon plane for interactive terrain spotlight
    if (this.pointerStrength > 0.01) {
      this.raycaster.setFromCamera(this.smoothPointer, this.camera)
      if (this.raycaster.ray.intersectPlane(this.groundPlane, this.scratchVecB) !== null) {
        this.pointerWorld.lerp(this.scratchVecB, 0.25)
      }
    }

    // Update shader uniforms
    const backdrop = this.anchors.length > 0 && window.innerWidth < 1024 ? 0.25 : 1
    this.gridMaterial.uniforms.uOpacity.value = (0.55 + this.themeMix * 0.37) * (0.09 + 0.91 * hero) * backdrop
    this.particleMaterial.uniforms.uOpacity.value = (0.42 + this.themeMix * 0.36) * (0.26 + 0.74 * hero) * backdrop
    this.gridMaterial.uniforms.uTime.value = elapsed
    this.gridMaterial.uniforms.uScroll.value = this.smoothScrollProgress
    this.gridMaterial.uniforms.uPointerWorld.value.copy(this.pointerWorld)
    this.gridMaterial.uniforms.uPointerStrength.value = this.pointerStrength
    this.gridMaterial.uniforms.uShockProgress.value = this.shockProgress

    this.particleMaterial.uniforms.uTime.value = elapsed
    this.particleMaterial.uniforms.uSwirl.value = 0.22 + 0.5 * collapse

    this.filmicPass.uniforms.uTime.value = elapsed
    this.filmicPass.uniforms.uVelocity.value = this.scrollVelocity

    this.composer.render()

    if (!this.firstFrameFired) {
      this.firstFrameFired = true
      this.options.onFirstFrame?.()
    }
  }

  public destroy() {
    if (this.destroyed) return
    this.destroyed = true

    this.renderer.setAnimationLoop(null)
    if (this.anchorTimer) window.clearTimeout(this.anchorTimer)

    window.removeEventListener("scroll", this.onScroll)
    window.removeEventListener("pointermove", this.onPointerMove)
    window.removeEventListener("pointerdown", this.onPointerDown)
    document.removeEventListener("pointerleave", this.onPointerLeave)
    document.removeEventListener("visibilitychange", this.onVisibilityChange)
    window.removeEventListener("portfolio:project-stage", this.onProjectStage as EventListener)
    this.canvas.removeEventListener("webglcontextlost", this.onWebglContextLost)
    this.resizeObserver?.disconnect()
    this.themeObserver?.disconnect()

    for (const geo of this.disposableGeometries) {
      geo.dispose()
    }
    this.story.geometry.dispose()
    this.story.material.dispose()
    this.gridMaterial.dispose()
    this.particleMaterial.dispose()
    this.timer.disconnect()
    this.timer.dispose()
    for (const pass of this.composer.passes) pass.dispose()
    this.composer.dispose()
    this.renderer.dispose()
  }
}
