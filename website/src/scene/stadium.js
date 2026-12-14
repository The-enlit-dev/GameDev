/**
 * The 3D hero: a stylised cricket stadium under floodlights.
 *
 * Everything is built from simple shapes in code (no downloaded models), so
 * the whole scene is small and loads fast. Scroll moves the camera from a
 * wide aerial view down to the batter's end of the pitch.
 *
 * Options:
 *   lite          fewer objects, no shadows, lower resolution (phones, low-end)
 *   reduceMotion  no idle drift, no intro fly-in, no bowled ball
 */
import * as THREE from 'three';

// Ground dimensions in metres. A real cricket ground is roughly 65–75 m to the rope.
const FIELD_RX = 70;
const FIELD_RZ = 62;
const STUMP_Z = 10.06; // half of the 20.12 m pitch

const COLORS = {
  ivory: 0xf2ecdf,
  ball: 0xb3191f,
  pitch: 0xcdb98a,
  night: 0x050b08,
};

export function createStadium(canvas, { lite = false, reduceMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance', alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.night);
  scene.fog = new THREE.FogExp2(0x07100b, 0.0042);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);

  // Track everything we create so `dispose()` can free GPU memory.
  const disposables = [];
  const keep = (o) => (disposables.push(o), o);

  /* ---------------- Sky ---------------- */
  const sky = new THREE.Mesh(
    keep(new THREE.SphereGeometry(500, 32, 16)),
    keep(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color(0x020507) },
          mid: { value: new THREE.Color(0x0c1a14) },
          glow: { value: new THREE.Color(0x3a4a3a) },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 glow; varying vec3 vP;
          void main(){
            float h = clamp(vP.y, -0.2, 1.0);
            vec3 c = mix(mid, top, smoothstep(0.02, 0.55, h));
            c += glow * exp(-abs(h - 0.04) * 18.0) * 0.55; // haze from the floodlights
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    ),
  );
  scene.add(sky);

  if (!lite) {
    // A few faint stars above the stadium haze.
    const n = 500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = 0.12 + Math.random() * 1.3;
      pos.set([Math.cos(th) * Math.cos(ph) * 450, Math.sin(ph) * 450, Math.sin(th) * Math.cos(ph) * 450], i * 3);
    }
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, keep(new THREE.PointsMaterial({ color: 0xcfd8d0, size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.55, fog: false }))));
  }

  /* ---------------- Lighting ---------------- */
  scene.add(new THREE.HemisphereLight(0x6f8ea0, 0x0e2014, 0.85));

  // Main floodlight "key" light; the only one that casts shadows.
  const key = new THREE.DirectionalLight(0xfff3df, 2.1);
  key.position.set(46, 70, 38);
  if (!lite) {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 10, far: 200 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
  }
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.7);
  fill.position.set(-50, 55, -40);
  scene.add(fill);

  /* ---------------- Ground ---------------- */
  const grassTex = keep(makeGrassTexture(lite ? 1024 : 2048));
  grassTex.colorSpace = THREE.SRGBColorSpace;
  grassTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // The playing area, plus a darker surround that runs under the stands.
  const surround = new THREE.Mesh(keep(new THREE.CircleGeometry(1, 96)), keep(new THREE.MeshStandardMaterial({ color: 0x0e2416, roughness: 1 })));
  surround.rotation.x = -Math.PI / 2;
  surround.scale.set(FIELD_RX + 40, FIELD_RZ + 40, 1);
  surround.position.y = -0.02;
  scene.add(surround);

  const field = new THREE.Mesh(keep(new THREE.CircleGeometry(1, 128)), keep(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 })));
  field.rotation.x = -Math.PI / 2;
  field.scale.set(FIELD_RX + 6, FIELD_RZ + 6, 1);
  field.receiveShadow = true;
  scene.add(field);

  // Boundary rope.
  const rope = new THREE.Mesh(keep(new THREE.TorusGeometry(1, 0.0045, 6, 160)), keep(new THREE.MeshStandardMaterial({ color: COLORS.ivory, roughness: 0.6 })));
  rope.rotation.x = Math.PI / 2;
  rope.scale.set(FIELD_RX, FIELD_RZ, 1 / 0.0045 * 0.12);
  rope.position.y = 0.12;
  scene.add(rope);

  // Pitch strip with painted creases.
  const pitchTex = keep(makePitchTexture());
  pitchTex.colorSpace = THREE.SRGBColorSpace;
  pitchTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const pitch = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.05, 24)), keep(new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.95 })));
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.012;
  pitch.receiveShadow = true;
  scene.add(pitch);

  // Stumps and bails at both ends.
  const woodMat = keep(new THREE.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.5 }));
  const stumpGeo = keep(new THREE.CylinderGeometry(0.019, 0.019, 0.71, 10));
  const bailGeo = keep(new THREE.CylinderGeometry(0.009, 0.009, 0.11, 6));
  for (const z of [-STUMP_Z, STUMP_Z]) {
    for (const x of [-0.114, 0, 0.114]) {
      const s = new THREE.Mesh(stumpGeo, woodMat);
      s.position.set(x, 0.355, z);
      s.castShadow = true;
      scene.add(s);
    }
    for (const x of [-0.057, 0.057]) {
      const b = new THREE.Mesh(bailGeo, woodMat);
      b.rotation.z = Math.PI / 2;
      b.position.set(x, 0.72, z);
      b.castShadow = true;
      scene.add(b);
    }
  }

  /* ---------------- Stands ---------------- */
  // Four floodlight towers sit in gaps between the stands.
  const towerAngles = [0.25, 0.75, 1.25, 1.75].map((t) => t * Math.PI);
  const boardAngle = -Math.PI / 2; // scoreboard behind the far end
  const segs = lite ? 96 : 168;
  const rows = lite ? 6 : 11;
  const sectionColors = [0x2a6b4c, 0x8c2c32, 0xcfc6b2, 0x2f4d66].map((c) => new THREE.Color(c));

  const seatGeo = keep(new THREE.BoxGeometry(1, 1, 1));
  const seatMat = keep(new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: 0x0b0f0c }));
  const seats = new THREE.InstancedMesh(seatGeo, seatMat, segs * rows);
  const shellMat = keep(new THREE.MeshStandardMaterial({ color: 0x141c18, roughness: 0.9 }));
  const shell = new THREE.InstancedMesh(seatGeo, shellMat, segs * 2);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const col = new THREE.Color();
  const crowdTint = new THREE.Color(0xe8dcc4);
  let si = 0;
  let hi = 0;

  const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  for (let i = 0; i < segs; i++) {
    const th = (i / segs) * Math.PI * 2;
    // Leave gaps for the towers and the scoreboard.
    if (towerAngles.some((a) => angDist(a, th) < 0.07) || angDist(boardAngle, th) < 0.16) continue;
    const section = Math.floor(((th + Math.PI / 4) % (Math.PI * 2)) / (Math.PI / 2));
    const cos = Math.cos(th);
    const sin = Math.sin(th);
    q.setFromAxisAngle(up, -th + Math.PI / 2);

    for (let r = 0; r < rows; r++) {
      const ex = FIELD_RX + 8 + r * 1.7;
      const ez = FIELD_RZ + 8 + r * 1.7;
      const w = ((2 * Math.PI * (ex + ez)) / 2 / segs) * 0.9;
      // Each row is a solid riser step, so the tiers read as one continuous stand.
      m.compose(new THREE.Vector3(ex * cos, 0.6 + r * 1.15, ez * sin), q, new THREE.Vector3(w, 1.2, 1.75));
      seats.setMatrixAt(si, m);
      // Slight per-seat variation reads like a crowd from a distance.
      col.copy(sectionColors[section]).multiplyScalar(0.75 + Math.random() * 0.55 + r * 0.02);
      if (Math.random() < 0.18) col.lerp(crowdTint, 0.6); // scattered spectators
      seats.setColorAt(si++, col);
    }
    // Back wall and a roof lip over the top rows.
    const bx = FIELD_RX + 8 + rows * 1.7 + 0.6;
    const bz = FIELD_RZ + 8 + rows * 1.7 + 0.6;
    const w = ((2 * Math.PI * (bx + bz)) / 2 / segs) * 1.02;
    const topY = 0.9 + rows * 1.15;
    m.compose(new THREE.Vector3(bx * cos, topY / 2 + 1.5, bz * sin), q, new THREE.Vector3(w, topY + 3, 1));
    shell.setMatrixAt(hi++, m);
    m.compose(new THREE.Vector3((bx - 5) * cos, topY + 3.2, (bz - 5) * sin), q, new THREE.Vector3(w, 0.35, 11));
    shell.setMatrixAt(hi++, m);
  }
  seats.count = si;
  shell.count = hi;
  seats.instanceMatrix.needsUpdate = true;
  if (seats.instanceColor) seats.instanceColor.needsUpdate = true;
  seats.receiveShadow = false;
  scene.add(seats, shell);

  /* ---------------- Floodlight towers ---------------- */
  const glowTex = keep(makeGlowTexture());
  const panelTex = keep(makePanelTexture());
  panelTex.colorSpace = THREE.SRGBColorSpace;
  const towerMat = keep(new THREE.MeshStandardMaterial({ color: 0x2a312d, roughness: 0.7, metalness: 0.3 }));
  const towerGeo = keep(new THREE.CylinderGeometry(0.5, 1.2, 46, 8));
  const panelGeo = keep(new THREE.BoxGeometry(9, 6, 0.6));
  const panelMat = keep(new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveMap: panelTex, emissiveIntensity: 2.2 }));
  const spriteMat = keep(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff1d6, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const center = new THREE.Vector3(0, 0, 0);

  for (const a of towerAngles) {
    const x = Math.cos(a) * (FIELD_RX + 30);
    const z = Math.sin(a) * (FIELD_RZ + 30);
    const t = new THREE.Mesh(towerGeo, towerMat);
    t.position.set(x, 23, z);
    scene.add(t);
    const head = new THREE.Mesh(panelGeo, panelMat);
    head.position.set(x, 48, z);
    head.lookAt(center);
    head.rotateX(0.35);
    scene.add(head);
    const glow = new THREE.Sprite(spriteMat);
    glow.position.copy(head.position).lerp(center, 0.02);
    glow.scale.setScalar(lite ? 30 : 38);
    scene.add(glow);
    if (!lite) {
      const spot = new THREE.SpotLight(0xfff1dc, 1.1, 0, 0.5, 0.8, 0);
      spot.position.copy(head.position);
      spot.target.position.set(x * -0.15, 0, z * -0.15);
      scene.add(spot, spot.target);
    }
  }

  /* ---------------- Scoreboard ---------------- */
  // An honest message, not a fake score.
  const boardTex = keep(makeBoardTexture());
  boardTex.colorSpace = THREE.SRGBColorSpace;
  // Redraw once the display font has loaded so the board uses it.
  document.fonts?.load('700 40px "Big Shoulders Display Variable"').then(() => {
    drawBoard(boardTex.image.getContext('2d'), boardTex.image.width, boardTex.image.height);
    boardTex.needsUpdate = true;
  });
  const board = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(26, 9)),
    keep(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: boardTex, emissiveIntensity: 1.1 })),
  );
  const bAng = boardAngle;
  board.position.set(Math.cos(bAng) * (FIELD_RZ + 26), 14, Math.sin(bAng) * (FIELD_RZ + 26));
  board.lookAt(0, 8, 0);
  scene.add(board);
  const boardBack = new THREE.Mesh(keep(new THREE.BoxGeometry(28, 11, 1)), towerMat);
  boardBack.position.copy(board.position).add(new THREE.Vector3(0, 0, -0.6));
  boardBack.rotation.copy(board.rotation);
  scene.add(boardBack);
  const legs = new THREE.Mesh(keep(new THREE.BoxGeometry(22, 10, 0.8)), shellMat);
  legs.position.copy(board.position).add(new THREE.Vector3(0, -9, -0.8));
  scene.add(legs);

  /* ---------------- The ball ---------------- */
  const ball = new THREE.Group();
  const ballMesh = new THREE.Mesh(keep(new THREE.SphereGeometry(0.07, 24, 16)), keep(new THREE.MeshStandardMaterial({ color: COLORS.ball, roughness: 0.35, metalness: 0.05 })));
  ballMesh.castShadow = true;
  const seam = new THREE.Mesh(keep(new THREE.TorusGeometry(0.0705, 0.006, 6, 40)), keep(new THREE.MeshStandardMaterial({ color: 0xf3e6c8, roughness: 0.6 })));
  ball.add(ballMesh, seam);
  scene.add(ball);

  // Delivery: release at the far end, one bounce, carries past off stump.
  const release = new THREE.Vector3(0.45, 2.15, -STUMP_Z + 1.2);
  const bounce = new THREE.Vector3(0.28, 0.07, 4.6);
  const finish = new THREE.Vector3(0.24, 0.95, STUMP_Z + 3);
  function placeBall(t) {
    // t in 0..1 across the whole delivery; the bounce happens at 0.7.
    const tb = 0.7;
    if (t < tb) {
      const k = t / tb;
      ball.position.lerpVectors(release, bounce, k);
      ball.position.y = THREE.MathUtils.lerp(release.y, bounce.y, k * k); // gravity-ish curve
    } else {
      const k = (t - tb) / (1 - tb);
      ball.position.lerpVectors(bounce, finish, k);
      ball.position.y = bounce.y + (finish.y - bounce.y) * Math.sin((k * Math.PI) / 2);
    }
    ball.rotation.x -= 0.35;
  }
  placeBall(0.88);

  /* ---------------- Camera path ---------------- */
  // Scroll 0 → 1 travels along this curve: aerial view down to the batter's end.
  const camPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 62, 118),
    new THREE.Vector3(26, 30, 70),
    new THREE.Vector3(10, 7, 30),
    new THREE.Vector3(0.9, 1.35, 15.2),
  ]);
  const lookPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -6),
    new THREE.Vector3(0, 0, -4),
    new THREE.Vector3(0, 0.6, -2),
    new THREE.Vector3(0, 0.75, -STUMP_Z),
  ]);

  let progress = 0;
  let smooth = 0;
  let intro = reduceMotion ? 1 : 0; // 0 → 1 fly-in on load
  let active = true;
  let raf = 0;
  let firstFrameCb = null;
  const pointer = new THREE.Vector2();
  const pointerSmooth = new THREE.Vector2();
  let last = performance.now();
  let time = 0;
  const camPos = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  let ballClock = 0;

  function onPointer(e) {
    pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  }
  addEventListener('pointermove', onPointer, { passive: true });

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Portrait screens need a wider lens to keep the ground in frame.
    camera.fov = camera.aspect < 0.8 ? 62 : camera.aspect < 1.2 ? 52 : 42;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function frame() {
    raf = requestAnimationFrame(frame);
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;

    if (intro < 1) intro = Math.min(1, intro + dt / 2.8);
    const ease = 1 - Math.pow(1 - intro, 3);

    smooth += (progress - smooth) * (reduceMotion ? 1 : Math.min(1, dt * 5));
    const p = THREE.MathUtils.clamp(smooth, 0, 1);
    camPath.getPointAt(p, camPos);
    lookPath.getPointAt(p, lookAt);

    if (!reduceMotion) {
      // Intro: start higher and further away, settle into place.
      camPos.y += (1 - ease) * 40;
      camPos.z += (1 - ease) * 50;
      // Slow idle drift and a little pointer parallax, both fading as we get close.
      const far = 1 - p;
      camPos.x += Math.sin(time * 0.12) * 8 * far;
      pointerSmooth.lerp(pointer, Math.min(1, dt * 3));
      camPos.x += pointerSmooth.x * (4 * far + 0.25);
      camPos.y -= pointerSmooth.y * (2.5 * far + 0.12);

      // Bowl a delivery every few seconds once we are near the pitch.
      ballClock = (ballClock + dt) % 4.2;
      const t = ballClock / 1.3;
      ball.visible = t <= 1;
      if (t <= 1) placeBall(t);
    }

    camera.position.copy(camPos);
    camera.lookAt(lookAt);
    renderer.render(scene, camera);

    if (firstFrameCb) {
      firstFrameCb();
      firstFrameCb = null;
    }
  }

  function start() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : active && start()));
  start();

  return {
    setProgress(v) {
      progress = v;
    },
    setActive(v) {
      active = v;
      v ? start() : stop();
    },
    setReduceMotion(v) {
      reduceMotion = v;
      if (v) {
        intro = 1;
        ball.visible = true;
        placeBall(0.88);
      }
    },
    onFirstFrame(cb) {
      firstFrameCb = cb;
    },
    dispose() {
      stop();
      ro.disconnect();
      removeEventListener('pointermove', onPointer);
      disposables.forEach((d) => d.dispose?.());
      seats.dispose();
      shell.dispose();
      renderer.dispose();
    },
  };
}

