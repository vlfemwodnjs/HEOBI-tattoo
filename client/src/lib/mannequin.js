import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';

export function createMannequin(container, opts = {}) {
  const accent = opts.accent || '#A24B3A';
  const bodyColor = opts.bodyColor || '#F1EDE4';
  const modelHeightCm = opts.modelHeightCm || 170;
  const shadowOpacity = opts.shadowOpacity != null ? opts.shadowOpacity : 0.18;
  const onUpdate = opts.onUpdate || (() => {});

  const W = () => container.clientWidth || 360;
  const H = () => container.clientHeight || 420;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const dom = renderer.domElement;
  dom.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab;';
  container.appendChild(dom);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcdc4b2, 0.85));
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(2.6, 5.4, 3.6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { near: 1, far: 22, left: -3, right: 3, top: 4.5, bottom: -4.5 });
  key.shadow.bias = -0.0009;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.32);
  fill.position.set(-3.5, 2, -2.5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.4);
  rim.position.set(0, 2, -4);
  scene.add(rim);

  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(bodyColor), roughness: 0.72 });
  const body = new THREE.Group();

  const cap = (r, len) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 22), mat); m.castShadow = m.receiveShadow = true; return m; };
  const sph = (r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat); m.castShadow = m.receiveShadow = true; return m; };
  const place = (mesh, x, y, z) => { mesh.position.set(x, y, z); body.add(mesh); return mesh; };

  const head = sph(0.185); head.scale.set(1, 1.18, 1.04); place(head, 0, 3.17, 0.02);
  place(cap(0.082, 0.1), 0, 2.93, 0);
  place(cap(0.265, 0.26), 0, 2.52, 0);
  place(sph(0.15), 0.285, 2.73, 0); place(sph(0.15), -0.285, 2.73, 0);
  place(cap(0.232, 0.24), 0, 2.16, 0);
  place(cap(0.255, 0.16), 0, 1.85, 0);

  const limb = (jx, jy, jz, rotZ, parts) => {
    const g = new THREE.Group();
    g.position.set(jx, jy, jz); g.rotation.z = rotZ;
    parts.forEach(p => { const m = p.s ? sph(p.r) : cap(p.r, p.len); m.position.set(0, p.y, 0); g.add(m); });
    body.add(g);
  };
  limb(0.31, 2.76, 0, 0.19, [{ r: 0.104, len: 0.44, y: -0.30 }, { r: 0.08, len: 0.42, y: -0.78 }, { r: 0.082, s: true, y: -1.07 }]);
  limb(-0.31, 2.76, 0, -0.19, [{ r: 0.104, len: 0.44, y: -0.30 }, { r: 0.08, len: 0.42, y: -0.78 }, { r: 0.082, s: true, y: -1.07 }]);
  limb(0.135, 1.74, 0, 0.045, [{ r: 0.132, len: 0.58, y: -0.42 }, { r: 0.102, len: 0.56, y: -1.05 }]);
  limb(-0.135, 1.74, 0, -0.045, [{ r: 0.132, len: 0.58, y: -0.42 }, { r: 0.102, len: 0.56, y: -1.05 }]);
  [0.135, -0.135].forEach(x => {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 16), mat);
    f.rotation.x = Math.PI / 2; f.scale.set(1, 1, 0.62); f.position.set(x, 0.085, 0.07);
    f.castShadow = f.receiveShadow = true; body.add(f);
  });

  const bbox = new THREE.Box3().setFromObject(body);
  const center = bbox.getCenter(new THREE.Vector3());
  const size = bbox.getSize(new THREE.Vector3());
  let currentHeightCm = modelHeightCm;
  let cmPerUnit = currentHeightCm / size.y;

  const model = new THREE.Group();
  body.position.set(-center.x, -center.y, -center.z);
  model.add(body);
  scene.add(model);

  const footY = bbox.min.y - center.y;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: shadowOpacity }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = footY + 0.001; ground.receiveShadow = true;
  scene.add(ground);

  const fitDist = size.y * 1.18 / Math.tan((camera.fov * Math.PI / 180) / 2) * 0.5 + 1.0;
  let camDist = fitDist;
  const applyCamera = () => { camera.position.set(0, 0.15, camDist); camera.lookAt(0, 0, 0); };
  applyCamera();

  const accentColor = new THREE.Color(accent);
  const markerMat = new THREE.MeshBasicMaterial({ color: accentColor });

  let currentMode = 'length'; // 'length' | 'circumference' | 'design'
  const defaultCursor = () => currentMode === 'design' ? 'crosshair' : 'grab';
  let markers = [], localPts = [], connectors = [];
  let localNormals = [], hitObjects = [];
  let circumferenceFace = null;
  let circumferenceData = null;

  // floating label
  const label = document.createElement('div');
  label.style.cssText = `position:absolute;transform:translate(-50%,-130%);pointer-events:none;font:600 11px/1 "DM Mono",monospace;letter-spacing:.04em;padding:3px 7px;border-radius:2px;white-space:nowrap;display:none;z-index:5;background:${accent};color:#fff;`;
  container.style.position = 'relative';
  container.appendChild(label);

  const clearCircumferenceFace = () => {
    if (circumferenceFace) {
      model.remove(circumferenceFace);
      circumferenceFace.geometry.dispose();
      circumferenceFace.material.dispose();
      circumferenceFace = null;
    }
    circumferenceData = null;
  };

  const clearMeasure = () => {
    markers.forEach(m => { model.remove(m); m.geometry.dispose(); });
    connectors.forEach(c => { model.remove(c); c.geometry.dispose(); });
    markers = []; localPts = []; connectors = [];
    localNormals = []; hitObjects = [];
    label.style.display = 'none';
  };

  const addMarker = (hit) => {
    const local = model.worldToLocal(hit.point.clone());
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 14), markerMat);
    dot.position.copy(local); model.add(dot); markers.push(dot); localPts.push(local.clone());
    if (hit.face) {
      model.updateMatrixWorld();
      const worldN = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      const invModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
      localNormals.push(worldN.clone().transformDirection(invModel));
      hitObjects.push(hit.object);
    }
  };

  const buildConnector = (a, b) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, dir.length(), 12), markerMat);
    c.position.copy(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5));
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    model.add(c); connectors.push(c);
  };

  const rebuildConnectors = () => {
    connectors.forEach(c => { model.remove(c); c.geometry.dispose(); });
    connectors = [];
    if (currentMode === 'length' && localPts.length === 2) {
      buildConnector(localPts[0], localPts[1]);
    } else if (currentMode === 'circumference') {
      for (let i = 0; i < localPts.length - 1; i++) buildConnector(localPts[i], localPts[i + 1]);
      if (localPts.length >= 3) buildConnector(localPts[localPts.length - 1], localPts[0]);
    }
  };

  const totalCm = () => {
    if (currentMode === 'length') {
      return localPts.length < 2 ? 0 : localPts[0].distanceTo(localPts[1]) * cmPerUnit;
    }
    let sum = 0;
    for (let i = 0; i < localPts.length - 1; i++) sum += localPts[i].distanceTo(localPts[i + 1]);
    if (localPts.length >= 3) sum += localPts[localPts.length - 1].distanceTo(localPts[0]);
    return sum * cmPerUnit;
  };

  const buildCircumferenceFace = () => {
    clearCircumferenceFace();
    if (localPts.length < 3) return;

    const n = localPts.length;

    // Compute centroid
    const centroid = new THREE.Vector3();
    localPts.forEach(p => centroid.add(p));
    centroid.divideScalar(n);

    // Compute best-fit plane normal from stored hit normals
    const normal = new THREE.Vector3();
    localNormals.forEach(nrm => normal.add(nrm));
    if (localNormals.length > 0) normal.normalize(); else normal.set(0, 0, 1);

    // Build a local 2D coordinate frame on the plane
    const uAxis = new THREE.Vector3();
    if (Math.abs(normal.x) < 0.9) uAxis.set(1, 0, 0); else uAxis.set(0, 1, 0);
    uAxis.cross(normal).normalize();
    const vAxis = new THREE.Vector3().crossVectors(normal, uAxis).normalize();

    // Project each 3D point to 2D for triangulation
    const pts2d = localPts.map(p => {
      const rel = p.clone().sub(centroid);
      return new THREE.Vector2(rel.dot(uAxis), rel.dot(vAxis));
    });

    // Proper polygon triangulation (handles concave polygons)
    const faceIndices = THREE.ShapeUtils.triangulateShape(pts2d, []);

    // Check winding: signed area > 0 means CCW (front face toward outward normal).
    // If CW, flip each triangle so the front face points outward.
    let signedArea = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      signedArea += pts2d[i].x * pts2d[j].y - pts2d[j].x * pts2d[i].y;
    }
    if (signedArea < 0) faceIndices.forEach(t => { const tmp = t[1]; t[1] = t[2]; t[2] = tmp; });

    // Build geometry from original 3D points + triangulated indices
    const positions = [];
    localPts.forEach(p => positions.push(p.x, p.y, p.z));

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(faceIndices.flat());

    circumferenceFace = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.28,
      side: THREE.FrontSide,  // 뒤에서 보면 렌더링 안 됨 — 앞 측정 면이 등에 보이는 문제 방지
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }));
    model.add(circumferenceFace);

    // Compute centroid normal (average of stored hit normals)
    const avgNormal = new THREE.Vector3();
    localNormals.forEach(nrm => avgNormal.add(nrm));
    if (localNormals.length > 0) avgNormal.normalize(); else avgNormal.set(0, 0, 1);

    const maxRadius = Math.max(...localPts.map(p => centroid.distanceTo(p)));

    // Dominant mesh object for DecalGeometry projection
    const freq = {};
    hitObjects.forEach(o => { freq[o.uuid] = (freq[o.uuid] || 0) + 1; });
    const topUuid = Object.keys(freq).sort((a, b) => freq[b] - freq[a])[0];
    const dominantObject = hitObjects.find(o => o.uuid === topUuid) || hitObjects[0];

    circumferenceData = {
      localCentroid: centroid.clone(),
      localNormal: avgNormal.clone(),
      diameterCm: maxRadius * 2 * cmPerUnit,
      dominantObject,
    };
  };

  const emit = () => {
    if (currentMode === 'design') return;
    let phase;
    if (currentMode === 'length') {
      phase = localPts.length === 0 ? 'empty' : localPts.length === 1 ? 'one' : 'done';
    } else {
      phase = localPts.length === 0 ? 'empty' : localPts.length === 1 ? 'one' : 'measuring';
    }
    onUpdate({ phase, cm: totalCm(), count: localPts.length, mode: currentMode });
  };

  // ── Decal (design mode) ───────────────────────────────────────────────────

  let designTexture = null;
  let decalSizeCm = 8;
  let decalAspect = 1; // naturalHeight / naturalWidth
  let currentDecal = null;
  let lastDecalHit = null; // { object, point, normal }
  let decalRotationRad = 0;

  const buildDecal = () => {
    if (!lastDecalHit || !designTexture) return;
    if (currentDecal) {
      model.remove(currentDecal);
      currentDecal.geometry.dispose();
      currentDecal.material.dispose();
      currentDecal = null;
    }
    const { object, localPoint, localNormal } = lastDecalHit;

    // Convert stored model-local coords back to world space for DecalGeometry
    model.updateMatrixWorld();
    const worldPoint = model.localToWorld(localPoint.clone());
    const worldNormal = localNormal.clone().transformDirection(model.matrixWorld);

    const lookTarget = new THREE.Vector3().addVectors(worldPoint, worldNormal);
    const m = new THREE.Matrix4().lookAt(worldPoint, lookTarget, new THREE.Vector3(0, 1, 0));
    const orientation = new THREE.Euler().setFromRotationMatrix(m);
    orientation.z += decalRotationRad;

    const w = decalSizeCm / cmPerUnit;
    const h = w * decalAspect;
    const d = Math.max(w, h) * 2;

    try {
      const geom = new DecalGeometry(object, worldPoint, orientation, new THREE.Vector3(w, h, d));

      // Transform geometry vertices from world space → model-local space
      // so the decal rotates with the model
      const invModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
      const posAttr = geom.attributes.position;
      const tmp = new THREE.Vector3();
      for (let i = 0; i < posAttr.count; i++) {
        tmp.fromBufferAttribute(posAttr, i).applyMatrix4(invModel);
        posAttr.setXYZ(i, tmp.x, tmp.y, tmp.z);
      }
      posAttr.needsUpdate = true;

      const decalMat = new THREE.MeshBasicMaterial({
        map: designTexture,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      });
      currentDecal = new THREE.Mesh(geom, decalMat);
      model.add(currentDecal);
    } catch (e) {
      console.warn('DecalGeometry:', e);
    }
  };

  const placeDecalAt = (cx, cy) => {
    if (!designTexture) return;
    const rect = dom.getBoundingClientRect();
    raycaster.setFromCamera(
      new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1),
      camera
    );
    const hits = raycaster.intersectObject(body, true);
    if (!hits.length) return;
    const hit = hits[0];

    // Store in model-local space so buildDecal works correctly after rotation
    model.updateMatrixWorld();
    const worldNormal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    const invModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
    lastDecalHit = {
      object: hit.object,
      localPoint: model.worldToLocal(hit.point.clone()),
      localNormal: worldNormal.clone().transformDirection(invModel),
    };
    buildDecal();
    const effectiveCm = Math.max(decalSizeCm, decalSizeCm * decalAspect);
    onUpdate({ phase: 'placed', cm: effectiveCm, mode: 'design' });
    render();
  };

  const emitDesign = () => {
    if (!lastDecalHit) {
      onUpdate({ phase: 'empty', cm: 0, mode: 'design' });
    } else {
      onUpdate({ phase: 'placed', cm: Math.max(decalSizeCm, decalSizeCm * decalAspect), mode: 'design' });
    }
  };

  // ─────────────────────────────────────────────────────────────────────────

  const raycaster = new THREE.Raycaster();
  const pickAt = (cx, cy) => {
    const rect = dom.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1), camera);
    const hits = raycaster.intersectObject(body, true);
    return hits.length ? hits[0] : null;
  };

  const tap = (cx, cy) => {
    if (currentMode === 'design') { placeDecalAt(cx, cy); return; }
    const hit = pickAt(cx, cy); if (!hit) return;
    if (currentMode === 'length' && localPts.length >= 2) clearMeasure();
    addMarker(hit);
    rebuildConnectors();
    if (currentMode === 'circumference') buildCircumferenceFace();
    emit(); render();
  };

  let down = null, moved = false, pointers = {}, pinchDist0 = 0, pinchStart = 0, pitch = 0;
  let prevMidX = 0, prevMidY = 0;
  const yAxis = new THREE.Vector3(0, 1, 0);
  const xAxis = new THREE.Vector3(1, 0, 0);

  dom.addEventListener('pointerdown', e => {
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    const count = Object.keys(pointers).length;
    if (e.pointerType !== 'touch') {
      // Mouse/pen: 1-pointer drag rotates (original behavior)
      if (count === 1) { down = { x: e.clientX, y: e.clientY }; moved = false; dom.style.cursor = 'grabbing'; }
      else { const ids = Object.keys(pointers); const [a, b] = ids.map(id => pointers[id]); pinchDist0 = Math.hypot(a.x - b.x, a.y - b.y); pinchStart = camDist; }
    } else {
      // Touch: 1 finger = tap only, 2 fingers = rotate + zoom
      if (count === 1) { down = { x: e.clientX, y: e.clientY }; moved = false; }
      else if (count === 2) {
        moved = true; // prevent accidental tap when 2 fingers used
        const ids = Object.keys(pointers); const [a, b] = ids.map(id => pointers[id]);
        pinchDist0 = Math.hypot(a.x - b.x, a.y - b.y); pinchStart = camDist;
        prevMidX = (a.x + b.x) / 2; prevMidY = (a.y + b.y) / 2;
      }
    }
    dom.setPointerCapture?.(e.pointerId);
  });
  dom.addEventListener('pointermove', e => {
    if (!pointers[e.pointerId]) return;
    const prev = pointers[e.pointerId]; const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    const count = Object.keys(pointers).length;
    if (e.pointerType !== 'touch') {
      // Mouse/pen
      if (count >= 2) {
        const ids = Object.keys(pointers); const [a, b] = ids.map(id => pointers[id]);
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist0 > 0) { camDist = Math.max(2.2, Math.min(9, pinchStart * (pinchDist0 / d))); applyCamera(); render(); }
        moved = true; return;
      }
      if (down && (Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6)) moved = true;
      if (moved) {
        model.rotateOnWorldAxis(yAxis, dx * 0.01);
        const np = Math.max(-0.5, Math.min(0.5, pitch + dy * 0.008));
        model.rotateOnWorldAxis(xAxis, np - pitch); pitch = np; render();
      }
    } else {
      // Touch
      if (count >= 2) {
        // Two-finger: rotate by midpoint delta + pinch zoom by distance delta
        const ids = Object.keys(pointers); const [a, b] = ids.map(id => pointers[id]);
        const midX = (a.x + b.x) / 2, midY = (a.y + b.y) / 2;
        const mdx = midX - prevMidX, mdy = midY - prevMidY;
        model.rotateOnWorldAxis(yAxis, mdx * 0.01);
        const np = Math.max(-0.5, Math.min(0.5, pitch + mdy * 0.008));
        model.rotateOnWorldAxis(xAxis, np - pitch); pitch = np;
        prevMidX = midX; prevMidY = midY;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist0 > 0) { camDist = Math.max(2.2, Math.min(9, pinchStart * (pinchDist0 / d))); applyCamera(); }
        moved = true; render();
      } else if (count === 1 && down) {
        // 1-finger drag: just track movement to suppress tap — no rotation
        if (Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 8) moved = true;
      }
    }
  });
  dom.addEventListener('pointerup', e => {
    const wasMoved = moved; delete pointers[e.pointerId]; dom.releasePointerCapture?.(e.pointerId);
    if (Object.keys(pointers).length === 0) {
      dom.style.cursor = defaultCursor();
      if (down && !wasMoved) tap(e.clientX, e.clientY);
      down = null; prevMidX = 0; prevMidY = 0;
    }
  });
  dom.addEventListener('pointercancel', e => { delete pointers[e.pointerId]; });
  dom.addEventListener('wheel', e => { e.preventDefault(); camDist = Math.max(2.2, Math.min(9, camDist + e.deltaY * 0.002)); applyCamera(); render(); }, { passive: false });

  const tmp = new THREE.Vector3();
  const render = () => {
    renderer.render(scene, camera);
    const pts = localPts;
    if (pts.length >= 2 && currentMode !== 'design') {
      const a = pts[pts.length - 2], b = pts[pts.length - 1];
      tmp.copy(a).add(b).multiplyScalar(0.5);
      model.localToWorld(tmp); tmp.project(camera);
      const rect = dom.getBoundingClientRect();
      label.style.left = `${(tmp.x * 0.5 + 0.5) * rect.width}px`;
      label.style.top = `${(-tmp.y * 0.5 + 0.5) * rect.height}px`;
      label.style.display = 'block';
      label.textContent = totalCm().toFixed(1) + ' cm';
    } else { label.style.display = 'none'; }
  };

  const resize = () => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); render(); };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const boot = () => { if (W() < 8 || H() < 8) { requestAnimationFrame(boot); return; } resize(); };
  boot(); emit();

  return {
    setMode: (mode) => {
      currentMode = mode;
      dom.style.cursor = defaultCursor();
      if (mode === 'circumference') clearCircumferenceFace();
      clearMeasure();
      if (mode === 'design') { emitDesign(); } else { emit(); }
      render();
    },
    reset: () => {
      if (currentMode === 'design') {
        if (currentDecal) { model.remove(currentDecal); currentDecal.geometry.dispose(); currentDecal.material.dispose(); currentDecal = null; }
        lastDecalHit = null;
        emitDesign();
        render();
      } else {
        clearMeasure();
        if (currentMode === 'circumference') clearCircumferenceFace();
        emit(); render();
      }
    },
    dispose: () => {
      ro.disconnect();
      renderer.dispose();
      dom.parentNode?.removeChild(dom);
      label.parentNode?.removeChild(label);
      if (currentDecal) { model.remove(currentDecal); currentDecal.geometry.dispose(); currentDecal.material.dispose(); }
      if (designTexture) designTexture.dispose();
      clearCircumferenceFace();
    },
    setModelHeight: (h) => {
      currentHeightCm = h;
      cmPerUnit = currentHeightCm / size.y;
      buildDecal();
      emit();
      render();
    },
    getPixelsPerCm: () => {
      const topWorld = model.localToWorld(new THREE.Vector3(0, size.y / 2, 0));
      const botWorld = model.localToWorld(new THREE.Vector3(0, -size.y / 2, 0));
      topWorld.project(camera);
      botWorld.project(camera);
      const topPx = (-topWorld.y * 0.5 + 0.5) * H();
      const botPx = (-botWorld.y * 0.5 + 0.5) * H();
      return Math.abs(botPx - topPx) / currentHeightCm;
    },
    setDesignTexture: (url, aspect) => {
      decalAspect = aspect || 1;
      const loader = new THREE.TextureLoader();
      loader.load(url, (tex) => {
        if (designTexture) designTexture.dispose();
        designTexture = tex;
        buildDecal();
        render();
      });
    },
    setDecalSizeCm: (cm) => {
      decalSizeCm = cm;
      buildDecal();
      if (lastDecalHit) {
        onUpdate({ phase: 'placed', cm: Math.max(decalSizeCm, decalSizeCm * decalAspect), mode: 'design' });
      }
      render();
    },
    setDecalRotation: (rad) => {
      decalRotationRad = rad;
      buildDecal();
      render();
    },
    clearDecal: () => {
      if (currentDecal) { model.remove(currentDecal); currentDecal.geometry.dispose(); currentDecal.material.dispose(); currentDecal = null; }
      if (designTexture) { designTexture.dispose(); designTexture = null; }
      lastDecalHit = null;
      decalAspect = 1;
      emitDesign();
      render();
    },
    getCircumferenceData: () => {
      if (!circumferenceData) return null;
      return { diameterCm: circumferenceData.diameterCm };
    },
    placeDecalFromCircumference: () => {
      if (!designTexture || !circumferenceData) return false;
      const { localCentroid, localNormal, dominantObject } = circumferenceData;
      lastDecalHit = {
        object: dominantObject,
        localPoint: localCentroid.clone(),
        localNormal: localNormal.clone(),
      };
      buildDecal();
      const effectiveCm = Math.max(decalSizeCm, decalSizeCm * decalAspect);
      onUpdate({ phase: 'placed', cm: effectiveCm, mode: 'design' });
      render();
      return true;
    },
  };
}
