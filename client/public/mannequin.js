/* HEOBI mannequin tool — three.js (UMD global THREE).
   window.HEOBIMannequin.create(container, opts) -> api
   opts: { bodyColor, accent, modelHeightCm, shadowOpacity, onUpdate(state) }
   state: { phase: 'empty'|'one'|'done', cm, points }
*/
window.HEOBIMannequin = (function () {
  function create(container, opts) {
    opts = opts || {};
    var THREE = window.THREE;
    var accent = opts.accent || '#A24B3A';
    var bodyColor = opts.bodyColor || '#F1EDE4';
    var modelHeightCm = opts.modelHeightCm || 170;
    var shadowOpacity = opts.shadowOpacity != null ? opts.shadowOpacity : 0.18;
    var onUpdate = opts.onUpdate || function () {};

    var W = function () { return container.clientWidth || 360; };
    var H = function () { return container.clientHeight || 640; };

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W(), H());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    var dom = renderer.domElement;
    dom.style.display = 'block';
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';
    container.appendChild(dom);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 100);

    // ---- lights ----
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcdc4b2, 0.85));
    var key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(2.6, 5.4, 3.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1; key.shadow.camera.far = 22;
    key.shadow.camera.left = -3; key.shadow.camera.right = 3;
    key.shadow.camera.top = 4.5; key.shadow.camera.bottom = -4.5;
    key.shadow.bias = -0.0009;
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xffffff, 0.32);
    fill.position.set(-3.5, 2, -2.5);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.4);
    rim.position.set(0, 2, -4);
    scene.add(rim);

    // ---- body material ----
    var mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(bodyColor), roughness: 0.72, metalness: 0.0 });

    var body = new THREE.Group();
    function cap(r, len) {
      var m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 22), mat);
      m.castShadow = true; m.receiveShadow = true; return m;
    }
    function sph(r) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat);
      m.castShadow = true; m.receiveShadow = true; return m;
    }
    function place(mesh, x, y, z) { mesh.position.set(x, y, z); body.add(mesh); return mesh; }

    // head + neck
    var head = sph(0.185); head.scale.set(1, 1.18, 1.04); place(head, 0, 3.17, 0.02);
    place(cap(0.082, 0.1), 0, 2.93, 0);
    // torso
    place(cap(0.265, 0.26), 0, 2.52, 0);
    place(sph(0.15), 0.285, 2.73, 0);
    place(sph(0.15), -0.285, 2.73, 0);
    place(cap(0.232, 0.24), 0, 2.16, 0);
    place(cap(0.255, 0.16), 0, 1.85, 0);

    function limb(jx, jy, jz, rotZ, parts) {
      var g = new THREE.Group();
      g.position.set(jx, jy, jz);
      g.rotation.z = rotZ;
      parts.forEach(function (p) {
        var m = p.s ? sph(p.r) : cap(p.r, p.len);
        m.position.set(0, p.y, p.z || 0);
        g.add(m);
      });
      body.add(g);
      return g;
    }
    limb(0.31, 2.76, 0, 0.19, [
      { r: 0.104, len: 0.44, y: -0.30 },
      { r: 0.08, len: 0.42, y: -0.78 },
      { r: 0.082, s: true, y: -1.07 }
    ]);
    limb(-0.31, 2.76, 0, -0.19, [
      { r: 0.104, len: 0.44, y: -0.30 },
      { r: 0.08, len: 0.42, y: -0.78 },
      { r: 0.082, s: true, y: -1.07 }
    ]);
    limb(0.135, 1.74, 0, 0.045, [
      { r: 0.132, len: 0.58, y: -0.42 },
      { r: 0.102, len: 0.56, y: -1.05 },
    ]);
    limb(-0.135, 1.74, 0, -0.045, [
      { r: 0.132, len: 0.58, y: -0.42 },
      { r: 0.102, len: 0.56, y: -1.05 },
    ]);
    function foot(x) {
      var f = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 16), mat);
      f.rotation.x = Math.PI / 2;
      f.scale.set(1, 1, 0.62);
      f.position.set(x, 0.085, 0.07);
      f.castShadow = true; f.receiveShadow = true;
      body.add(f);
    }
    foot(0.135); foot(-0.135);

    var bbox = new THREE.Box3().setFromObject(body);
    var center = bbox.getCenter(new THREE.Vector3());
    var size = bbox.getSize(new THREE.Vector3());
    var heightUnits = size.y;
    var cmPerUnit = modelHeightCm / heightUnits;

    var model = new THREE.Group();
    body.position.set(-center.x, -center.y, -center.z);
    model.add(body);
    scene.add(model);

    var footY = bbox.min.y - center.y;
    var ground = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.ShadowMaterial({ opacity: shadowOpacity })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = footY + 0.001;
    ground.receiveShadow = true;
    scene.add(ground);

    var fitDist = heightUnits * 1.18 / Math.tan((camera.fov * Math.PI / 180) / 2) * 0.5 + 1.0;
    var camDist = fitDist;
    function applyCamera() {
      camera.position.set(0, camElev, camDist);
      camera.lookAt(0, 0, 0);
    }
    var camElev = 0.15;
    applyCamera();

    var accentColor = new THREE.Color(accent);
    var markerMat = new THREE.MeshBasicMaterial({ color: accentColor });
    var markers = [];
    var localPts = [];
    var connector = null;
    var label = document.createElement('div');
    label.style.cssText = 'position:absolute;transform:translate(-50%,-130%);pointer-events:none;font:600 11px/1 "DM Mono",monospace;letter-spacing:.04em;padding:3px 7px;border-radius:2px;white-space:nowrap;display:none;z-index:5;';
    label.style.background = accent;
    label.style.color = '#fff';
    container.style.position = container.style.position || 'relative';
    container.appendChild(label);

    function addMarker(worldPoint) {
      var local = model.worldToLocal(worldPoint.clone());
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 14), markerMat);
      dot.position.copy(local);
      model.add(dot);
      markers.push(dot);
      localPts.push(local.clone());
    }
    function clearMeasure() {
      markers.forEach(function (m) { model.remove(m); m.geometry.dispose(); });
      markers = []; localPts = [];
      if (connector) { model.remove(connector); connector.geometry.dispose(); connector = null; }
      label.style.display = 'none';
    }
    function buildConnector() {
      var a = localPts[0], b = localPts[1];
      var dir = new THREE.Vector3().subVectors(b, a);
      var len = dir.length();
      var geo = new THREE.CylinderGeometry(0.014, 0.014, len, 12);
      var c = new THREE.Mesh(geo, markerMat);
      var mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      c.position.copy(mid);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      model.add(c);
      connector = c;
    }
    function currentCm() {
      if (localPts.length < 2) return 0;
      return localPts[0].distanceTo(localPts[1]) * cmPerUnit;
    }
    function emit() {
      var phase = localPts.length === 0 ? 'empty' : (localPts.length === 1 ? 'one' : 'done');
      onUpdate({ phase: phase, cm: currentCm(), points: localPts.length });
    }

    var raycaster = new THREE.Raycaster();
    function pickAt(clientX, clientY) {
      var rect = dom.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      var hits = raycaster.intersectObject(body, true);
      return hits.length ? hits[0].point : null;
    }
    function tap(clientX, clientY) {
      var p = pickAt(clientX, clientY);
      if (!p) return;
      if (localPts.length >= 2) clearMeasure();
      addMarker(p);
      if (localPts.length === 2) buildConnector();
      emit();
      render();
    }

    var down = null, moved = false, pointers = {}, pinchStart = 0, pinchDist0 = 0;
    var yAxis = new THREE.Vector3(0, 1, 0);
    var xAxis = new THREE.Vector3(1, 0, 0);
    function onDown(e) {
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 1) {
        down = { x: e.clientX, y: e.clientY }; moved = false;
        dom.style.cursor = 'grabbing';
      } else if (Object.keys(pointers).length === 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinchDist0 = Math.hypot(a.x - b.x, a.y - b.y);
        pinchStart = camDist;
      }
      dom.setPointerCapture && dom.setPointerCapture(e.pointerId);
    }
    function onMove(e) {
      if (!pointers[e.pointerId]) return;
      var prev = pointers[e.pointerId];
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(pointers).length;
      if (n >= 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist0 > 0) {
          camDist = Math.max(2.2, Math.min(9, pinchStart * (pinchDist0 / d)));
          applyCamera();
          render();
        }
        moved = true;
        return;
      }
      if (down) {
        if (Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) moved = true;
        if (moved) {
          model.rotateOnWorldAxis(yAxis, dx * 0.01);
          var np = pitch + dy * 0.008;
          np = Math.max(-0.5, Math.min(0.5, np));
          model.rotateOnWorldAxis(xAxis, np - pitch);
          pitch = np;
          render();
        }
      }
    }
    var pitch = 0;
    function onUp(e) {
      var wasMoved = moved;
      delete pointers[e.pointerId];
      dom.releasePointerCapture && dom.releasePointerCapture(e.pointerId);
      if (Object.keys(pointers).length === 0) {
        dom.style.cursor = 'grab';
        if (down && !wasMoved) tap(e.clientX, e.clientY);
        down = null;
      }
    }
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);
    dom.addEventListener('wheel', function (e) {
      e.preventDefault();
      camDist = Math.max(2.2, Math.min(9, camDist + e.deltaY * 0.002));
      applyCamera(); render();
    }, { passive: false });

    var v = new THREE.Vector3();
    function render() {
      renderer.render(scene, camera);
      if (localPts.length === 2 && connector) {
        v.copy(localPts[0]).add(localPts[1]).multiplyScalar(0.5);
        model.localToWorld(v);
        v.project(camera);
        var rect = dom.getBoundingClientRect();
        var x = (v.x * 0.5 + 0.5) * rect.width;
        var y = (-v.y * 0.5 + 0.5) * rect.height;
        label.style.left = x + 'px';
        label.style.top = y + 'px';
        label.style.display = 'block';
        label.textContent = currentCm().toFixed(1) + ' cm';
      } else {
        label.style.display = 'none';
      }
    }

    function resize() {
      renderer.setSize(W(), H());
      camera.aspect = W() / H();
      camera.updateProjectionMatrix();
      render();
    }
    var ro = new ResizeObserver(resize);
    ro.observe(container);

    function boot() {
      if (W() < 8 || H() < 8) { requestAnimationFrame(boot); return; }
      resize();
    }
    boot();
    emit();

    return {
      reset: function () { clearMeasure(); emit(); render(); },
      dispose: function () { ro.disconnect(); renderer.dispose(); if (dom.parentNode) dom.parentNode.removeChild(dom); }
    };
  }
  return { create: create };
})();