/* =================== Procedural textures =================== */

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.generateMipmaps = true;
  return t;
}

// Mown grass stripes, an inner fielding circle and a darker edge.
function makeGrassTexture(size) {
  return canvasTex(size, size, (g, w, h) => {
    const stripes = 18;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 ? '#2b6a3e' : '#33784a';
      g.fillRect((i / stripes) * w, 0, w / stripes + 1, h);
    }
    // Fine noise so it doesn't look like flat plastic.
    const img = g.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 18;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n * 0.6;
    }
    g.putImageData(img, 0, 0);

    // Darken towards the rope.
    const rg = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w / 2);
    rg.addColorStop(0, 'rgba(0,0,0,0)');
    rg.addColorStop(1, 'rgba(4,14,8,0.55)');
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);

    // Worn, lighter square around the pitch.
    g.fillStyle = 'rgba(200,210,150,0.10)';
    g.fillRect(w / 2 - w * 0.04, h / 2 - h * 0.12, w * 0.08, h * 0.24);

    // 30-yard (27.4 m) inner circle as a dashed line.
    g.strokeStyle = 'rgba(242,236,223,0.55)';
    g.lineWidth = w / 700;
    g.setLineDash([w / 120, w / 160]);
    g.beginPath();
    g.ellipse(w / 2, h / 2, (27.4 / (FIELD_RX + 6)) * (w / 2), (27.4 / (FIELD_RZ + 6)) * (h / 2), 0, 0, Math.PI * 2);
    g.stroke();
  });
}

