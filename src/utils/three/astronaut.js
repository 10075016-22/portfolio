import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { FLAME_VERTEX, FLAME_FRAGMENT } from './spaceShaders.js'

/* ---------- Texturas generadas por canvas ---------- */

/** Relieve de tela acolchada: tejido fino + costuras horizontales. */
function fabricBumpTexture() {
  const size = 256
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  const img = ctx.getImageData(0, 0, size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const weave = (Math.sin(x * 1.57) + Math.sin(y * 1.57)) * 10
      const grain = (Math.random() - 0.5) * 34
      const quilt = Math.pow(Math.abs(Math.sin((y / size) * Math.PI * 4)), 0.35) * 46 - 30
      const v = 128 + weave + grain + quilt
      const i = (y * size + x) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(5, 5)
  return tex
}

/** Bandera de Colombia para el parche del brazo. */
function flagTexture() {
  const c = document.createElement('canvas')
  c.width = 96
  c.height = 64
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#FCD116'
  ctx.fillRect(0, 0, 96, 32)
  ctx.fillStyle = '#003893'
  ctx.fillRect(0, 32, 96, 16)
  ctx.fillStyle = '#CE1126'
  ctx.fillRect(0, 48, 96, 16)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Parche de misión circular con las iniciales. */
function missionPatchTexture() {
  const s = 128
  const c = document.createElement('canvas')
  c.width = c.height = s
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, s, s)
  g.addColorStop(0, '#4f46e5')
  g.addColorStop(0.5, '#9333ea')
  g.addColorStop(1, '#06b6d4')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(s / 2, s / 2, s / 2 - 8, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(s / 2, s / 2 + 6, 46, 14, -0.4, 0, Math.PI * 2)
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 46px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('SL', s / 2, s / 2 + 2)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Pantalla del pecho: se redibuja cada cierto tiempo con un pulso animado. */
function createScreen() {
  const c = document.createElement('canvas')
  c.width = 160
  c.height = 80
  const ctx = c.getContext('2d')
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  function draw(t, color) {
    ctx.fillStyle = '#050816'
    ctx.fillRect(0, 0, 160, 80)
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let x = 0; x <= 160; x += 2) {
      const ph = (x / 160) * 4 - t * 1.5
      const beat = Math.exp(-Math.pow(((ph % 1) + 1) % 1 - 0.5, 2) * 90)
      const y = 34 - beat * 22 * Math.sin(ph * 40) - Math.sin(x * 0.15 + t * 3) * 2
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = 'bold 15px monospace'
    ctx.fillText('SL-01', 8, 70)
    ctx.fillText('O₂ 98%', 92, 70)
    tex.needsUpdate = true
  }
  return { tex, draw }
}

export function glowTexture() {
  const size = 128
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.45)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(c)
}

/* ---------- Astronauta ---------- */

export function buildAstronaut(track) {
  const bump = track(fabricBumpTexture())
  const glowTex = track(glowTexture())
  const screen = createScreen()
  track(screen.tex)

  const fabric = (extra = {}) =>
    track(new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, bumpMap: bump, bumpScale: 2.2, ...extra }))

  const mats = {
    suit: fabric(),
    shade: fabric({ roughness: 0.75 }),
    accent: track(new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.35 })),
    accent2: track(new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 })),
    metal: track(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.22, metalness: 1 })),
    dark: track(new THREE.MeshStandardMaterial({ color: '#1e2433', roughness: 0.55, metalness: 0.5 })),
    rubber: track(new THREE.MeshStandardMaterial({ color: '#2b3142', roughness: 0.9, metalness: 0 })),
    visor: track(
      new THREE.MeshPhysicalMaterial({
        metalness: 1,
        roughness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        iridescence: 1,
        iridescenceIOR: 1.8,
        iridescenceThicknessRange: [200, 600],
      }),
    ),
    glow: track(new THREE.MeshBasicMaterial()),
    screen: track(new THREE.MeshBasicMaterial({ map: screen.tex })),
    flag: track(new THREE.MeshStandardMaterial({ map: track(flagTexture()), roughness: 0.8 })),
    patch: track(new THREE.MeshStandardMaterial({ map: track(missionPatchTexture()), roughness: 0.7 })),
  }

  const g = (geo) => track(geo)
  const mesh = (geo, mat, parent, pos, rot, scale) => {
    const m = new THREE.Mesh(geo, mat)
    if (pos) m.position.set(...pos)
    if (rot) m.rotation.set(...rot)
    if (scale) m.scale.set(...scale)
    parent.add(m)
    return m
  }
  const root = new THREE.Group()

  /* Torso */
  mesh(g(new THREE.CapsuleGeometry(0.52, 0.55, 12, 32)), mats.suit, root, null, null, [1, 1, 0.82])
  // Cinturón metálico con hebilla
  mesh(g(new THREE.TorusGeometry(0.475, 0.055, 12, 64)), mats.accent, root, [0, -0.3, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1])
  mesh(g(new RoundedBoxGeometry(0.2, 0.14, 0.06, 3, 0.02)), mats.metal, root, [0, -0.3, 0.42])
  // Arnés: correas que cruzan el pecho hacia la mochila
  const strapGeo = g(new THREE.TorusGeometry(0.5, 0.028, 8, 48, Math.PI))
  ;[-1, 1].forEach((s) => mesh(strapGeo, mats.rubber, root, [0.22 * s, 0.18, -0.02], [0, Math.PI / 2, 0], [0.84, 1.05, 1]))
  // Anillos de costura en la cintura
  mesh(g(new THREE.TorusGeometry(0.5, 0.018, 8, 64)), mats.shade, root, [0, -0.12, 0], [Math.PI / 2, 0, 0], [1, 0.82, 1])

  /* Unidad de control del pecho */
  const chest = new THREE.Group()
  chest.position.set(0, 0.1, 0.4)
  chest.rotation.x = -0.06
  root.add(chest)
  mesh(g(new RoundedBoxGeometry(0.54, 0.36, 0.12, 4, 0.04)), mats.shade, chest)
  mesh(g(new RoundedBoxGeometry(0.3, 0.15, 0.02, 2, 0.01)), mats.dark, chest, [-0.08, 0.06, 0.06])
  mesh(g(new THREE.PlaneGeometry(0.27, 0.125)), mats.screen, chest, [-0.08, 0.06, 0.072])
  const buttons = []
  const knobGeo = g(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 16))
  ;[0.02, -0.05, -0.12].forEach((y, i) => {
    buttons.push(mesh(knobGeo, i === 1 ? mats.accent2 : mats.glow, chest, [0.18, y + 0.09, 0.065], [Math.PI / 2, 0, 0]))
  })
  const switchGeo = g(new RoundedBoxGeometry(0.05, 0.03, 0.03, 2, 0.008))
  ;[-0.19, -0.11, -0.03].forEach((x) => mesh(switchGeo, mats.metal, chest, [x, -0.09, 0.065]))
  mesh(g(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20)), mats.metal, chest, [0.13, -0.1, 0.07], [Math.PI / 2, 0, 0])
  mesh(g(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20)), mats.accent, chest, [0.13, -0.1, 0.075], [Math.PI / 2, 0, 0])

  // Parche de misión
  mesh(g(new THREE.CircleGeometry(0.085, 32)), mats.patch, root, [0.27, 0.42, 0.345], [-0.42, 0.5, 0])

  /* Mangueras corrugadas del pecho a la mochila */
  ;[-1, 1].forEach((s) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24 * s, -0.04, 0.44),
      new THREE.Vector3(0.44 * s, -0.2, 0.34),
      new THREE.Vector3(0.56 * s, -0.24, -0.05),
      new THREE.Vector3(0.4 * s, -0.12, -0.42),
    ])
    mesh(g(new THREE.TubeGeometry(curve, 32, 0.034, 10)), mats.rubber, root)
    const ringGeo = g(new THREE.TorusGeometry(0.038, 0.009, 6, 14))
    for (let i = 1; i < 14; i++) {
      const u = i / 14
      const r = mesh(ringGeo, mats.dark, root)
      r.position.copy(curve.getPointAt(u))
      r.lookAt(curve.getPointAt(Math.min(1, u + 0.01)))
    }
    mesh(g(new THREE.CylinderGeometry(0.048, 0.048, 0.05, 16)), mats.metal, root, [0.24 * s, -0.04, 0.44], [Math.PI / 2, 0, 0])
  })

  /* Mochila de soporte vital */
  const pack = new THREE.Group()
  pack.position.set(0, 0.14, -0.54)
  root.add(pack)
  mesh(g(new RoundedBoxGeometry(0.86, 1.0, 0.4, 6, 0.1)), mats.shade, pack)
  mesh(g(new RoundedBoxGeometry(0.6, 0.22, 0.3, 4, 0.06)), mats.suit, pack, [0, 0.56, 0])
  mesh(g(new RoundedBoxGeometry(0.5, 0.5, 0.05, 3, 0.02)), mats.dark, pack, [0, 0.05, -0.2])
  const ventGeo = g(new RoundedBoxGeometry(0.4, 0.025, 0.02, 1, 0.005))
  for (let i = 0; i < 6; i++) mesh(ventGeo, mats.metal, pack, [0, -0.13 + i * 0.07, -0.23])
  const tankGeo = g(new THREE.CapsuleGeometry(0.1, 0.6, 8, 20))
  ;[-1, 1].forEach((s) => {
    mesh(tankGeo, mats.metal, pack, [0.5 * s, 0.02, 0])
    mesh(g(new THREE.TorusGeometry(0.105, 0.015, 8, 24)), mats.accent, pack, [0.5 * s, 0.2, 0], [Math.PI / 2, 0, 0])
    mesh(g(new THREE.TorusGeometry(0.105, 0.015, 8, 24)), mats.accent, pack, [0.5 * s, -0.16, 0], [Math.PI / 2, 0, 0])
    // Luces de posición
    mesh(g(new THREE.SphereGeometry(0.03, 12, 12)), s < 0 ? mats.glow : mats.accent2, pack, [0.36 * s, 0.6, -0.12])
  })

  // Propulsores con llama
  const flameUniforms = { uTime: { value: 0 }, uColor: { value: new THREE.Color() } }
  const flameMat = track(
    new THREE.ShaderMaterial({
      vertexShader: FLAME_VERTEX,
      fragmentShader: FLAME_FRAGMENT,
      uniforms: flameUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  )
  const glowSprites = []
  const flames = []
  ;[-1, 1].forEach((s) => {
    mesh(g(new THREE.CylinderGeometry(0.07, 0.11, 0.16, 20, 1, true)), mats.dark, pack, [0.24 * s, -0.56, -0.02])
    mesh(g(new THREE.TorusGeometry(0.11, 0.012, 8, 24)), mats.metal, pack, [0.24 * s, -0.64, -0.02], [Math.PI / 2, 0, 0])
    const flame = mesh(g(new THREE.ConeGeometry(0.085, 0.6, 20, 8, true)), flameMat, pack, [0.24 * s, -0.94, -0.02], [Math.PI, 0, 0])
    flames.push(flame)
    const sprite = new THREE.Sprite(
      track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })),
    )
    sprite.position.set(0.24 * s, -0.72, -0.02)
    sprite.scale.setScalar(0.7)
    pack.add(sprite)
    glowSprites.push(sprite)
  })

  /* Casco */
  const head = new THREE.Group()
  head.position.y = 0.94
  root.add(head)
  mesh(g(new THREE.SphereGeometry(0.6, 64, 48)), mats.suit, head)
  // Visor iridiscente con marco
  mesh(
    g(new THREE.SphereGeometry(0.5, 64, 40, Math.PI * 0.5 - Math.PI * 0.4, Math.PI * 0.8, Math.PI * 0.22, Math.PI * 0.48)),
    mats.visor,
    head,
    [0, 0, 0.17],
    null,
    [1.08, 1, 1],
  )
  mesh(g(new THREE.TorusGeometry(0.5, 0.04, 16, 80)), mats.accent, head, [0, -0.01, 0.4], null, [1.03, 0.79, 1])
  mesh(g(new THREE.TorusGeometry(0.5, 0.014, 8, 80)), mats.metal, head, [0, -0.01, 0.44], null, [0.96, 0.72, 1])
  // Reflejos de luz sobre el visor
  const hl = track(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }))
  mesh(g(new THREE.SphereGeometry(0.07, 16, 12)), hl, head, [0.2, 0.17, 0.59], [0, 0, -0.6], [1.5, 0.5, 0.12])
  mesh(g(new THREE.SphereGeometry(0.03, 12, 8)), hl, head, [0.31, 0.06, 0.55], null, [1, 1, 0.15])
  // Cresta superior y costuras del casco
  mesh(g(new THREE.TorusGeometry(0.6, 0.022, 8, 48, Math.PI * 0.75)), mats.shade, head, [0, 0, 0], [0, Math.PI / 2, Math.PI * 0.2])
  // Auriculares laterales con comunicador
  ;[-1, 1].forEach((s) => {
    mesh(g(new THREE.CylinderGeometry(0.17, 0.19, 0.1, 32)), mats.shade, head, [0.59 * s, 0, 0], [0, 0, Math.PI / 2])
    mesh(g(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 32)), mats.metal, head, [0.65 * s, 0, 0], [0, 0, Math.PI / 2])
    mesh(g(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 24)), mats.accent2, head, [0.675 * s, 0, 0], [0, 0, Math.PI / 2])
    // Linternas frontales
    mesh(g(new RoundedBoxGeometry(0.09, 0.07, 0.1, 2, 0.02)), mats.dark, head, [0.5 * s, 0.34, 0.24], [0, 0.5 * s, 0])
    mesh(g(new THREE.CircleGeometry(0.028, 16)), mats.glow, head, [0.525 * s, 0.34, 0.288], [0, 0.5 * s, 0])
  })
  // Antena
  mesh(g(new THREE.CylinderGeometry(0.03, 0.04, 0.06, 12)), mats.metal, head, [-0.33, 0.5, -0.05], [0, 0, 0.35])
  mesh(g(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8)), mats.dark, head, [-0.39, 0.68, -0.05], [0, 0, 0.35])
  const antennaTip = mesh(g(new THREE.SphereGeometry(0.04, 16, 16)), mats.glow, head, [-0.455, 0.86, -0.05])
  const antennaGlow = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })),
  )
  antennaGlow.position.copy(antennaTip.position)
  antennaGlow.scale.setScalar(0.35)
  head.add(antennaGlow)
  glowSprites.push(antennaGlow)

  // Anillo metálico del cuello con cierres
  mesh(g(new THREE.TorusGeometry(0.4, 0.075, 16, 64)), mats.metal, root, [0, 0.56, 0], [Math.PI / 2, 0, 0])
  mesh(g(new THREE.TorusGeometry(0.43, 0.03, 10, 64)), mats.accent, root, [0, 0.5, 0], [Math.PI / 2, 0, 0])
  const latchGeo = g(new RoundedBoxGeometry(0.07, 0.1, 0.05, 2, 0.015))
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5
    mesh(latchGeo, mats.dark, root, [Math.cos(a) * 0.47, 0.55, Math.sin(a) * 0.47], [0, -a + Math.PI / 2, 0])
  }

  /* Brazos */
  const ribGeo = g(new THREE.TorusGeometry(0.15, 0.026, 8, 28))
  const fingerGeo = g(new THREE.CapsuleGeometry(0.036, 0.085, 4, 10))
  function buildArm(side) {
    const shoulder = new THREE.Group()
    shoulder.position.set(0.58 * side, 0.32, 0)
    // Hombrera
    mesh(g(new THREE.SphereGeometry(0.2, 24, 16)), mats.shade, shoulder, [0, -0.02, 0])
    mesh(g(new THREE.TorusGeometry(0.17, 0.025, 8, 28)), mats.accent, shoulder, [0, -0.12, 0], [Math.PI / 2, 0, 0])
    mesh(g(new THREE.CapsuleGeometry(0.15, 0.3, 8, 20)), mats.suit, shoulder, [0, -0.26, 0])
    // Parche de bandera en el brazo izquierdo
    if (side < 0) mesh(g(new THREE.PlaneGeometry(0.15, 0.1)), mats.flag, shoulder, [-0.156, -0.26, 0], [0, -Math.PI / 2, 0])
    const elbow = new THREE.Group()
    elbow.position.y = -0.46
    shoulder.add(elbow)
    // Fuelle del codo
    ;[-0.045, 0, 0.045].forEach((y) => mesh(ribGeo, mats.shade, elbow, [0, y, 0], [Math.PI / 2, 0, 0]))
    mesh(g(new THREE.CapsuleGeometry(0.135, 0.26, 8, 20)), mats.suit, elbow, [0, -0.2, 0])
    // Puño metálico + anillo de color
    mesh(g(new THREE.CylinderGeometry(0.135, 0.125, 0.07, 28)), mats.metal, elbow, [0, -0.39, 0])
    mesh(g(new THREE.TorusGeometry(0.135, 0.02, 8, 28)), mats.accent, elbow, [0, -0.35, 0], [Math.PI / 2, 0, 0])
    // Guante con dedos
    const hand = new THREE.Group()
    hand.position.y = -0.5
    elbow.add(hand)
    mesh(g(new THREE.SphereGeometry(0.125, 20, 14)), mats.rubber, hand, null, null, [1, 1.05, 0.72])
    const fingers = []
    ;[-0.078, -0.026, 0.026, 0.078].forEach((x, i) => {
      const f = mesh(fingerGeo, mats.rubber, hand, [x, -0.13 - (i === 1 || i === 2 ? 0.015 : 0), 0.01], [0.2, 0, x * -1.5])
      fingers.push(f)
    })
    mesh(fingerGeo, mats.rubber, hand, [0.12 * -side, -0.02, 0.03], [0.2, 0, 1.0 * -side])
    mesh(g(new RoundedBoxGeometry(0.13, 0.09, 0.03, 2, 0.01)), mats.accent, hand, [0, 0.0, -0.085])
    root.add(shoulder)
    return { shoulder, elbow, hand, fingers }
  }
  const leftArm = buildArm(-1)
  const rightArm = buildArm(1)

  /* Piernas */
  const legRibGeo = g(new THREE.TorusGeometry(0.175, 0.03, 8, 28))
  function buildLeg(side) {
    const hip = new THREE.Group()
    hip.position.set(0.24 * side, -0.55, 0)
    mesh(g(new THREE.CapsuleGeometry(0.18, 0.32, 8, 20)), mats.suit, hip, [0, -0.25, 0])
    // Bolsillo del muslo
    mesh(g(new RoundedBoxGeometry(0.06, 0.2, 0.2, 3, 0.025)), mats.shade, hip, [0.17 * side, -0.26, 0.02])
    mesh(g(new RoundedBoxGeometry(0.065, 0.05, 0.21, 2, 0.015)), mats.accent, hip, [0.172 * side, -0.18, 0.02])
    const knee = new THREE.Group()
    knee.position.y = -0.5
    hip.add(knee)
    ;[-0.05, 0, 0.05].forEach((y) => mesh(legRibGeo, mats.shade, knee, [0, y, 0], [Math.PI / 2, 0, 0]))
    // Rodillera
    mesh(g(new RoundedBoxGeometry(0.2, 0.17, 0.07, 3, 0.03)), mats.dark, knee, [0, 0, 0.17])
    mesh(g(new THREE.CapsuleGeometry(0.16, 0.24, 8, 20)), mats.suit, knee, [0, -0.2, 0])
    // Bota: caña, cuerpo, puntera y suela con tacos
    mesh(g(new THREE.CylinderGeometry(0.175, 0.185, 0.1, 28)), mats.metal, knee, [0, -0.33, 0])
    mesh(g(new THREE.TorusGeometry(0.18, 0.022, 8, 28)), mats.accent, knee, [0, -0.29, 0], [Math.PI / 2, 0, 0])
    mesh(g(new RoundedBoxGeometry(0.36, 0.2, 0.48, 5, 0.09)), mats.shade, knee, [0, -0.45, 0.06])
    mesh(g(new RoundedBoxGeometry(0.3, 0.12, 0.2, 4, 0.05)), mats.rubber, knee, [0, -0.47, 0.24])
    mesh(g(new RoundedBoxGeometry(0.38, 0.07, 0.52, 3, 0.03)), mats.rubber, knee, [0, -0.56, 0.06])
    const treadGeo = g(new RoundedBoxGeometry(0.34, 0.035, 0.06, 1, 0.01))
    for (let i = 0; i < 5; i++) mesh(treadGeo, mats.dark, knee, [0, -0.605, -0.14 + i * 0.1])
    // Correa de la bota
    mesh(g(new RoundedBoxGeometry(0.375, 0.05, 0.3, 2, 0.02)), mats.accent, knee, [0, -0.4, 0.02])
    root.add(hip)
    return { hip, knee }
  }
  const leftLeg = buildLeg(-1)
  const rightLeg = buildLeg(1)

  /* Pose base de gravedad cero */
  leftArm.shoulder.rotation.set(0.2, 0, -0.55)
  leftArm.elbow.rotation.set(-0.5, 0, 0)
  rightArm.shoulder.rotation.set(0, 0, 2.5)
  rightArm.elbow.rotation.set(0, 0, 0.5)
  leftLeg.hip.rotation.set(-0.35, 0, -0.12)
  leftLeg.knee.rotation.set(0.7, 0, 0)
  rightLeg.hip.rotation.set(0.15, 0, 0.14)
  rightLeg.knee.rotation.set(0.35, 0, 0)

  return { root, head, mats, buttons, antennaTip, leftArm, rightArm, leftLeg, rightLeg, flameUniforms, flames, glowSprites, screen }
}

