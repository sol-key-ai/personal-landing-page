/**
 * solkey.ai — Subtle 3D Architectural Keyhole Drafting Engine (Three.js)
 * Inspired by tactile technical manuals (Warm Bone, Signal Vermilion, Ochre & Sage Teal)
 * Centered Pawn / Circle-Over-Triangle Keyhole + Subtle '95 Aztec Triangle Easter Eggs
 */
(function () {
  'use strict';

  const PALETTES = {
    manual: {
      name: 'Technical Manual',
      leftTop: new THREE.Color(0xe8e2d5),   // Warm Drafting Bone
      mid: new THREE.Color(0x3d8b7d),       // Muted Technical Sage Teal
      rightBot: new THREE.Color(0xdf4b31),  // K.O. II Signal Vermilion
      accent: new THREE.Color(0xd4942a)     // Warm Ochre / Mustard
    },
    shirt95: {
      name: '1995 Aztec Gold & Teal',
      leftTop: new THREE.Color(0xfacc15),   // '95 Shirt Gold
      mid: new THREE.Color(0x2dd4bf),       // '95 Shirt Teal
      rightBot: new THREE.Color(0x38bdf8),  // Blue Ribbon Cyan
      accent: new THREE.Color(0xf59e0b)
    },
    classic: {
      name: 'Original Keyhole Ombre',
      leftTop: new THREE.Color(0x38bdf8),
      mid: new THREE.Color(0x6366f1),
      rightBot: new THREE.Color(0xec4899),
      accent: new THREE.Color(0x2dd4bf)
    }
  };

  let targetPalette = PALETTES.manual;

  const canvas = document.getElementById('keyhole-webgl-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    46,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.0, 9.2);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const keyholePortalGroup = new THREE.Group();
  worldGroup.add(keyholePortalGroup);

  const circuitTraceGroup = new THREE.Group();
  keyholePortalGroup.add(circuitTraceGroup);

  const aztecTriangleGroup = new THREE.Group();
  worldGroup.add(aztecTriangleGroup);

  /**
   * Pawn / Circle-Over-Triangle Keyhole Contour
   * Circular crown (-63 deg to 243 deg) pinching sharply into a narrow neck
   * over a tall, straight-sided triangular skirt.
   */
  function generateKeyholeContour(numPoints, scale) {
    const pts = [];
    const s = scale || 1.0;
    const circleRadius = 1.06 * s;
    const circleCenterY = 1.3 * s;

    const startAngle = (-63 * Math.PI) / 180;
    const endAngle = (243 * Math.PI) / 180;

    const arcPointCount = Math.floor(numPoints * 0.56);
    for (let i = 0; i <= arcPointCount; i++) {
      const t = i / arcPointCount;
      const a = startAngle + t * (endAngle - startAngle);
      pts.push(
        new THREE.Vector2(
          Math.cos(a) * circleRadius,
          circleCenterY + Math.sin(a) * circleRadius
        )
      );
    }

    const neckRightX = Math.cos(startAngle) * circleRadius;
    const neckLeftX = Math.cos(endAngle) * circleRadius;
    const neckY = circleCenterY + Math.sin(startAngle) * circleRadius;

    const baseHalfWidth = 1.06 * s;
    const baseY = -2.16 * s;

    const sideCount = Math.floor(numPoints * 0.15);
    for (let i = 1; i <= sideCount; i++) {
      const t = i / sideCount;
      pts.push(
        new THREE.Vector2(
          THREE.MathUtils.lerp(neckLeftX, -baseHalfWidth, t),
          THREE.MathUtils.lerp(neckY, baseY, t)
        )
      );
    }

    const bottomCount = Math.floor(numPoints * 0.14);
    for (let i = 1; i <= bottomCount; i++) {
      const t = i / bottomCount;
      pts.push(
        new THREE.Vector2(
          THREE.MathUtils.lerp(-baseHalfWidth, baseHalfWidth, t),
          baseY
        )
      );
    }

    for (let i = 1; i <= sideCount; i++) {
      const t = i / sideCount;
      pts.push(
        new THREE.Vector2(
          THREE.MathUtils.lerp(baseHalfWidth, neckRightX, t),
          THREE.MathUtils.lerp(baseY, neckY, t)
        )
      );
    }

    return pts;
  }

  function getOmbreColorAtXY(x, y, palette, targetColor) {
    const pal = palette || targetPalette;
    const normX = THREE.MathUtils.clamp((x + 1.1) / 2.2, 0, 1);
    const normY = THREE.MathUtils.clamp((y + 2.2) / 4.6, 0, 1);
    const diagT = THREE.MathUtils.clamp(normX * 0.65 + (1.0 - normY) * 0.35, 0, 1);
    const out = targetColor || new THREE.Color();
    if (diagT < 0.5) {
      out.copy(pal.leftTop).lerp(pal.mid, diagT * 2.0);
    } else {
      out.copy(pal.mid).lerp(pal.rightBot, (diagT - 0.5) * 2.0);
    }
    return out;
  }

  // 1. Build 10 Restrained, Fine-Line 3D Keyhole Drafting Rings
  const tunnelRings = [];
  const baseContour = generateKeyholeContour(136, 1.0);
  const numRings = 10;
  const tempCol = new THREE.Color();

  for (let r = 0; r < numRings; r++) {
    const depthRatio = r / (numRings - 1);
    const zDepth = 0.25 - r * 1.15;
    const ringScale = 1.0 - depthRatio * 0.08;

    const positions = [];
    const colors = [];

    for (let i = 0; i < baseContour.length; i++) {
      const p = baseContour[i];
      const vx = p.x * ringScale;
      const vy = p.y * ringScale;
      positions.push(vx, vy, 0);

      getOmbreColorAtXY(vx, vy, PALETTES.manual, tempCol);
      const intensity = r === 0 ? 0.95 : THREE.MathUtils.lerp(0.58, 0.08, depthRatio);
      colors.push(tempCol.r * intensity, tempCol.g * intensity, tempCol.b * intensity);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.LineLoop(
      geo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: r === 0 ? 0.72 : THREE.MathUtils.lerp(0.38, 0.06, depthRatio)
      })
    );
    mat.position.z = zDepth;
    keyholePortalGroup.add(mat);
    tunnelRings.push({
      mesh: mat,
      baseOpacity: r === 0 ? 0.72 : THREE.MathUtils.lerp(0.38, 0.06, depthRatio),
      index: r,
      scale: ringScale
    });
  }

  // 2. Interior Vertical & 45-Degree Technical PCB Traces (Subtle CAD Schematic Look)
  function isInsidePawnKeyhole(x, y) {
    const dyCircle = y - 1.3;
    if (x * x + dyCircle * dyCircle <= 1.02 * 1.02) return true;
    if (y <= 0.4 && y >= -2.12) {
      const t = (0.4 - y) / (0.4 - -2.12);
      const maxHalfW = THREE.MathUtils.lerp(0.46, 1.02, t);
      return Math.abs(x) <= maxHalfW;
    }
    return false;
  }

  const tracePacketData = [];
  const nodePositions = [];
  const nodeColors = [];
  const traceLines = [];

  for (let i = 0; i < 56; i++) {
    const contourIdx = Math.floor((i / 56) * baseContour.length);
    const startPt = baseContour[contourIdx];
    const zPlane = THREE.MathUtils.randFloat(-1.2, 0.22);

    const tracePts = [];
    let cx = startPt.x * 0.96;
    let cy = startPt.y * 0.96;
    tracePts.push(new THREE.Vector3(cx, cy, zPlane));

    const segments = 3;
    const dirSignX = cx >= 0 ? -1 : 1;

    for (let s = 0; s < segments; s++) {
      const stepLen = THREE.MathUtils.randFloat(0.2, 0.48);
      let nx = cx;
      let ny = cy;
      if (s % 2 === 0) {
        nx += dirSignX * stepLen * 0.7;
        ny += (cy > 0 ? -1 : 1) * stepLen * 0.7;
      } else {
        ny += (cy > -0.3 ? -1 : 1) * stepLen * 1.05;
      }

      if (!isInsidePawnKeyhole(nx, ny)) {
        nx = THREE.MathUtils.clamp(nx, -0.4, 0.4);
        ny = THREE.MathUtils.clamp(ny, -2.02, 2.18);
      }
      cx = nx;
      cy = ny;
      tracePts.push(new THREE.Vector3(cx, cy, zPlane));
    }

    const linePos = [];
    const lineCol = [];
    for (let k = 0; k < tracePts.length; k++) {
      const pt = tracePts[k];
      linePos.push(pt.x, pt.y, pt.z);
      getOmbreColorAtXY(pt.x, pt.y, PALETTES.manual, tempCol);
      lineCol.push(tempCol.r, tempCol.g, tempCol.b);
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
    tGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineCol, 3));

    const tLine = new THREE.Line(
      tGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.28
      })
    );
    circuitTraceGroup.add(tLine);
    traceLines.push(tLine);

    const endPt = tracePts[tracePts.length - 1];
    nodePositions.push(endPt.x, endPt.y, endPt.z);
    getOmbreColorAtXY(endPt.x, endPt.y, PALETTES.manual, tempCol);
    nodeColors.push(tempCol.r, tempCol.g, tempCol.b);

    tracePacketData.push({
      points: tracePts,
      progress: Math.random(),
      speed: THREE.MathUtils.randFloat(0.16, 0.42),
      colorX: startPt.x,
      colorY: startPt.y
    });
  }

  function createDotTexture() {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(16, 16, 10, 0, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(c);
  }
  const dotTex = createDotTexture();

  const viaGeo = new THREE.BufferGeometry();
  viaGeo.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
  viaGeo.setAttribute('color', new THREE.Float32BufferAttribute(nodeColors, 3));

  const viaPoints = new THREE.Points(
    viaGeo,
    new THREE.PointsMaterial({
      size: 0.075,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    })
  );
  circuitTraceGroup.add(viaPoints);

  const packetPositions = new Float32Array(tracePacketData.length * 3);
  const packetColors = new Float32Array(tracePacketData.length * 3);
  tracePacketData.forEach((pkt, idx) => {
    getOmbreColorAtXY(pkt.colorX, pkt.colorY, PALETTES.manual, tempCol);
    packetColors[idx * 3] = tempCol.r;
    packetColors[idx * 3 + 1] = tempCol.g;
    packetColors[idx * 3 + 2] = tempCol.b;
  });

  const packetGeo = new THREE.BufferGeometry();
  packetGeo.setAttribute('position', new THREE.BufferAttribute(packetPositions, 3));
  packetGeo.setAttribute('color', new THREE.BufferAttribute(packetColors, 3));

  const packetMesh = new THREE.Points(
    packetGeo,
    new THREE.PointsMaterial({
      size: 0.1,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    })
  );
  circuitTraceGroup.add(packetMesh);

  // 3. Subtle '95 Aztec Triangle Easter Eggs in the Outer Drafting Field
  const aztecMeshes = [];
  for (let i = 0; i < 12; i++) {
    const triSize = THREE.MathUtils.randFloat(0.13, 0.24);
    const triPts = [
      new THREE.Vector3(0, triSize, 0),
      new THREE.Vector3(-triSize * 0.88, -triSize * 0.65, 0),
      new THREE.Vector3(triSize * 0.88, -triSize * 0.65, 0)
    ];
    const triGeo = new THREE.BufferGeometry().setFromPoints(triPts);
    const triMat = new THREE.LineBasicMaterial({
      color: i % 2 === 0 ? 0xd4942a : 0x3d8b7d,
      transparent: true,
      opacity: 0.14
    });
    const triLoop = new THREE.LineLoop(triGeo, triMat);

    const angle = (i / 12) * Math.PI * 2 + 0.4;
    const rad = THREE.MathUtils.randFloat(2.6, 5.2);
    triLoop.position.set(
      Math.cos(angle) * rad,
      Math.sin(angle) * rad * 0.72,
      THREE.MathUtils.randFloat(-6.0, 0.5)
    );
    triLoop.rotation.z = i % 2 === 0 ? 0 : Math.PI;
    aztecTriangleGroup.add(triLoop);
    aztecMeshes.push({
      mesh: triLoop,
      baseOpacity: 0.14,
      rotSpeed: THREE.MathUtils.randFloat(-0.18, 0.18),
      floatPhase: i * 0.7
    });
  }

  let pulseBoost = 0;
  let aztecEasterEggBoost = 0;

  function setPortalPalette(paletteKey) {
    if (!PALETTES[paletteKey]) return;
    targetPalette = PALETTES[paletteKey];
    if (paletteKey === 'shirt95') {
      aztecEasterEggBoost = 2.8;
    }

    tunnelRings.forEach((ringObj) => {
      const colAttr = ringObj.mesh.geometry.attributes.color;
      const posAttr = ringObj.mesh.geometry.attributes.position;
      const depthRatio = ringObj.index / (numRings - 1);
      const intensity =
        ringObj.index === 0 ? 0.95 : THREE.MathUtils.lerp(0.58, 0.08, depthRatio);

      for (let i = 0; i < posAttr.count; i++) {
        getOmbreColorAtXY(posAttr.getX(i), posAttr.getY(i), targetPalette, tempCol);
        colAttr.setXYZ(
          i,
          tempCol.r * intensity,
          tempCol.g * intensity,
          tempCol.b * intensity
        );
      }
      colAttr.needsUpdate = true;
    });

    traceLines.forEach((line) => {
      const colAttr = line.geometry.attributes.color;
      const posAttr = line.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        getOmbreColorAtXY(posAttr.getX(i), posAttr.getY(i), targetPalette, tempCol);
        colAttr.setXYZ(i, tempCol.r, tempCol.g, tempCol.b);
      }
      colAttr.needsUpdate = true;
    });
  }

  let mouseNormX = 0;
  let mouseNormY = 0;

  window.addEventListener('pointermove', (e) => {
    mouseNormX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNormY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.SolKeyPortal = {
    pulse: () => {
      pulseBoost = Math.min(pulseBoost + 1.4, 2.5);
    },
    setPalette: (key) => {
      setPortalPalette(key);
      pulseBoost = 1.2;
    },
    trigger95ShirtEasterEgg: () => {
      setPortalPalette('shirt95');
      aztecEasterEggBoost = 3.2;
      pulseBoost = 1.8;
    }
  };

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    pulseBoost = Math.max(0, pulseBoost - dt * 1.1);
    aztecEasterEggBoost = Math.max(0, aztecEasterEggBoost - dt * 0.6);

    const scrollEl = document.getElementById('website-scroll-viewport');
    const curScroll = scrollEl ? scrollEl.scrollTop : window.scrollY;
    const maxScroll = scrollEl
      ? Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight)
      : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = THREE.MathUtils.clamp(curScroll / maxScroll, 0, 1);

    // Subtle fade as user scrolls past the Hero into the analog 1995 paper section
    const heroFade = THREE.MathUtils.clamp(1.0 - scrollProgress * 2.2, 0.14, 1.0);
    canvas.style.opacity = String(heroFade);

    // Keep centered at X = 0, Y = 0.05
    keyholePortalGroup.position.x = 0;
    keyholePortalGroup.position.y = 0.05;

    // Subtle, understated parallax rotation
    const targetRotY = mouseNormX * 0.18 + Math.sin(elapsed * 0.32) * 0.04;
    const targetRotX = -mouseNormY * 0.12 + Math.cos(elapsed * 0.25) * 0.025;

    keyholePortalGroup.rotation.y = THREE.MathUtils.lerp(
      keyholePortalGroup.rotation.y,
      targetRotY,
      0.045
    );
    keyholePortalGroup.rotation.x = THREE.MathUtils.lerp(
      keyholePortalGroup.rotation.x,
      targetRotX,
      0.045
    );

    const targetCamZ = 9.2 - scrollProgress * 6.5;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.05);

    for (let i = 0; i < aztecMeshes.length; i++) {
      const item = aztecMeshes[i];
      item.mesh.rotation.z += dt * item.rotSpeed * (1 + aztecEasterEggBoost);
      item.mesh.material.opacity = Math.min(
        0.65,
        item.baseOpacity + aztecEasterEggBoost * 0.16
      );
    }

    const pktPosAttr = packetGeo.attributes.position;
    const speedMultiplier = 1.0 + pulseBoost * 1.2;

    for (let i = 0; i < tracePacketData.length; i++) {
      const pkt = tracePacketData[i];
      pkt.progress += dt * pkt.speed * speedMultiplier;
      if (pkt.progress >= 1.0) pkt.progress -= 1.0;

      const pts = pkt.points;
      const totalSegs = pts.length - 1;
      const exactIdx = pkt.progress * totalSegs;
      const segIdx = Math.min(Math.floor(exactIdx), totalSegs - 1);
      const segT = exactIdx - segIdx;

      const pA = pts[segIdx];
      const pB = pts[segIdx + 1];

      pktPosAttr.setXYZ(
        i,
        THREE.MathUtils.lerp(pA.x, pB.x, segT),
        THREE.MathUtils.lerp(pA.y, pB.y, segT),
        THREE.MathUtils.lerp(pA.z, pB.z, segT)
      );
    }
    pktPosAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

const vp = document.getElementById("website-scroll-viewport"); if(vp) vp.addEventListener("scroll", () => window.dispatchEvent(new Event("scroll")), {passive:true});
