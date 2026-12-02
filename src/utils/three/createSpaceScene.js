import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildAstronaut, buildSatellite, buildShip, glowTexture } from './astronaut.js'
import {
  BASIC_VERTEX,
  PLANET_FRAGMENT,
  ATMOS_FRAGMENT,
  RING_FRAGMENT,
  NEBULA_FRAGMENT,
  STAR_VERTEX,
  STAR_FRAGMENT,
  SHOOT_FRAGMENT,
} from './spaceShaders.js'

/*
 * Escena espacial de fondo:
 * - Astronauta detallado (ver astronaut.js) que flota en el hero, saluda y mira al cursor.
 * - Al hacer scroll llega una nave, el astronauta la aborda y la nave viaja
 *   hasta el planeta, donde se queda en órbita. Al volver arriba, regresa.
 * - Gigante gaseoso con anillos, nebulosa, campo de estrellas, un satélite
 *   y estrellas fugaces.
 */

const PALETTES = {
  dark: {
    suit: '#f1f4f9',
    suitShade: '#c9d1de',
    accent: '#6366f1',
    accent2: '#22d3ee',
    visor: '#1b1f5e',
    planetA: '#3730a3',
    planetB: '#7c3aed',
    planetC: '#38d5f5',
    atmosphere: '#7c8cff',
    ring: '#c4b5fd',
    ring2: '#67e8f9',
    nebulaA: '#4338ca',
    nebulaB: '#a21caf',
    nebulaC: '#0891b2',
    nebulaOpacity: 0.55,
    stars: ['#ffffff', '#ffffff', '#c7d2fe', '#a5f3fc', '#fde68a', '#f5d0fe'],
    starOpacity: 1,
    keyLight: 2.6,
    rimLight: '#8b5cf6',
    hemi: 0.35,
    env: 0.5,
    exposure: 1.05,
  },
  light: {
    suit: '#ffffff',
    suitShade: '#d5dde9',
    accent: '#4f46e5',
    accent2: '#0891b2',
    visor: '#1e2470',
    planetA: '#4338ca',
    planetB: '#a855f7',
    planetC: '#67e8f9',
    atmosphere: '#818cf8',
    ring: '#7c3aed',
    ring2: '#0891b2',
    nebulaA: '#818cf8',
    nebulaB: '#e879f9',
    nebulaC: '#22d3ee',
    nebulaOpacity: 0.22,
    stars: ['#475569', '#6366f1', '#0891b2', '#a855f7'],
    starOpacity: 0.6,
    keyLight: 2.2,
    rimLight: '#6366f1',
    hemi: 0.8,
    env: 0.85,
    exposure: 1.0,
  },
}

const smooth = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

function shader(track, fragmentShader, uniforms, extra = {}) {
  return track(new THREE.ShaderMaterial({ vertexShader: BASIC_VERTEX, fragmentShader, uniforms, ...extra }))
}