/* ---------- Satélite ---------- */

function solarPanelTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 64
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#0b1d4d'
  ctx.fillRect(0, 0, 128, 64)
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 4; y++) {
      const g = ctx.createLinearGradient(x * 16, y * 16, x * 16 + 16, y * 16 + 16)
      g.addColorStop(0, '#1d4ed8')
      g.addColorStop(1, '#0c2a7a')
      ctx.fillStyle = g
      ctx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function buildSatellite(track) {
  const group = new THREE.Group()
  const foil = track(new THREE.MeshStandardMaterial({ color: '#e0b35a', metalness: 1, roughness: 0.32 }))
  const metal = track(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 1, roughness: 0.25 }))
  const panelMat = track(
    new THREE.MeshStandardMaterial({ map: track(solarPanelTexture()), metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }),
  )
  const body = new THREE.Mesh(track(new RoundedBoxGeometry(0.34, 0.34, 0.5, 3, 0.04)), foil)
  group.add(body)
  const armGeo = track(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 8))
  const panelGeo = track(new THREE.BoxGeometry(0.7, 0.012, 0.34))
  ;[-1, 1].forEach((s) => {
    const arm = new THREE.Mesh(armGeo, metal)
    arm.rotation.z = Math.PI / 2
    arm.position.x = 0.29 * s
    group.add(arm)
    const panel = new THREE.Mesh(panelGeo, panelMat)
    panel.position.x = 0.76 * s
    panel.rotation.x = 0.4
    group.add(panel)
  })
  const dish = new THREE.Mesh(track(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.35)), metal)
  dish.material.side = THREE.DoubleSide
  dish.rotation.x = Math.PI
  dish.position.set(0, 0.36, 0.05)
  group.add(dish)
  const feed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6)), metal)
  feed.position.set(0, 0.25, 0.05)
  group.add(feed)
  const light = new THREE.Mesh(track(new THREE.SphereGeometry(0.025, 10, 10)), track(new THREE.MeshBasicMaterial({ color: '#f87171' })))
  light.position.set(0, -0.19, 0.2)
  group.add(light)
  group.userData.light = light
  return group
}

