/* Station 1: Hofmannscher Zersetzungsapparat als 3D-Simulation (Three.js). Keine Namen der Gase, keine Verhältnisse im Bild: das finden die Schüler selbst heraus. */
(function () {
  'use strict';
  var cv = $('hfcv'); if (!cv) return;
  var W0 = 960, H0 = 800, ML = 0.08, Y0 = 5.2, XL = -1.7, XR = 1.7, RT = 0.34, K = 1.0;   // K: mL Gas je Minute im linken Schenkel, rechts doppelt so viel
  var renderer, scene, camera, hasGL = false;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); hasGL = true; } catch (e) { hasGL = false; }
  var HF = window.HF = { vl: 0, vr: 0, t: 0, power: false, fastOn: false, rows: [] };
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function say(msg, cls) { var f = $('hfmsg'); f.hidden = !msg; f.className = 'fb ' + (cls || ''); f.innerHTML = msg || ''; }
  function r5(x) { return Math.round(x * 2) / 2; }
  function clock(t) { var s = Math.round(t * 60), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  var az = 0.38, el = 0.2, rad = 19, ty = 3.7;
  var wl, wr, wf, bubL, bubR, led, panel, panelCtx, panelTex;
  var BN = 70, bl = [], br = [];

  if (hasGL) {
    renderer.setSize(W0, H0, false); renderer.setPixelRatio(1);
    scene = new THREE.Scene(); scene.background = new THREE.Color(0x3d4b5e);
    camera = new THREE.PerspectiveCamera(36, W0 / H0, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    var dl = new THREE.DirectionalLight(0xffffff, 0.6); dl.position.set(5, 10, 8); scene.add(dl);
    var pl = new THREE.PointLight(0xffffff, 0.3); pl.position.set(-6, 6, 4); scene.add(pl);
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshPhongMaterial({ color: 0x34414f, shininess: 10 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.62; scene.add(floor);
    var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sx = sc.getContext('2d'), sg = sx.createRadialGradient(64, 64, 20, 64, 64, 64);
    sg.addColorStop(0, 'rgba(30,41,59,.3)'); sg.addColorStop(1, 'rgba(30,41,59,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -0.6, 0.4); scene.add(shadow);

    var glass = new THREE.MeshPhongMaterial({ color: 0xd6edf3, transparent: true, opacity: 0.2, side: THREE.DoubleSide, shininess: 130, specular: 0xffffff, depthWrite: false });
    var metal = new THREE.MeshPhongMaterial({ color: 0xa8b4c4, shininess: 70 }), dark = new THREE.MeshPhongMaterial({ color: 0x1f2937, shininess: 20 });
    var silver = new THREE.MeshPhongMaterial({ color: 0xcbd5e1, shininess: 120, specular: 0xffffff });
    function cyl(r1, r2, h, mat, x, y, z, seg, open) { var m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 32, 1, !!open), mat); m.position.set(x, y, z); scene.add(m); return m; }
    // Stativ
    var base = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.3, 3.2), new THREE.MeshPhongMaterial({ color: 0x64748b, shininess: 40 })); base.position.set(0, -0.47, -0.3); scene.add(base);
    cyl(0.09, 0.09, 5.8, metal, 0, 2.6, -0.5, 16);
    [[2.0, 0.5], [4.9, 0.5]].forEach(function (c) {
      var arm = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.12, 0.16), metal); arm.position.set(0, c[0], -0.5); scene.add(arm);
      [XL, XR].forEach(function (xx) { var rg = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.045, 8, 28), metal); rg.position.set(xx, c[0], 0); rg.rotation.x = Math.PI / 2; scene.add(rg); });
    });
    // Glasrohre
    [XL, XR].forEach(function (xx) {
      var tb = cyl(RT, RT, 5.5, glass, xx, 3.0, 0, 36, true); tb.renderOrder = 4;
      var cap = new THREE.Mesh(new THREE.SphereGeometry(RT, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass); cap.position.set(xx, 5.75, 0); cap.renderOrder = 4; scene.add(cap);
      cyl(0.11, 0.11, 0.35, metal, xx, 6.05, 0, 16);                      // Hahn
      var hd = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.1), dark); hd.position.set(xx, 6.05, 0); scene.add(hd);
      cyl(0.38, 0.34, 0.34, dark, xx, 0.05, 0, 24);                       // Stopfen
      cyl(0.035, 0.035, 0.95, silver, xx, 0.62, 0, 10);                   // Elektrode
    });
    cyl(0.13, 0.13, 6.7, glass, 0, 3.6, 0, 24, true).renderOrder = 4;      // Mittelrohr
    var cross = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 3.5, 24, 1, true), glass); cross.rotation.z = Math.PI / 2; cross.position.set(0, 0.3, 0); cross.renderOrder = 4; scene.add(cross);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.78, 32, 20, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.82), glass); bulb.position.set(0, 7.6, 0); bulb.rotation.x = Math.PI; bulb.renderOrder = 4;
    // Trichter als offene Kugelschale (unten offen zum Rohr): oberer Teil als Zylinder + Kegel
    var cone = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.13, 0.9, 28, 1, true), glass); cone.position.set(0, 7.05, 0); cone.renderOrder = 4; scene.add(cone);
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.62, 0.9, 28, 1, true), glass); neck.position.set(0, 7.95, 0); neck.renderOrder = 4; scene.add(neck);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.045, 8, 28), new THREE.MeshPhongMaterial({ color: 0xe2f1f5, transparent: true, opacity: 0.8, shininess: 130 })); rim.rotation.x = Math.PI / 2; rim.position.set(0, 8.4, 0); rim.renderOrder = 4; scene.add(rim);
    // Wasser
    var wmat = new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, shininess: 80, specular: 0xffffff, depthWrite: false });
    function wat(r, x) { var g = new THREE.CylinderGeometry(r, r, 1, 32); g.translate(0, 0.5, 0); var m = new THREE.Mesh(g, wmat); m.position.set(x, 0.25, 0); m.renderOrder = 2; scene.add(m); return m; }
    wl = wat(RT - 0.04, XL); wr = wat(RT - 0.04, XR); wf = new THREE.Mesh(new THREE.BufferGeometry(), wmat); wf.renderOrder = 2; scene.add(wf);
    // Wasser im Trichter folgt der Kegelform des Glases (Boden bei y=6.6, Radius 0.13 bis 0.62 auf 0.9 Höhe)
    wf.setLevel = function (h) { var r = 0.13 + (0.6 - 0.13) * h / 0.9; this.geometry.dispose(); this.geometry = new THREE.CylinderGeometry(r, 0.13, h, 28); this.position.set(0, 6.6 + h / 2, 0); };
    wf.setLevel(0.7);
    var wc = wat(0.1, 0); wc.scale.y = 6.4; wc.position.y = 0.3;
    var wx = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.4, 20), wmat); wx.rotation.z = Math.PI / 2; wx.position.set(0, 0.3, 0); wx.renderOrder = 2; scene.add(wx);
    // Skala (Ringbögen an der Vorderseite der Messrohre) und Ziffern
    function numSprite(txt, x, y, z, s, col) {
      var c = document.createElement('canvas'); c.width = 128; c.height = 64; var g = c.getContext('2d'); g.font = 'bold 40px Arial'; g.fillStyle = col || '#f1f5f9'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 34);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false })); sp.position.set(x, y, z); sp.scale.set(s * 2, s, 1); sp.renderOrder = 10; scene.add(sp); return sp;
    }
    [XL, XR].forEach(function (xx, side) {
      var pts = [];
      for (var v = 0; v <= 50; v += 5) {
        var y = Y0 - v * ML, a = (v % 10 === 0 ? 1.45 : 0.7), n = 14;
        for (var i = 0; i < n; i++) { var a1 = -a + 2 * a * i / n, a2 = -a + 2 * a * (i + 1) / n, rr = RT + 0.012; pts.push(xx + Math.sin(a1) * rr, y, Math.cos(a1) * rr, xx + Math.sin(a2) * rr, y, Math.cos(a2) * rr); }
        if (v % 10 === 0) numSprite(String(v), xx + (side ? 0.92 : -0.92), y, 0.2, 0.34);
      }
      var gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      var ls = new THREE.LineSegments(gm, new THREE.LineBasicMaterial({ color: 0xf1f5f9 })); ls.renderOrder = 6; scene.add(ls);
      numSprite('mL', xx + (side ? 0.92 : -0.92), Y0 + 0.42, 0.2, 0.3, '#cbd5e1');
    });
    // Anschlüsse und Netzgerät
    [[XL, 0xdc2626, '+'], [XR, 0x1e293b, '−']].forEach(function (c) {
      cyl(0.09, 0.09, 0.4, new THREE.MeshPhongMaterial({ color: c[1], shininess: 70 }), c[0], -0.36, 0, 14);
      numSprite(c[2], c[0] + (c[0] < 0 ? -0.75 : 0.75), -0.1, 0.1, 0.62, '#f8fafc');
    });
    var box = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 1.3), new THREE.MeshPhongMaterial({ color: 0x64748b, shininess: 50 })); box.position.set(0, -0.17, 2.7); scene.add(box);
    var pc = document.createElement('canvas'); pc.width = 256; pc.height = 96; panelCtx = pc.getContext('2d'); panelTex = new THREE.CanvasTexture(pc);
    panel = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.62), new THREE.MeshBasicMaterial({ map: panelTex })); panel.position.set(0, -0.02, 3.36); scene.add(panel);
    led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshBasicMaterial({ color: 0x7f1d1d })); led.position.set(1.0, 0.36, 3.2); scene.add(led);
    function wire(pts, col) { var cu = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })); var m = new THREE.Mesh(new THREE.TubeGeometry(cu, 40, 0.045, 8, false), new THREE.MeshPhongMaterial({ color: col, shininess: 60 })); scene.add(m); }
    wire([[-0.9, 0.0, 3.35], [-1.3, -0.5, 2.8], [-1.55, -0.55, 1.2], [XL, -0.5, 0.15], [XL, -0.55, 0]], 0xdc2626);
    wire([[0.9, 0.0, 3.35], [1.3, -0.5, 2.8], [1.55, -0.55, 1.2], [XR, -0.5, 0.15], [XR, -0.55, 0]], 0x111827);
    // Bläschen
    var bc = document.createElement('canvas'); bc.width = bc.height = 64; var bg = bc.getContext('2d'), gr = bg.createRadialGradient(26, 26, 3, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.7, 'rgba(235,248,255,.7)'); gr.addColorStop(1, 'rgba(210,235,250,0)'); bg.fillStyle = gr; bg.fillRect(0, 0, 64, 64);
    var btex = new THREE.CanvasTexture(bc);
    function mkBub() {
      var g = new THREE.BufferGeometry(), arr = new Float32Array(BN * 3); for (var i = 0; i < BN; i++) arr[i * 3 + 1] = -50;
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      var p = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, map: btex, transparent: true, depthWrite: false, sizeAttenuation: true })); p.frustumCulled = false; p.renderOrder = 3; scene.add(p); return p;
    }
    bubL = mkBub(); bubR = mkBub();
    for (var i = 0; i < BN; i++) { bl.push({ on: false, x: 0, y: 0, z: 0, v: 0 }); br.push({ on: false, x: 0, y: 0, z: 0, v: 0 }); }
  }

  // ------------------------------------------------------------------ Anzeige und Zustand
  function levels() { return [Y0 - ML * HF.vl, Y0 - ML * HF.vr]; }
  function paintPanel() {
    if (!hasGL) return; var g = panelCtx; g.fillStyle = '#0f172a'; g.fillRect(0, 0, 256, 96);
    g.fillStyle = HF.power ? '#4ade80' : '#94a3b8'; g.font = 'bold 34px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(HF.power ? '10,0 V  =' : '0,0 V  =', 128, 34); g.font = 'bold 20px Arial'; g.fillText(HF.power ? 'Strom an' : 'Strom aus', 128, 72); panelTex.needsUpdate = true;
    led.material.color.set(HF.power ? 0x22c55e : 0x7f1d1d);
  }
  function applyLevels() {
    var L = levels(); HF.lv = L;
    if (hasGL) {
      wl.scale.y = Math.max(0.001, L[0] - 0.25); wr.scale.y = Math.max(0.001, L[1] - 0.25);
      var tot = HF.vl + HF.vr; wf.setLevel(Math.min(0.86, 0.6 + tot * 0.0035)); paintPanel();
    }
    $('hfvl').textContent = r5(HF.vl).toFixed(1).replace('.', ',') + ' mL';
    $('hfvr').textContent = r5(HF.vr).toFixed(1).replace('.', ',') + ' mL';
    $('hfclock').textContent = clock(HF.t);
    var b = $('hfpower'); b.textContent = HF.power ? '⏹ Strom ausschalten' : '⚡ Strom einschalten';
    $('hffast').classList.toggle('on', HF.fastOn); $('hffast').setAttribute('aria-pressed', HF.fastOn); $('hffast').textContent = HF.fastOn ? '⏩ Zeitraffer: an' : '⏩ Zeitraffer: aus';
    $('hfnote').disabled = !(HF.vl > 0.4);
  }
  function step(min) {   // Gasbildung: links K, rechts 2K
    var room = 50 - HF.vr; if (room <= 0) { HF.power = false; return; }
    var d = Math.min(min, room / (2 * K)); HF.t += d; HF.vl = Math.min(50, HF.vl + K * d); HF.vr = Math.min(50, HF.vr + 2 * K * d);
    if (HF.vr >= 49.999) { HF.vr = 50; HF.power = false; say('Das rechte Messrohr ist voll, der Strom schaltet sich ab. Lies die Werte ab und notiere sie, oder fülle das Wasser neu ein.', ''); }
  }
  HF.state = function () { return { t: HF.t, vl: HF.vl, vr: HF.vr, power: HF.power }; };
  HF.fast = function (min) { step(min); applyLevels(); document.dispatchEvent(new CustomEvent('hfchange')); };
  HF.take = function (side, ml) { var k = side === 'l' ? 'vl' : 'vr'; if (HF[k] < ml) return false; HF[k] -= ml; applyLevels(); document.dispatchEvent(new CustomEvent('hfchange')); return true; };
  HF.reset = function () { HF.vl = HF.vr = HF.t = 0; HF.power = false; HF.rows = []; renderRows(); applyLevels(); say(''); document.dispatchEvent(new CustomEvent('hfchange')); };

  // ------------------------------------------------------------------ Kamera
  function setCam() { camera.position.set(rad * Math.cos(el) * Math.sin(az), ty + rad * Math.sin(el), rad * Math.cos(el) * Math.cos(az)); camera.lookAt(0, ty, 0); }
  var ptrs = {}, pinch0 = 0, rad0 = 0;
  cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = Object.keys(ptrs); if (k.length === 2) { var a = ptrs[k[0]], b = ptrs[k[1]]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); rad0 = rad; } });
  cv.addEventListener('pointermove', function (e) {
    var p = ptrs[e.pointerId]; if (!p) return; var k = Object.keys(ptrs);
    if (k.length === 1) { az = clamp(az - (e.clientX - p.x) * 0.008, -1.5, 1.5); el = clamp(el + (e.clientY - p.y) * 0.005, -0.1, 0.9); }
    else if (k.length === 2) { ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var a = ptrs[k[0]], b = ptrs[k[1]]; var d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) rad = clamp(rad0 * pinch0 / d, 9, 26); return; }
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function (e) { delete ptrs[e.pointerId]; pinch0 = 0; }); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); rad = clamp(rad * Math.exp(e.deltaY * 0.001), 9, 26); }, { passive: false });
  document.querySelectorAll('[data-hview]').forEach(function (b) {
    b.addEventListener('click', function () { var v = b.getAttribute('data-hview'); if (v === 'front') { az = 0; el = 0.08; rad = 16; ty = 3.9; } else if (v === 'top') { az = 0.2; el = 0.55; rad = 19; ty = 4.4; } else { az = 0.38; el = 0.2; rad = 19; ty = 3.7; } });
  });

  // ------------------------------------------------------------------ Bedienung und Messwerte
  $('hfpower').addEventListener('click', function () {
    if (HF.vr >= 50) { say('Das rechte Messrohr ist voll. Fülle das Wasser neu ein (Knopf „Neu einfüllen“).', 'bad'); return; }
    HF.power = !HF.power; say(HF.power ? 'Der Strom fließt. Beobachte die Elektroden und die Pegel in den beiden Messrohren.' : '', ''); applyLevels();
  });
  $('hffast').addEventListener('click', function () { HF.fastOn = !HF.fastOn; applyLevels(); });
  $('hfreset').addEventListener('click', function () { HF.reset(); });
  function renderRows() {
    var h = ''; HF.rows.forEach(function (r, i) { h += '<tr><td>' + (i + 1) + '</td><td>' + r.t + '</td><td>' + r.l + '</td><td>' + r.r + '</td><td><b>' + r.q + '</b></td></tr>'; });
    $('hflog').innerHTML = h || '<tr><td colspan="5" class="small">Noch keine Messwerte. Schalte den Strom ein und notiere die Pegel, zum Beispiel alle paar Minuten.</td></tr>';
  }
  $('hfnote').addEventListener('click', function () {
    if (HF.vl <= 0.4) return;
    var l = r5(HF.vl), r = r5(HF.vr), q = (r / l).toFixed(1).replace('.', ',');
    HF.rows.push({ t: clock(HF.t), l: l.toFixed(1).replace('.', ','), r: r.toFixed(1).replace('.', ','), q: q });
    renderRows(); document.dispatchEvent(new CustomEvent('hfrows'));
  });
  renderRows();

  // ------------------------------------------------------------------ Zeichnen ohne WebGL (Vorderansicht)
  var c2 = null;
  function draw2d() {
    if (!c2) { c2 = cv.getContext('2d'); }
    var g = c2; g.fillStyle = '#3d4b5e'; g.fillRect(0, 0, W0, H0);
    var S = 78, ox = W0 / 2, oy = H0 - 80;
    function X(x) { return ox + x * S; } function Y(y) { return oy - y * S; }
    var L = levels();
    g.fillStyle = 'rgba(56,189,248,.6)'; g.fillRect(X(-0.06), Y(6.9), 0.12 * S, 6.6 * S);
    g.fillRect(X(XL), Y(0.3), (XR - XL) * S, 0.3 * S);
    [[XL, L[0]], [XR, L[1]]].forEach(function (a) { g.fillRect(X(a[0]) - (RT - 0.04) * S, Y(a[1]), (RT - 0.04) * 2 * S, (a[1] - 0.25) * S); });
    g.fillStyle = 'rgba(56,189,248,.6)'; g.fillRect(X(-0.6), Y(7.1 + HF.vl * 0.002), 1.2 * S, (0.7) * S);
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 2;
    [XL, XR].forEach(function (x) { g.strokeRect(X(x) - RT * S, Y(5.75), RT * 2 * S, 5.5 * S); });
    g.strokeRect(X(-0.13), Y(6.9), 0.26 * S, 6.6 * S);
    g.beginPath(); g.moveTo(X(-0.62), Y(8.4)); g.lineTo(X(-0.13), Y(6.9)); g.moveTo(X(0.62), Y(8.4)); g.lineTo(X(0.13), Y(6.9)); g.stroke();
    g.fillStyle = '#f1f5f9'; g.font = 'bold 22px Arial'; g.textAlign = 'center';
    for (var v = 0; v <= 50; v += 10) { g.fillText(String(v), X(XL) - 0.8 * S, Y(Y0 - v * ML) + 7); g.fillText(String(v), X(XR) + 0.8 * S, Y(Y0 - v * ML) + 7); g.fillRect(X(XL) - RT * S, Y(Y0 - v * ML) - 1, 0.5 * S, 2); g.fillRect(X(XR) + (RT - 0.5) * S, Y(Y0 - v * ML) - 1, 0.5 * S, 2); }
    g.font = 'bold 34px Arial'; g.fillText('+', X(XL), Y(-0.2) + 12); g.fillText('−', X(XR), Y(-0.2) + 12);
  }

  // ------------------------------------------------------------------ Schleife
  var last = performance.now(), sl = 0, sr = 0;
  function spawn(arr, xx, rate, dt, topY) {
    var n = rate * dt + (arr.acc || 0); arr.acc = n % 1; n = Math.floor(n);
    for (var k = 0; k < n; k++) { var f = null; for (var i = 0; i < arr.length; i++) if (!arr[i].on) { f = arr[i]; break; } if (!f) break; f.on = true; f.x = xx + (Math.random() - 0.5) * 0.14; f.z = (Math.random() - 0.5) * 0.14; f.y = 1.05; f.v = 0.8 + Math.random() * 0.8; }
  }
  function upd(arr, pts, topY, dt, sp) {
    var pos = pts.geometry.attributes.position.array;
    for (var i = 0; i < arr.length; i++) {
      var b = arr[i];
      if (b.on) { b.y += b.v * dt * sp; b.x += Math.sin(b.y * 7 + i) * 0.0012 * sp; if (b.y >= topY - 0.03) b.on = false; }
      pos[i * 3] = b.x; pos[i * 3 + 1] = b.on ? b.y : -50; pos[i * 3 + 2] = b.z;
    }
    pts.geometry.attributes.position.needsUpdate = true;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!$('m1').classList.contains('on')) return;
    if (HF.power) { step(dt * (HF.fastOn ? 2.0 : 0.2)); applyLevels(); document.dispatchEvent(new CustomEvent('hfchange')); }
    if (!hasGL) { draw2d(); return; }
    var sp = HF.fastOn ? 3 : 1, L = HF.lv || levels();
    if (HF.power) { spawn(bl, XL, 16 * sp, dt); spawn(br, XR, 32 * sp, dt); }
    upd(bl, bubL, L[0], dt, sp); upd(br, bubR, L[1], dt, sp);
    setCam(); renderer.render(scene, camera);
  }
  applyLevels();
  if (hasGL) { setCam(); renderer.render(scene, camera); } else { $('hfnogl').hidden = false; draw2d(); }
  requestAnimationFrame(loop);
  document.addEventListener('tabchange', function (e) { if (e.detail !== 'm1' && HF.power) { HF.power = false; applyLevels(); } });
  HF.hasGL = hasGL;
})();
