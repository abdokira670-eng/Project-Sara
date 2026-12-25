import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function loadPixelTexture(loader, url, repeatX = 1, repeatY = 1) {
  const tex = loader.load(url);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function createPixelHeartTexture(color = '#ff4fa3', border = '#6e1038') {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const pattern = [
    '................',
    '..bbbb....bbbb..',
    '.bccccb..bccccb.',
    'bcwccccbbccccccb',
    'bcwccccccccccccb',
    'bccccccccccccccb',
    'bccccccccccccccb',
    '.bccccccccccccb.',
    '..bccccccccccb..',
    '...bccccccccb...',
    '....bccccccb....',
    '.....bccccb.....',
    '......bccb......',
    '.......bb.......',
    '................',
    '................',
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = pattern[y][x];
      if (ch === 'b') ctx.fillStyle = border;
      else if (ch === 'c') ctx.fillStyle = color;
      else if (ch === 'w') ctx.fillStyle = '#ffd6eb';
      else continue;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTwilightSkyCapTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#0d051a');
  grad.addColorStop(0.55, '#1c0b34');
  grad.addColorStop(0.85, '#3b154c');
  grad.addColorStop(1, 'rgba(59, 21, 76, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowTexture(innerColor, outerColor = 'rgba(0,0,0,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, innerColor.replace(/[\d.]+\)$/, '0.35)'));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWetReflectionTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);

  const bands = [
    { x: 14, w: 20, color: 'rgba(255, 79, 163, 0.36)' },
    { x: 36, w: 14, color: 'rgba(255, 160, 64, 0.34)' },
    { x: 56, w: 16, color: 'rgba(176, 85, 255, 0.28)' },
    { x: 78, w: 16, color: 'rgba(255, 92, 92, 0.34)' },
    { x: 98, w: 18, color: 'rgba(255, 178, 86, 0.38)' },
  ];

  for (let y = 0; y < 256; y += 4) {
    for (const b of bands) {
      const wave = Math.sin(y * 0.14 + b.x) * 3;
      const alphaScale = 0.45 + 0.55 * Math.abs(Math.sin(y * 0.08 + b.x * 0.3));
      ctx.fillStyle = b.color;
      ctx.globalAlpha = alphaScale;
      ctx.fillRect(Math.round(b.x + wave), y, b.w, 2);
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 16, 4, 32, 16, 28);
  grad.addColorStop(0, 'rgba(8, 3, 18, 0.72)');
  grad.addColorStop(0.65, 'rgba(12, 4, 24, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 32);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export default function SeoulCityScene({ isPaused, dimmed, onFirstInteract }) {
  const containerRef = useRef(null);
  const pausedRef = useRef(isPaused);
  const onFirstInteractRef = useRef(onFirstInteract);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    onFirstInteractRef.current = onFirstInteract;
  }, [onFirstInteract]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0d051a');
    scene.fog = new THREE.FogExp2('#230e3b', 0.022);

    // Low-angle ground-level trailing camera (worm's-eye view)
    const isPortrait = container.clientWidth < container.clientHeight;
    const camera = new THREE.PerspectiveCamera(
      isPortrait ? 65 : 53,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );
    camera.position.set(0, 0.88, 4.65);
    camera.lookAt(0, 1.95, -24);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'scene-canvas';
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();

    // ================= 1. DISTANT SEOUL TWILIGHT SKY & NAMSAN TOWER =================
    const skyTex = loadPixelTexture(loader, '/assets/seoul_skyline.png');
    const skyPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 26),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false })
    );
    skyPlane.position.set(0, 11.2, -54);
    scene.add(skyPlane);

    const skyCap = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 32),
      new THREE.MeshBasicMaterial({
        map: createTwilightSkyCapTexture(),
        transparent: true,
        depthWrite: false,
        fog: false,
      })
    );
    skyCap.position.set(0, 31.5, -53.2);
    scene.add(skyCap);

    const horizonGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 14),
      new THREE.MeshBasicMaterial({
        map: createGlowTexture('rgba(255, 110, 165, 0.48)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    horizonGlow.position.set(0, 4.5, -50);
    scene.add(horizonGlow);

    // ================= 2. WET ASPHALT ROAD & SIDEWALKS =================
    const roadTex = loadPixelTexture(loader, '/assets/road_tile.png', 1, 14);
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 68),
      new THREE.MeshBasicMaterial({ map: roadTex })
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, -26);
    scene.add(roadMesh);

    const wetReflTex = createWetReflectionTexture();
    const wetReflMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 66),
      new THREE.MeshBasicMaterial({
        map: wetReflTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    wetReflMesh.rotation.x = -Math.PI / 2;
    wetReflMesh.position.set(0, 0.015, -26);
    scene.add(wetReflMesh);

    const sidewalkTexL = loadPixelTexture(loader, '/assets/sidewalk_tile.png', 1, 20);
    const sidewalkTexR = loadPixelTexture(loader, '/assets/sidewalk_tile.png', 1, 20);
    const swGeo = new THREE.PlaneGeometry(3.2, 68);

    const swLeft = new THREE.Mesh(swGeo, new THREE.MeshBasicMaterial({ map: sidewalkTexL }));
    swLeft.rotation.x = -Math.PI / 2;
    swLeft.position.set(-4.3, 0.06, -26);
    scene.add(swLeft);

    const swRight = new THREE.Mesh(swGeo, new THREE.MeshBasicMaterial({ map: sidewalkTexR }));
    swRight.rotation.x = -Math.PI / 2;
    swRight.position.set(4.3, 0.06, -26);
    scene.add(swRight);

    // ================= 3. ENDLESS LOOPING CITY CORRIDOR =================
    const bldgLeftTex = loadPixelTexture(loader, '/assets/buildings_left.png');
    const bldgRightTex = loadPixelTexture(loader, '/assets/buildings_right.png');
    const extraTex = loadPixelTexture(loader, '/assets/extra_elements.png');
    const tree1Tex = loadPixelTexture(loader, '/assets/cherry_tree_1.png');
    const tree2Tex = loadPixelTexture(loader, '/assets/cherry_tree_2.png');

    const signTextures = [
      { tex: loadPixelTexture(loader, '/assets/sign_noraebang.png'), w: 1.5, h: 0.75, color: 'rgba(255, 80, 195, 0.55)' },
      { tex: loadPixelTexture(loader, '/assets/sign_hotel.png'), w: 1.2, h: 0.78, color: 'rgba(255, 110, 150, 0.5)' },
      { tex: loadPixelTexture(loader, '/assets/sign_pcbang.png'), w: 1.2, h: 0.78, color: 'rgba(130, 175, 255, 0.5)' },
      { tex: loadPixelTexture(loader, '/assets/sign_cafe.png'), w: 1.8, h: 0.78, color: 'rgba(255, 165, 80, 0.55)' },
      { tex: loadPixelTexture(loader, '/assets/sign_ramen.png'), w: 0.85, h: 1.55, color: 'rgba(255, 115, 75, 0.55)' },
      { tex: loadPixelTexture(loader, '/assets/sign_24h.png'), w: 0.72, h: 1.55, color: 'rgba(95, 185, 255, 0.55)' },
      { tex: loadPixelTexture(loader, '/assets/sign_hongdae.png'), w: 1.75, h: 0.68, color: 'rgba(110, 165, 255, 0.45)' },
    ];

    const lantern1Tex = loadPixelTexture(loader, '/assets/lantern_1.png');
    const lantern2Tex = loadPixelTexture(loader, '/assets/lantern_2.png');
    const warmGlowTex = createGlowTexture('rgba(255, 175, 75, 0.65)');
    const pinkGlowTex = createGlowTexture('rgba(255, 85, 175, 0.62)');

    const BLOCK_COUNT = 8;
    const BLOCK_LEN = 7.6;
    const TOTAL_LEN = BLOCK_COUNT * BLOCK_LEN;
    const Z_START = 7.5;

    const scrollingBlocks = [];
    const flickerSigns = [];
    const swayingLanterns = [];

    for (let i = 0; i < BLOCK_COUNT; i++) {
      const group = new THREE.Group();
      group.position.z = Z_START - i * BLOCK_LEN;

      const leftWall = new THREE.Mesh(
        new THREE.PlaneGeometry(BLOCK_LEN + 0.15, 4.6),
        new THREE.MeshBasicMaterial({ map: i % 2 === 0 ? bldgLeftTex : bldgRightTex })
      );
      leftWall.position.set(-4.35, 2.3, 0);
      leftWall.rotation.y = Math.PI / 2;
      group.add(leftWall);

      const leftUpper = new THREE.Mesh(
        new THREE.PlaneGeometry(BLOCK_LEN + 0.15, 3.8),
        new THREE.MeshBasicMaterial({ map: extraTex, color: new THREE.Color('#c8b2df') })
      );
      leftUpper.position.set(-4.38, 6.45, 0);
      leftUpper.rotation.y = Math.PI / 2;
      group.add(leftUpper);

      const rightWall = new THREE.Mesh(
        new THREE.PlaneGeometry(BLOCK_LEN + 0.15, 4.6),
        new THREE.MeshBasicMaterial({ map: i % 2 === 0 ? bldgRightTex : bldgLeftTex })
      );
      rightWall.position.set(4.35, 2.3, 0);
      rightWall.rotation.y = -Math.PI / 2;
      group.add(rightWall);

      const rightUpper = new THREE.Mesh(
        new THREE.PlaneGeometry(BLOCK_LEN + 0.15, 3.8),
        new THREE.MeshBasicMaterial({ map: extraTex, color: new THREE.Color('#d2b4e5') })
      );
      rightUpper.position.set(4.38, 6.45, 0);
      rightUpper.rotation.y = -Math.PI / 2;
      group.add(rightUpper);

      // Protruding neon signs
      const sL = signTextures[i % signTextures.length];
      const signL = new THREE.Mesh(
        new THREE.PlaneGeometry(sL.w, sL.h),
        new THREE.MeshBasicMaterial({ map: sL.tex, transparent: true, side: THREE.DoubleSide })
      );
      signL.position.set(-3.55, 3.3 + (i % 3) * 0.85, -1.2);
      group.add(signL);

      const glowL = new THREE.Mesh(
        new THREE.PlaneGeometry(sL.w * 2.1, sL.h * 2.1),
        new THREE.MeshBasicMaterial({
          map: createGlowTexture(sL.color),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glowL.position.set(-3.5, signL.position.y, -1.15);
      group.add(glowL);
      flickerSigns.push({ mesh: signL, glow: glowL, phase: i * 1.7 + 0.4 });

      const sR = signTextures[(i + 3) % signTextures.length];
      const signR = new THREE.Mesh(
        new THREE.PlaneGeometry(sR.w, sR.h),
        new THREE.MeshBasicMaterial({ map: sR.tex, transparent: true, side: THREE.DoubleSide })
      );
      signR.position.set(3.55, 3.6 + ((i + 1) % 3) * 0.8, 1.4);
      group.add(signR);

      const glowR = new THREE.Mesh(
        new THREE.PlaneGeometry(sR.w * 2.1, sR.h * 2.1),
        new THREE.MeshBasicMaterial({
          map: createGlowTexture(sR.color),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glowR.position.set(3.5, signR.position.y, 1.45);
      group.add(glowR);
      flickerSigns.push({ mesh: signR, glow: glowR, phase: i * 2.3 + 1.1 });

      // Warm glowing hanging lanterns
      const lSide = i % 2 === 0 ? -3.45 : 3.45;
      const lantern = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.88),
        new THREE.MeshBasicMaterial({
          map: i % 2 === 0 ? lantern1Tex : lantern2Tex,
          transparent: true,
          alphaTest: 0.15,
        })
      );
      lantern.position.set(lSide, 2.35, 2.2);
      group.add(lantern);

      const lGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 2.1),
        new THREE.MeshBasicMaterial({
          map: warmGlowTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      lGlow.position.set(lSide, 2.35, 2.22);
      group.add(lGlow);
      swayingLanterns.push({ lantern, glow: lGlow, baseX: lSide, phase: i * 1.3 });

      // Cherry Blossom Trees
      if (i % 2 === 0) {
        const treeL = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, 3.4),
          new THREE.MeshBasicMaterial({
            map: i % 4 === 0 ? tree1Tex : tree2Tex,
            transparent: true,
            alphaTest: 0.25,
          })
        );
        treeL.position.set(-3.15, 1.72, 0.5);
        group.add(treeL);

        const treePinkGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(3.8, 3.2),
          new THREE.MeshBasicMaterial({
            map: pinkGlowTex,
            transparent: true,
            opacity: 0.35,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        treePinkGlow.position.set(-3.1, 2.3, 0.55);
        group.add(treePinkGlow);
      } else {
        const treeR = new THREE.Mesh(
          new THREE.PlaneGeometry(3.3, 3.3),
          new THREE.MeshBasicMaterial({
            map: i % 4 === 1 ? tree2Tex : tree1Tex,
            transparent: true,
            alphaTest: 0.25,
          })
        );
        treeR.position.set(3.2, 1.68, -0.4);
        group.add(treeR);
      }

      // Silhouetted overhead power lines
      const wireCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-4.3, 5.6 + (i % 2) * 0.5, 0),
        new THREE.Vector3(0, 4.75 + (i % 2) * 0.4, 0),
        new THREE.Vector3(4.3, 5.5 + (i % 2) * 0.5, 0)
      );
      const wireGeo = new THREE.BufferGeometry().setFromPoints(wireCurve.getPoints(14));
      const wire = new THREE.Line(
        wireGeo,
        new THREE.LineBasicMaterial({ color: '#1a0c2e', transparent: true, opacity: 0.72 })
      );
      group.add(wire);

      scene.add(group);
      scrollingBlocks.push(group);
    }

    // ================= 4. ABDO & SARA HOLDING HANDS (NEW UNIFIED SPRITE) =================
    const coupleGroup = new THREE.Group();
    coupleGroup.position.set(0, 0, 1.72);
    scene.add(coupleGroup);

    const coupleWalkTex = loadPixelTexture(loader, '/assets/couple_walk_real.png');
    coupleWalkTex.repeat.set(1 / 4, 1);

    const coupleStandTex = loadPixelTexture(loader, '/assets/couple_stand.png');

    const coupleShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 0.72),
      new THREE.MeshBasicMaterial({
        map: createShadowTexture(),
        transparent: true,
        depthWrite: false,
      })
    );
    coupleShadow.rotation.x = -Math.PI / 2;
    coupleShadow.position.set(0, 0.025, 0.02);
    coupleGroup.add(coupleShadow);

    // Night-graded neon sprite shader: chunkier pixels to match the city, cool moonlit
    // color grade, pink/amber neon rim lights, and darker feet grounded on the wet asphalt.
    const coupleVertex = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const coupleFragment = `
      uniform sampler2D uMap;
      uniform vec2 uRepeat;
      uniform vec2 uOffset;
      uniform vec2 uTexel;
      uniform float uPixel;
      uniform float uTime;
      uniform float uReflection;
      varying vec2 vUv;

      float alphaAt(vec2 uv) {
        vec2 local = (uv - uOffset) / uRepeat;
        if (local.x < 0.0 || local.x > 1.0 || local.y < 0.0 || local.y > 1.0) return 0.0;
        return texture2D(uMap, uv).a;
      }

      void main() {
        vec2 baseUv = vUv;
        if (uReflection > 0.5) {
          // Rippling wet-asphalt distortion
          baseUv.x += sin(vUv.y * 70.0 + uTime * 3.2) * 0.006 * (1.0 - vUv.y);
        }
        vec2 uv = baseUv * uRepeat + uOffset;
        vec2 cell = uTexel * uPixel;
        uv = (floor(uv / cell) + 0.5) * cell;

        vec4 c = texture2D(uMap, uv);
        if (c.a < 0.35) discard;

        // Cool night grade (lower saturation, purple shadows, keep warm skin readable)
        vec3 col = c.rgb;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(lum), col, 0.78);
        col *= vec3(0.70, 0.62, 0.86);
        col += vec3(0.05, 0.015, 0.08) * (1.0 - lum);

        // Vertical light falloff: feet sink into shadow, heads catch sign light
        float shade = mix(0.58, 1.05, smoothstep(0.0, 0.85, vUv.y));
        col *= shade;

        // Neon rim lighting from detected silhouette edges
        vec2 o = cell * 1.0;
        float leftEmpty  = 1.0 - step(0.35, alphaAt(uv - vec2(o.x, 0.0)));
        float rightEmpty = 1.0 - step(0.35, alphaAt(uv + vec2(o.x, 0.0)));
        float topEmpty   = 1.0 - step(0.35, alphaAt(uv + vec2(0.0, o.y)));
        float flicker = 0.88 + 0.12 * sin(uTime * 2.3);
        vec3 pinkNeon  = vec3(1.0, 0.33, 0.68);
        vec3 amberNeon = vec3(1.0, 0.66, 0.30);
        vec3 skyGlow   = vec3(0.78, 0.50, 1.0);
        col = mix(col, pinkNeon,  leftEmpty  * 0.38 * flicker);
        col = mix(col, amberNeon, rightEmpty * 0.26);
        col = mix(col, skyGlow,   topEmpty   * 0.22);

        float alpha = 1.0;
        if (uReflection > 0.5) {
          col = mix(col, vec3(0.55, 0.22, 0.55), 0.45);
          alpha = pow(1.0 - vUv.y, 2.2) * 0.32;
        }
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `;

    const makeCoupleMaterial = (isReflection) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: coupleStandTex },
          uRepeat: { value: new THREE.Vector2(1, 1) },
          uOffset: { value: new THREE.Vector2(0, 0) },
          uTexel: { value: new THREE.Vector2(1 / 236, 1 / 204) },
          uPixel: { value: 2.0 },
          uTime: { value: 0 },
          uReflection: { value: isReflection ? 1 : 0 },
        },
        vertexShader: coupleVertex,
        fragmentShader: coupleFragment,
        transparent: true,
        depthWrite: !isReflection,
        depthTest: !isReflection,
      });

    const coupleMat = makeCoupleMaterial(false);
    const coupleReflMat = makeCoupleMaterial(true);

    const setCoupleFrame = (tex, frameIdx, frameCount, texW) => {
      for (const m of [coupleMat, coupleReflMat]) {
        m.uniforms.uMap.value = tex;
        m.uniforms.uRepeat.value.set(1 / frameCount, 1);
        m.uniforms.uOffset.value.set(frameIdx / frameCount, 0);
        m.uniforms.uTexel.value.set(1 / texW, 1 / 204);
      }
    };

    // Cell aspect ratio is 236 / 204
    const coupleGeo = new THREE.PlaneGeometry(1.76, 1.52);
    const coupleMesh = new THREE.Mesh(coupleGeo, coupleMat);
    coupleMesh.position.set(0, 0.76, 0);
    coupleMesh.renderOrder = 3;
    coupleGroup.add(coupleMesh);

    // Mirrored reflection on the wet neon asphalt
    const coupleRefl = new THREE.Mesh(coupleGeo, coupleReflMat);
    coupleRefl.scale.y = -1;
    coupleRefl.position.set(0, -0.74, 0);
    coupleRefl.renderOrder = 2;
    coupleGroup.add(coupleRefl);

    // Soft neon ambience halo hugging the couple so they sit inside the scene's light
    const coupleHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.4),
      new THREE.MeshBasicMaterial({
        map: createGlowTexture('rgba(255, 95, 175, 0.30)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    coupleHalo.position.set(0, 0.95, -0.12);
    coupleGroup.add(coupleHalo);

    // Subtle floating pixel heart rising occasionally from their clasped hands
    const coupleHeartTex = createPixelHeartTexture('#ff5ca8', '#70123c');
    const coupleHeart = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshBasicMaterial({
        map: coupleHeartTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    coupleHeart.position.set(0, 1.32, 0.05);
    coupleGroup.add(coupleHeart);

    // ================= 5. FALLING CHERRY BLOSSOM PETALS =================
    const PETAL_COUNT = 115;
    const petalColors = ['#ffb7d5', '#ff8ec0', '#ffd4e8', '#ff6ba9'];
    const petals = [];
    const petalGeo = new THREE.PlaneGeometry(0.085, 0.065);

    for (let i = 0; i < PETAL_COUNT; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: petalColors[i % petalColors.length],
        transparent: true,
        opacity: 0.72 + (i % 4) * 0.07,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(petalGeo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 10.5,
        Math.random() * 7.5 + 0.3,
        Math.random() * -24 + 4.2
      );
      scene.add(mesh);
      petals.push({
        mesh,
        vy: 0.35 + Math.random() * 0.4,
        vx: -0.22 - Math.random() * 0.32,
        vz: 0.45 + Math.random() * 0.45,
        spin: (Math.random() - 0.5) * 3.2,
        swayPhase: Math.random() * Math.PI * 2,
      });
    }

    const handlePointerDown = () => {
      onFirstInteractRef.current?.();
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.fov = w < h ? 65 : 53;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // ================= 6. ANIMATION LOOP =================
    const clock = new THREE.Clock();
    let animId = 0;
    let walkTime = 0;
    let totalTime = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      totalTime += dt;
      const isWalking = !pausedRef.current;
      coupleMat.uniforms.uTime.value = totalTime;
      coupleReflMat.uniforms.uTime.value = totalTime;
      coupleHalo.material.opacity = 0.75 + Math.sin(totalTime * 1.7) * 0.15;

      const walkSpeed = isWalking ? 2.15 : 0;
      if (isWalking) {
        walkTime += dt;
        roadTex.offset.y += dt * 0.44;
        sidewalkTexL.offset.y += dt * 0.62;
        sidewalkTexR.offset.y += dt * 0.62;
        wetReflTex.offset.y += dt * 0.38;

        for (const blk of scrollingBlocks) {
          blk.position.z += walkSpeed * dt;
          if (blk.position.z > Z_START + BLOCK_LEN * 0.65) {
            blk.position.z -= TOTAL_LEN;
          }
        }
      }

      // Neon flicker & lantern sway
      wetReflMesh.material.opacity = 0.62 + Math.sin(totalTime * 2.4) * 0.1;
      for (const s of flickerSigns) {
        const flick =
          Math.sin(totalTime * 3.1 + s.phase) > -0.94
            ? 0.88 + Math.sin(totalTime * 1.9 + s.phase) * 0.12
            : 0.42;
        s.glow.material.opacity = flick * 0.72;
      }
      for (const l of swayingLanterns) {
        const sway = Math.sin(totalTime * 1.6 + l.phase) * 0.05;
        l.lantern.rotation.z = sway;
        l.lantern.position.x = l.baseX + sway * 0.35;
        l.glow.position.x = l.lantern.position.x;
        l.glow.material.opacity = 0.62 + Math.sin(totalTime * 2.6 + l.phase) * 0.1;
      }

      // Abdo & Sara true alternating 4-frame walk cycle / calm still standing pose
      if (isWalking) {
        const stepRate = 5.4;
        const frameIdx = Math.floor(walkTime * stepRate) % 4;
        setCoupleFrame(coupleWalkTex, frameIdx, 4, 944);

        // Subtle rhythmic stride bob (lifts slightly on step frames 1 & 3) and gentle sway
        const isStepFrame = frameIdx === 1 || frameIdx === 3;
        const targetY = 0.76 + (isStepFrame ? 0.024 : 0);
        coupleMesh.position.y += (targetY - coupleMesh.position.y) * 0.35;
        const sway = Math.sin(walkTime * (stepRate * Math.PI * 0.5)) * 0.018;
        coupleGroup.position.x = sway;

        camera.position.y = 0.88 + Math.sin(walkTime * stepRate * Math.PI * 0.5) * 0.014;
        camera.position.x = sway * 0.5;
        camera.lookAt(sway * 0.25, 1.95, -24);

        const heartCycle = (walkTime * 0.18) % 1;
        if (heartCycle < 0.35) {
          const p = heartCycle / 0.35;
          coupleHeart.position.y = 1.15 + p * 0.58;
          coupleHeart.position.x = Math.sin(p * Math.PI * 2) * 0.06;
          coupleHeart.material.opacity = Math.sin(p * Math.PI) * 0.82;
        } else {
          coupleHeart.material.opacity = 0;
        }
      } else {
        // Completely still standing pose before "طريقنا" is clicked (or while reading letter)
        setCoupleFrame(coupleStandTex, 0, 1, 236);
        coupleMesh.position.y = 0.76;
        coupleGroup.position.x = 0;
        camera.position.set(0, 0.88, 4.65);
        camera.lookAt(0, 1.95, -24);
        coupleHeart.material.opacity = 0;
      }

      // Falling cherry blossom petals
      for (const p of petals) {
        p.mesh.position.y -= p.vy * dt;
        p.mesh.position.x += (p.vx + Math.sin(totalTime * 1.8 + p.swayPhase) * 0.25) * dt;
        p.mesh.position.z += (isWalking ? p.vz : p.vz * 0.25) * dt;
        p.mesh.rotation.z += p.spin * dt;
        p.mesh.rotation.x += p.spin * 0.6 * dt;

        if (p.mesh.position.y < 0.05 || p.mesh.position.z > 5.0 || p.mesh.position.x < -6.5) {
          p.mesh.position.set(
            (Math.random() - 0.3) * 11,
            5.5 + Math.random() * 3.5,
            Math.random() * -22 + 3.5
          );
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        filter: dimmed ? 'brightness(0.4) blur(2px) saturate(1.15)' : 'none',
        transition: 'filter 0.85s ease',
      }}
    />
  );
}