/* ---------- Nave ---------- */

/**
 * Cohete con la nariz hacia +Z (para orientarlo con lookAt).
 * Devuelve también la llama del motor y el piloto visible por la ventana.
 */
export function buildShip(track) {
  const group = new THREE.Group()
  const model = new THREE.Group()
  model.rotation.x = Math.PI / 2 // el modelo se construye con la nariz en +Y
  group.add(model)

  const mats = {
    hull: track(new THREE.MeshPhysicalMaterial({ color: '#f4f6fa', roughness: 0.35, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 })),
    accent: track(new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 })),
    accent2: track(new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 })),
    metal: track(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.22, metalness: 1 })),
    dark: track(new THREE.MeshStandardMaterial({ color: '#1e2433', roughness: 0.5, metalness: 0.6 })),
    glass: track(
      new THREE.MeshPhysicalMaterial({ color: '#bfdbfe', roughness: 0.02, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.2, depthWrite: false }),
    ),
    pilot: track(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.25 })),
    pilotVisor: track(new THREE.MeshPhysicalMaterial({ color: '#1b1f5e', metalness: 1, roughness: 0.05, iridescence: 1, iridescenceIOR: 1.8 })),
    interior: track(new THREE.MeshBasicMaterial({ color: '#0a1235' })),
    glow: track(new THREE.MeshBasicMaterial()),
  }
  const g = (geo) => track(geo)
  const add = (geo, mat, pos, rot, scale) => {
    const m = new THREE.Mesh(geo, mat)
    if (pos) m.position.set(...pos)
    if (rot) m.rotation.set(...rot)
    if (scale) m.scale.set(...scale)
    model.add(m)
    return m
  }
  const lathe = (pts, mat) => add(g(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48)), mat)

  // Fuselaje y nariz
  lathe([[0.2, -0.82], [0.27, -0.7], [0.33, -0.4], [0.34, 0.1], [0.31, 0.45], [0.25, 0.72]], mats.hull)
  lathe([[0.25, 0.72], [0.19, 0.9], [0.11, 1.05], [0.04, 1.14], [0, 1.16]], mats.accent)
  // Franjas y juntas
  add(g(new THREE.TorusGeometry(0.255, 0.014, 8, 48)), mats.metal, [0, 0.72, 0], [Math.PI / 2, 0, 0])
  add(g(new THREE.TorusGeometry(0.338, 0.02, 8, 48)), mats.accent2, [0, -0.12, 0], [Math.PI / 2, 0, 0])
  add(g(new THREE.TorusGeometry(0.333, 0.012, 8, 48)), mats.metal, [0, -0.4, 0], [Math.PI / 2, 0, 0])
  // Punta con antena
  add(g(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6)), mats.metal, [0, 1.25, 0])
  add(g(new THREE.SphereGeometry(0.022, 10, 10)), mats.glow, [0, 1.36, 0])

  // Cabina: interior oscuro, piloto visible y cúpula de cristal
  const WIN_Y = 0.26
  add(g(new THREE.TorusGeometry(0.175, 0.032, 12, 48)), mats.metal, [0, WIN_Y, 0.315])
  const boltGeo = g(new THREE.SphereGeometry(0.012, 8, 8))
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    add(boltGeo, mats.dark, [Math.cos(a) * 0.175, WIN_Y + Math.sin(a) * 0.175, 0.348])
  }
  add(g(new THREE.CircleGeometry(0.165, 40)), mats.interior, [0, WIN_Y, 0.322])
  const pilot = new THREE.Group()
  pilot.position.set(0, WIN_Y - 0.02, 0.33)
  const helmet = new THREE.Mesh(g(new THREE.SphereGeometry(0.115, 28, 20)), mats.pilot)
  helmet.scale.set(1, 1, 0.3)
  const pilotVisor = new THREE.Mesh(g(new THREE.SphereGeometry(0.085, 24, 16)), mats.pilotVisor)
  pilotVisor.position.set(0, 0.005, 0.022)
  pilotVisor.scale.set(1.05, 0.78, 0.3)
  const visorRim = new THREE.Mesh(g(new THREE.TorusGeometry(0.088, 0.01, 8, 32)), mats.accent)
  visorRim.position.set(0, 0.005, 0.03)
  visorRim.scale.set(1.05, 0.78, 1)
  const shine = new THREE.Mesh(g(new THREE.CircleGeometry(0.018, 12)), mats.glow)
  shine.position.set(0.035, 0.03, 0.05)
  // Mano saludando desde la cabina
  const hand = new THREE.Mesh(g(new THREE.SphereGeometry(0.035, 12, 10)), mats.dark)
  hand.position.set(0.105, -0.07, 0.02)
  hand.scale.set(1, 1.2, 0.4)
  pilot.add(helmet, pilotVisor, visorRim, shine, hand)
  pilot.userData.hand = hand
  model.add(pilot)
  const dome = add(g(new THREE.SphereGeometry(0.165, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)), mats.glass, [0, WIN_Y, 0.322], [Math.PI / 2, 0, 0])
  dome.scale.set(1, 0.3, 1)
  // Ventanas laterales pequeñas
  ;[-1, 1].forEach((s) => {
    add(g(new THREE.TorusGeometry(0.06, 0.015, 8, 24)), mats.metal, [0.335 * s, 0.25, 0], [0, (Math.PI / 2) * s, 0])
    add(g(new THREE.CircleGeometry(0.055, 20)), mats.glass, [0.34 * s, 0.25, 0], [0, (Math.PI / 2) * s, 0])
  })

  // Aletas
  const finShape = new THREE.Shape()
  finShape.moveTo(0, 0.35)
  finShape.quadraticCurveTo(0.34, 0.05, 0.36, -0.42)
  finShape.lineTo(0.18, -0.3)
  finShape.lineTo(0, -0.28)
  finShape.closePath()
  const finGeo = g(new THREE.ExtrudeGeometry(finShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }))
  finGeo.translate(0, 0, -0.02)
  for (let i = 0; i < 3; i++) {
    const pivot = new THREE.Group()
    pivot.rotation.y = (i / 3) * Math.PI * 2 + Math.PI / 2
    const fin = new THREE.Mesh(finGeo, mats.accent)
    fin.position.set(0.3, -0.5, 0)
    pivot.add(fin)
    model.add(pivot)
  }

  // Motor
  add(g(new THREE.CylinderGeometry(0.16, 0.24, 0.2, 32, 1, true)), mats.dark, [0, -0.92, 0])
  add(g(new THREE.TorusGeometry(0.24, 0.018, 8, 32)), mats.metal, [0, -1.02, 0], [Math.PI / 2, 0, 0])
  add(g(new THREE.CircleGeometry(0.16, 24)), mats.glow, [0, -0.86, 0], [Math.PI / 2, 0, 0])

  const flameUniforms = { uTime: { value: 0 }, uColor: { value: new THREE.Color() } }
  const flame = add(
    g(new THREE.ConeGeometry(0.2, 1.3, 24, 10, true)),
    track(
      new THREE.ShaderMaterial({
        vertexShader: FLAME_VERTEX,
        fragmentShader: FLAME_FRAGMENT,
        uniforms: flameUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    ),
    [0, -1.66, 0],
    [Math.PI, 0, 0],
  )
  // La llama crece desde la tobera, no desde su centro
  flame.geometry.translate(0, 0.65, 0)
  flame.position.y = -1.0

  const glow = new THREE.Sprite(
    track(new THREE.SpriteMaterial({ map: track(glowTexture()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })),
  )
  glow.position.set(0, -1.15, 0)
  glow.scale.setScalar(1.3)
  model.add(glow)

  return { group, mats, pilot, flame, flameUniforms, glow }
}