// Pitch: rolled clay colour, bowling and popping creases, footmarks.
function makePitchTexture() {
  return canvasTex(256, 2048, (g, w, h) => {
    g.fillStyle = '#c9b585';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,70,40' : '240,225,190'},${Math.random() * 0.12})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    const mPerPx = 24 / h;
    const y = (m) => h / 2 + m / mPerPx;
    const xm = (m) => w / 2 + m * (w / 3.05);
    g.fillStyle = 'rgba(245,240,228,0.95)';
    for (const s of [-1, 1]) {
      const stumps = s * STUMP_Z;
      g.fillRect(xm(-1.32), y(stumps) - 2, xm(1.32) - xm(-1.32), 4); // bowling crease
      g.fillRect(0, y(stumps - s * 1.22) - 2, w, 4); // popping crease
      for (const x of [-1.32, 1.32]) g.fillRect(xm(x) - 2, y(stumps - s * 1.22), 4, y(stumps + s * 0.5) - y(stumps - s * 1.22)); // return creases
    }
  });
}

function makeGlowTexture() {
  return canvasTex(128, 128, (g, w) => {
    const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.15, 'rgba(255,240,210,0.55)');
    rg.addColorStop(0.5, 'rgba(255,230,190,0.08)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, w, w);
  });
}

// A grid of lamps for each floodlight head.
function makePanelTexture() {
  return canvasTex(256, 170, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 5;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * (w / cols);
        const cy = (r + 0.5) * (h / rows);
        const rg = g.createRadialGradient(cx, cy, 0, cx, cy, w / cols / 2);
        rg.addColorStop(0, '#fffaf0');
        rg.addColorStop(0.55, '#f5dfb0');
        rg.addColorStop(1, '#000');
        g.fillStyle = rg;
        g.fillRect(cx - w / cols / 2, cy - h / rows / 2, w / cols, h / rows);
      }
  });
}

function makeBoardTexture() {
  return canvasTex(1024, 354, drawBoard);
}

function drawBoard(g, w, h) {
  {
    g.fillStyle = '#060a08';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(242,236,223,0.25)';
    g.lineWidth = 4;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#f2ecdf';
    g.textAlign = 'center';
    g.font = '700 108px "Big Shoulders Display Variable", Impact, sans-serif';
    g.fillText('CRICKET TYCOON', w / 2, h * 0.5);
    g.fillStyle = '#e0484c';
    g.font = '600 52px "Big Shoulders Display Variable", Impact, sans-serif';
    g.fillText('IN DEVELOPMENT', w / 2, h * 0.8);
  }
}