function buildPlanet(track) {
  const group = new THREE.Group()
  const planetUniforms = {
    uA: { value: new THREE.Color() },
    uB: { value: new THREE.Color() },
    uC: { value: new THREE.Color() },
    uTime: { value: 0 },
  }
  const planet = new THREE.Mesh(track(new THREE.SphereGeometry(1, 96, 64)), shader(track, PLANET_FRAGMENT, planetUniforms))
  group.add(planet)

  const atmosUniforms = { uColor: { value: new THREE.Color() }, uIntensity: { value: 1 } }
  group.add(
    new THREE.Mesh(
      track(new THREE.SphereGeometry(1.2, 64, 48)),
      shader(track, ATMOS_FRAGMENT, atmosUniforms, {
        transparent: true,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  )

  const inner = 1.35
  const outer = 2.45
  const ringUniforms = {
    uColor: { value: new THREE.Color() },
    uColor2: { value: new THREE.Color() },
    uInner: { value: inner },
    uOuter: { value: outer },
    uOpacity: { value: 0.8 },
  }
  const ring = new THREE.Mesh(
    track(new THREE.RingGeometry(inner, outer, 200, 1)),
    shader(track, RING_FRAGMENT, ringUniforms, { transparent: true, side: THREE.DoubleSide, depthWrite: false }),
  )
  ring.rotation.set(Math.PI / 2.3, 0.2, 0)
  group.add(ring)

  group.rotation.z = 0.32
  return { group, planet, planetUniforms, atmosUniforms, ringUniforms }
}

function buildStars(track, count, pixelRatio) {
  const positions = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 64
    positions[i * 3 + 1] = (Math.random() - 0.5) * 96
    // Siempre detrás del planeta (z = -13) para que no se dibujen sobre él
    positions[i * 3 + 2] = -16 - Math.random() * 12
    sizes[i] = Math.random() < 0.05 ? 4.5 + Math.random() * 3.5 : 0.9 + Math.random() * 2
    phases[i] = Math.random()
  }
  const geometry = track(new THREE.BufferGeometry())
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  const uniforms = { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio }, uOpacity: { value: 1 } }
  const material = track(
    new THREE.ShaderMaterial({ vertexShader: STAR_VERTEX, fragmentShader: STAR_FRAGMENT, uniforms, transparent: true, depthWrite: false }),
  )
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  function setColors(palette) {
    const tmp = new THREE.Color()
    for (let i = 0; i < count; i++) {
      tmp.set(palette[Math.floor(phases[i] * 997) % palette.length])
      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }
    geometry.attributes.aColor.needsUpdate = true
  }
  return { points, uniforms, material, setColors }
}

function buildShootingStars(track, n) {
  const geometry = track(new THREE.PlaneGeometry(3.4, 0.035))
  const items = []
  for (let i = 0; i < n; i++) {
    const uniforms = { uLife: { value: 0 }, uColor: { value: new THREE.Color('#ffffff') } }
    const material = shader(track, SHOOT_FRAGMENT, uniforms, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.visible = false
    items.push({ mesh, uniforms, life: 0, speed: 0, dir: new THREE.Vector3(), wait: 2 + Math.random() * 6 })
  }
  return items
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ isDark: () => boolean, isMobile: () => boolean, animate: boolean }} options
 */
export function createSpaceScene(canvas, options) {
  const disposables = []
  const track = (obj) => {
    disposables.push(obj)
    return obj
  }

  const mobileAtStart = options.isMobile()
  const pixelRatio = Math.min(window.devicePixelRatio, mobileAtStart ? 1.5 : 2)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(pixelRatio)
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTexture
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  camera.position.set(0, 0, 10)

  // Luces: sol cálido, contraluz violeta y relleno cian (rebote del planeta)
  const hemi = new THREE.HemisphereLight('#c7d2fe', '#0b0a2a', 0.35)
  const key = new THREE.DirectionalLight('#fff4e0', 2.6)
  key.position.set(5, 6, 6)
  const rim = new THREE.DirectionalLight('#8b5cf6', 4)
  rim.position.set(-6, 1, -5)
  const fill = new THREE.PointLight('#22d3ee', 10, 14, 2)
  fill.position.set(-2, -4, 3)
  scene.add(hemi, key, rim, fill)

  // Nebulosa
  const nebulaUniforms = {
    uA: { value: new THREE.Color() },
    uB: { value: new THREE.Color() },
    uC: { value: new THREE.Color() },
    uTime: { value: 0 },
    uOpacity: { value: 0.5 },
  }
  const nebula = new THREE.Mesh(
    track(new THREE.PlaneGeometry(110, 70)),
    shader(track, NEBULA_FRAGMENT, nebulaUniforms, { transparent: true, depthWrite: false }),
  )
  nebula.position.z = -30
  scene.add(nebula)

  const stars = buildStars(track, mobileAtStart ? 900 : 2600, pixelRatio)
  scene.add(stars.points)

  // Sol lejano que justifica la luz principal
  const sun = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: track(glowTexture()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })),
  )
  sun.scale.setScalar(9)
  scene.add(sun)

  const planet = buildPlanet(track)
  scene.add(planet.group)

  const astro = buildAstronaut(track)
  const astroWrap = new THREE.Group()
  astroWrap.add(astro.root)
  scene.add(astroWrap)

  const satellite = buildSatellite(track)
  satellite.scale.setScalar(0.55)
  astroWrap.add(satellite)

  const ship = buildShip(track)
  scene.add(ship.group)

  const shooting = buildShootingStars(track, mobileAtStart ? 1 : 3)
  shooting.forEach((s) => scene.add(s.mesh))

  // Estado
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
  const heroPos = new THREE.Vector3()
  const dockPos = new THREE.Vector3()
  const startPos = new THREE.Vector3()
  const orbitWorld = new THREE.Vector3()
  const shipTarget = new THREE.Vector3()
  const prevShipPos = new THREE.Vector3()
  const velocity = new THREE.Vector3()
  const aim = new THREE.Object3D()
  const dockQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.1, 0.25, -0.12, 'YXZ'))
  let shipScale = 1
  const phase = { arrive: 0, board: 0, travel: 0 }
  const windowPos = new THREE.Vector3()
  let scrollY = 0
  let scrollProgress = 0
  let rafId = 0
  let running = false
  let firstFrame = true
  let elapsed = options.animate ? 0 : 1.2
  let last = 0
  let screenTimer = 0
  let screenColor = '#22d3ee'

  function applyTheme() {
    const dark = options.isDark()
    const pal = dark ? PALETTES.dark : PALETTES.light
    const m = astro.mats
    m.suit.color.set(pal.suit)
    m.shade.color.set(pal.suitShade)
    m.accent.color.set(pal.accent)
    m.accent2.color.set(pal.accent2)
    m.accent2.emissive.set(pal.accent2)
    m.accent2.emissiveIntensity = 0.9
    m.visor.color.set(pal.visor)
    m.glow.color.set(pal.accent2)
    Object.values(m).forEach((mat) => {
      if ('envMapIntensity' in mat) mat.envMapIntensity = pal.env
    })
    m.visor.envMapIntensity = 1.6
    m.metal.envMapIntensity = 1.2
    astro.flameUniforms.uColor.value.set(pal.accent2)
    astro.glowSprites.forEach((s) => s.material.color.set(pal.accent2))
    screenColor = pal.accent2
    astro.screen.draw(elapsed, screenColor)

    planet.planetUniforms.uA.value.set(pal.planetA)
    planet.planetUniforms.uB.value.set(pal.planetB)
    planet.planetUniforms.uC.value.set(pal.planetC)
    planet.atmosUniforms.uColor.value.set(pal.atmosphere)
    planet.atmosUniforms.uIntensity.value = dark ? 0.55 : 0.4
    planet.ringUniforms.uColor.value.set(pal.ring)
    planet.ringUniforms.uColor2.value.set(pal.ring2)
    planet.ringUniforms.uOpacity.value = dark ? 1.0 : 0.7

    nebulaUniforms.uA.value.set(pal.nebulaA)
    nebulaUniforms.uB.value.set(pal.nebulaB)
    nebulaUniforms.uC.value.set(pal.nebulaC)
    nebulaUniforms.uOpacity.value = pal.nebulaOpacity
    nebula.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending

    stars.setColors(pal.stars)
    stars.uniforms.uOpacity.value = pal.starOpacity
    stars.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    ship.mats.accent.color.set(pal.accent)
    ship.mats.accent2.color.set(pal.accent2)
    ship.mats.glow.color.set(pal.accent2)
    ship.flameUniforms.uColor.value.set(pal.accent2)
    ship.glow.material.color.set(pal.accent2)
    Object.values(ship.mats).forEach((mat) => {
      if ('envMapIntensity' in mat) mat.envMapIntensity = pal.env
    })
    sun.material.color.set(dark ? '#ffe9c7' : '#ffffff')
    sun.material.opacity = dark ? 0.55 : 0.0

    hemi.intensity = pal.hemi
    key.intensity = pal.keyLight
    rim.color.set(pal.rimLight)
    renderer.toneMappingExposure = pal.exposure
    shooting.forEach((s) => {
      s.mesh.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
      s.uniforms.uColor.value.set(dark ? '#ffffff' : '#6366f1')
    })
    if (!running) render(0)
  }

  function layout() {
    const mobile = options.isMobile()
    planet.group.scale.setScalar(mobile ? 1.9 : 2.8)
    planet.group.userData.base = mobile ? new THREE.Vector3(-2.4, -9.4, -12) : new THREE.Vector3(-10.4, -7.4, -13)
    // Cuánto sube el planeta a lo largo de toda la página
    planet.group.userData.travel = mobile ? 1.6 : 8.6
    sun.position.set(mobile ? 5 : 15, mobile ? 12 : 9, -24)
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = camera.aspect < 0.8 ? 12 : 10
    camera.updateProjectionMatrix()
    layout()
    if (!running) render(0)
  }

  function spawnShootingStar(s) {
    const fromLeft = Math.random() < 0.5
    s.mesh.position.set((fromLeft ? -1 : 1) * (6 + Math.random() * 6), 3 + Math.random() * 5, -6 - Math.random() * 4)
    s.dir.set(fromLeft ? 1 : -1, -0.35 - Math.random() * 0.3, 0).normalize()
    s.mesh.rotation.z = Math.atan2(s.dir.y, s.dir.x)
    s.speed = 10 + Math.random() * 8
    s.life = 0
    s.mesh.visible = true
  }

  function render(dt) {
    elapsed += dt
    const t = elapsed

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2.5)
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2.5)

    const mobile = options.isMobile()
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
    const halfW = halfH * camera.aspect
    const k = firstFrame ? 1 : 1 - Math.pow(0.002, dt)

    // Fases según cuántas pantallas se ha bajado. Cada una avanza con una
    // velocidad máxima y en orden (llega → aborda → despega), así la secuencia
    // se ve completa aunque el scroll sea muy rápido, y se revierte al subir.
    const h = scrollY / Math.max(1, window.innerHeight)
    const wantArrive = smooth(0.03, 0.22, h)
    const wantBoard = smooth(0.22, 0.48, h)
    const wantTravel = smooth(0.56, 1.25, h)
    if (firstFrame) {
      phase.arrive = wantArrive
      phase.board = wantBoard
      phase.travel = wantTravel
    } else {
      const step = (v, target, rate) => v + THREE.MathUtils.clamp(target - v, -rate * dt, rate * dt)
      phase.arrive = step(phase.arrive, phase.board > 0.02 ? 1 : wantArrive, 1.1)
      phase.board = step(phase.board, phase.travel > 0.02 ? 1 : phase.arrive > 0.95 ? wantBoard : 0, 0.55)
      phase.travel = step(phase.travel, phase.board > 0.98 ? wantTravel : 0, 0.5)
    }
    const arrive = phase.arrive
    const board = smooth(0, 1, phase.board)
    const travel = smooth(0, 1, phase.travel)

    // Planeta con parallax (va primero: la órbita depende de su posición)
    const base = planet.group.userData.base
    if (base) planet.group.position.set(base.x - pointer.x * 0.25, base.y + scrollProgress * planet.group.userData.travel - pointer.y * 0.15, base.z)
    planet.group.updateMatrixWorld()
    const ang = t * 0.55
    orbitWorld.set(Math.cos(ang) * 1.3, Math.sin(ang) * 0.32, Math.sin(ang) * 1.3).applyMatrix4(planet.group.matrixWorld)

    // Nave: fuera de pantalla → junto al astronauta → órbita del planeta
    const heroScale = mobile ? 0.62 : 1.05
    heroPos.set(mobile ? 0 : halfW * 0.48, mobile ? 2.0 : 0.05, mobile ? -1 : 0)
    dockPos.set(heroPos.x - (mobile ? 0.2 : 1.55) * heroScale, heroPos.y - (mobile ? 1.9 : 0.2) * heroScale, heroPos.z - 0.4)
    startPos.set(halfW + 3, -halfH - 3, -1)
    shipTarget.copy(startPos).lerp(dockPos, arrive).lerp(orbitWorld, travel)
    const orbitScale = planet.group.scale.x * 0.13
    const shipScaleTarget = THREE.MathUtils.lerp(heroScale * 1.05, orbitScale, travel)

    prevShipPos.copy(ship.group.position)
    const follow = firstFrame ? 1 : travel > 0.995 ? 1 - Math.pow(0.00001, dt) : k
    ship.group.position.lerp(shipTarget, follow)
    shipScale += (shipScaleTarget - shipScale) * k
    ship.group.scale.setScalar(shipScale)

    // Orientación: apunta hacia donde se mueve; atracada queda vertical
    velocity.copy(ship.group.position).sub(prevShipPos)
    const speed = dt > 0 ? velocity.length() / dt : 0
    if (speed > 0.15) {
      aim.position.copy(ship.group.position)
      aim.lookAt(prevShipPos.copy(ship.group.position).add(velocity))
      ship.group.quaternion.slerp(aim.quaternion, firstFrame ? 1 : Math.min(1, dt * 5))
    } else if (travel < 0.01) {
      ship.group.quaternion.slerp(dockQuat, Math.min(1, dt * 3))
    }
    ship.group.visible = arrive > 0.001
    // El piloto aparece en la cabina al terminar de abordar, y saluda
    const seated = smooth(0.8, 1, board)
    ship.pilot.visible = seated > 0.01
    ship.pilot.scale.setScalar(Math.max(0.001, seated))
    ship.pilot.rotation.z = Math.sin(t * 1.6) * 0.12
    ship.pilot.userData.hand.position.x = 0.105 + Math.sin(t * 6) * 0.012
    ship.pilot.userData.hand.rotation.z = Math.sin(t * 6) * 0.5
    ship.flameUniforms.uTime.value = t
    const shipThrust = THREE.MathUtils.clamp(0.25 + speed * 0.22, 0.25, 1.5)
    ship.flame.scale.set(1, shipThrust, 1)
    ship.glow.scale.setScalar(0.7 + shipThrust * 0.7)

    // Astronauta: flota en el hero y se encoge hacia la nave al abordar
    const vx = 0
    // Vuela hasta la cabina y se encoge al entrar por la ventana
    ship.group.updateMatrixWorld()
    windowPos.set(0, 0, 0)
    ship.pilot.getWorldPosition(windowPos)
    const enter = smooth(0, 0.85, board)
    astroWrap.position.set(
      THREE.MathUtils.lerp(heroPos.x + pointer.x * 0.25, windowPos.x, enter),
      THREE.MathUtils.lerp(heroPos.y + Math.sin(t * 0.8) * 0.18 * (1 - enter) + pointer.y * 0.2, windowPos.y, enter),
      THREE.MathUtils.lerp(heroPos.z, windowPos.z + 0.3, enter),
    )
    astroWrap.scale.setScalar(Math.max(0.0001, heroScale * (1 - smooth(0.25, 0.9, board) * 0.94)))
    astroWrap.visible = board < 0.9
    firstFrame = false

    // Flotación en gravedad cero, siempre de frente a la cámara
    astro.root.rotation.set(
      0.1 + Math.sin(t * 0.5) * 0.12 + pointer.y * 0.15,
      -0.35 + Math.sin(t * 0.3) * 0.22 + pointer.x * 0.35 - board * 1.2,
      0.18 + Math.sin(t * 0.4 + 1) * 0.1,
    )

    // Cabeza siguiendo al cursor
    astro.head.rotation.y += (pointer.x * 0.5 - astro.head.rotation.y) * Math.min(1, dt * 4)
    astro.head.rotation.x += (-pointer.y * 0.3 - astro.head.rotation.x) * Math.min(1, dt * 4)

    // Saludo con el brazo derecho; el resto flota
    astro.rightArm.shoulder.rotation.z = 2.5 + Math.sin(t * 3.2) * 0.25
    astro.rightArm.elbow.rotation.z = 0.5 + Math.sin(t * 3.2 + 0.6) * 0.35
    astro.rightArm.hand.rotation.z = Math.sin(t * 3.2 + 1.2) * 0.3
    astro.leftArm.shoulder.rotation.x = 0.2 + Math.sin(t * 0.9) * 0.15
    astro.leftArm.elbow.rotation.x = -0.5 + Math.sin(t * 0.9 + 1) * 0.12
    astro.leftLeg.hip.rotation.x = -0.35 + Math.sin(t * 0.7) * 0.12
    astro.leftLeg.knee.rotation.x = 0.7 + Math.sin(t * 0.7 + 0.8) * 0.12
    astro.rightLeg.hip.rotation.x = 0.15 + Math.sin(t * 0.7 + 2) * 0.12
    astro.rightLeg.knee.rotation.x = 0.35 + Math.sin(t * 0.7 + 2.8) * 0.1

    // Propulsores, luces y pantalla
    astro.flameUniforms.uTime.value = t
    const thrust = 0.75 + Math.min(1, Math.abs(vx) * 30) * 0.9 + Math.sin(t * 1.7) * 0.12
    astro.flames.forEach((f) => f.scale.set(1, thrust, 1))
    astro.glowSprites[0].scale.setScalar(0.55 + thrust * 0.25)
    astro.glowSprites[1].scale.setScalar(0.55 + thrust * 0.25)
    const blink = 0.5 + 0.5 * Math.sin(t * 4)
    astro.antennaTip.scale.setScalar(0.8 + blink * 0.5)
    astro.glowSprites[2].material.opacity = 0.3 + blink * 0.6
    astro.buttons[0].visible = Math.sin(t * 2.1) > -0.3
    astro.buttons[2].visible = Math.sin(t * 1.3 + 1) > -0.5
    screenTimer += dt
    if (screenTimer > 0.066) {
      screenTimer = 0
      astro.screen.draw(t, screenColor)
    }

    // Satélite orbitando al astronauta
    satellite.position.set(Math.cos(t * 0.45) * 1.5, Math.sin(t * 0.45) * 1.1 + 0.6, Math.sin(t * 0.45) * 1.9)
    satellite.rotation.set(0.4, t * 0.3, 0.2)
    satellite.userData.light.visible = Math.sin(t * 5) > 0.2

    // Planeta, nebulosa y estrellas
    planet.planet.rotation.y = t * 0.03
    planet.planetUniforms.uTime.value = t
    nebulaUniforms.uTime.value = t
    nebula.position.set(-pointer.x * 0.6, scrollY * 0.0012 - pointer.y * 0.4, -30)
    stars.uniforms.uTime.value = t
    stars.points.position.set(-pointer.x * 0.4, scrollY * 0.0035, 0)

    shooting.forEach((s) => {
      if (!s.mesh.visible) {
        s.wait -= dt
        if (s.wait <= 0) spawnShootingStar(s)
        return
      }
      s.life += dt * 0.9
      s.mesh.position.addScaledVector(s.dir, s.speed * dt)
      s.uniforms.uLife.value = Math.min(s.life, 1)
      if (s.life >= 1) {
        s.mesh.visible = false
        s.wait = 3 + Math.random() * 8
      }
    })

    renderer.render(scene, camera)
  }

  function loop(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016
    last = now
    render(dt)
    rafId = requestAnimationFrame(loop)
  }

  function onPointerMove(e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1)
  }

  function onVisibility() {
    if (document.hidden) stop()
    else start()
  }

  function start() {
    if (running || !options.animate) return
    running = true
    last = 0
    rafId = requestAnimationFrame(loop)
  }

  function stop() {
    running = false
    cancelAnimationFrame(rafId)
  }

  function setScroll(progress, y) {
    scrollProgress = progress
    scrollY = y
    if (!running) render(0)
  }

  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)

  resize()
  applyTheme()
  if (options.animate) start()
  else render(0)

  function dispose() {
    stop()
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('visibilitychange', onVisibility)
    disposables.forEach((d) => d.dispose?.())
    envTexture.dispose()
    renderer.dispose()
  }

  return { setScroll, applyTheme, dispose, start, stop }
}
