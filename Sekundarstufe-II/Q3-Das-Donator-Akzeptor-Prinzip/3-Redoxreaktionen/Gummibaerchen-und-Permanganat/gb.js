/* Station 1: 3D-Petrischale mit Gummibärchen in Kaliumpermanganat-Lösung.
   Die Färbung wird aus Lichtabsorption der sechs Mangan-Spezies berechnet (Lambert-Beer, je Farbkanal). */
(function () {
  'use strict';
  var GB = window.GB = { photos: [null, null, null, null, null, null], t: 0, inDish: false };
  // Absorption je Kanal (R,G,B) für die Schichtdicke der Lösung
  /* Strukturformeln als kleine SVG-Grafik: Mn in der Mitte, Liganden oben/links/rechts/unten; n = 1 Einfach-, 2 Doppelbindung */
  function struct(lig, vb) {
    var P = { u: [50, 16], l: [14, 40], r: [86, 40], d: [50, 64] }, g = '';
    function lab(x, y, t, pos) {
      var m = t.match(/^([A-Za-z]+)(⁻)?$/);
      return '<text x="' + (m[1] === 'OH' ? x - 5 : x) + '" y="' + (y + 5) + '" text-anchor="' + (m[1] === 'OH' ? 'start' : 'middle') + '" font-size="16" font-weight="700" fill="currentColor" stroke="none">' + m[1] + '</text>' + (m[2] ? '<text x="' + (x + (pos === 'l' ? -13 : 13)) + '" y="' + (y + (pos === 'd' ? 13 : -9)) + '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" stroke="none">−</text>' : '');
    }
    lig.forEach(function (L) {
      var q = P[L.p], dx = q[0] - 50, dy = q[1] - 40, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
      var r1 = uy ? 11 : 19, r2 = uy ? 10 : 9, x1 = 50 + ux * r1, y1 = 40 + uy * r1, x2 = q[0] - ux * r2, y2 = q[1] - uy * r2, nx = -uy * 2.6, ny = ux * 2.6;
      if (L.n === 2) g += '<line x1="' + (x1 + nx) + '" y1="' + (y1 + ny) + '" x2="' + (x2 + nx) + '" y2="' + (y2 + ny) + '"/><line x1="' + (x1 - nx) + '" y1="' + (y1 - ny) + '" x2="' + (x2 - nx) + '" y2="' + (y2 - ny) + '"/>';
      else g += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
      g += lab(q[0], q[1], L.t, L.p);
      /* freie Elektronenpaare am Sauerstoff: Doppelbindung und OH 2, O⁻ 3 */
      var cx = q[0], ds = [[-uy, ux], [uy, -ux]];
      if (L.t === 'O⁻') ds.push([ux, uy]);
      ds.forEach(function (d) {
        var mx = cx + d[0] * 12.5, my = q[1] + d[1] * 12.5, tx = -d[1] * 4, ty = d[0] * 4;
        g += '<line x1="' + (mx - tx) + '" y1="' + (my - ty) + '" x2="' + (mx + tx) + '" y2="' + (my + ty) + '" stroke-width="2.2"/>';
      });
    });
    g += '<text x="50" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor" stroke="none">Mn</text>';
    return '<svg class="sf" viewBox="' + (vb || '0 3 100 74') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Strukturformel" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' + g + '</svg>';
  }
  var SP = [
    { f: 'MnO₄⁻', oz: '+7', A: [0.6, 1.75, 0.2], s: struct([{ p: 'u', n: 2, t: 'O' }, { p: 'l', n: 2, t: 'O' }, { p: 'r', n: 2, t: 'O' }, { p: 'd', n: 1, t: 'O⁻' }]) },   // violett
    { f: 'MnO₄²⁻', oz: '+6', A: [1.5, 0.2, 1.2], s: struct([{ p: 'u', n: 2, t: 'O' }, { p: 'l', n: 2, t: 'O' }, { p: 'r', n: 1, t: 'O⁻' }, { p: 'd', n: 1, t: 'O⁻' }]) },    // grün
    { f: 'MnO₄³⁻', oz: '+5', A: [1.6, 0.7, 0.1], s: struct([{ p: 'u', n: 2, t: 'O' }, { p: 'l', n: 1, t: 'O⁻' }, { p: 'r', n: 1, t: 'O⁻' }, { p: 'd', n: 1, t: 'O⁻' }]) },    // blau
    { f: 'MnO₂', oz: '+4', A: [0.5, 0.95, 1.6], s: struct([{ p: 'l', n: 2, t: 'O' }, { p: 'r', n: 2, t: 'O' }], '0 14 100 52') },      // braun
    { f: 'MnO(OH)', oz: '+3', A: [0.08, 1.7, 1.5], s: struct([{ p: 'l', n: 2, t: 'O' }, { p: 'r', n: 1, t: 'OH' }], '0 14 100 52') },      // rot
    { f: 'Mn²⁺', oz: '+2', A: [0.015, 0.03, 0.02], s: 'Mn²⁺' }    // farblos
  ];
  GB.SP = SP;
  var BND = [0.14, 0.27, 0.40, 0.62, 0.76], W = 0.016, TOTAL = 36;   // Grenzen der Stufen (Anteil der Versuchszeit), Versuchsdauer in min
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function frac(t) {
    var c = [1], i; for (i = 0; i < 5; i++) c.push(1 / (1 + Math.exp(-(t - BND[i]) / W)));
    c.push(0); var f = []; for (i = 0; i < 6; i++) f.push(Math.max(0, c[i] - c[i + 1]));
    var s = f.reduce(function (a, b) { return a + b; }, 0); return f.map(function (x) { return x / s; });
  }
  function color(t) {
    t = clamp(t, 0, 1); var f = frac(t), A = [0, 0, 0], i, k;
    for (i = 0; i < 6; i++) for (k = 0; k < 3; k++) A[k] += f[i] * SP[i].A[k];
    return [Math.round(255 * Math.exp(-A[0])), Math.round(255 * Math.exp(-A[1])), Math.round(255 * Math.exp(-A[2]))];
  }
  GB.frac = frac; GB.color = color;
  function dominant(t) { var f = frac(t), b = 0, i; for (i = 1; i < 6; i++) if (f[i] > f[b]) b = i; return { i: b, p: f[b] }; }
  function clock(t) { var m = t * TOTAL, mm = Math.floor(m), ss = Math.floor((m - mm) * 60); return mm + ' min ' + (ss < 10 ? '0' : '') + ss + ' s'; }

  var box = $('gbcv'); if (!box) return;
  var cv = $('gbcv'), W0 = 960, H0 = 600, gl = null, renderer, scene, camera;
  var running = false, fast = false, userPaused = true, t = 0, last = performance.now(), phase = 'ready', fall = 0;
  var az = 0.55, el = 1.0, rad = 11.5, flashT = 0, ripple = null;

  function say(msg, cls) { var f = $('gbmsg'); f.hidden = !msg; f.className = 'fb ' + (cls || ''); f.innerHTML = msg || ''; }

  // ------------------------------------------------------------------ Szene
  var hasGL = false;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); hasGL = true; } catch (e) { hasGL = false; }
  var R = 3.4, HL = 0.7, liqTex, liqCtx, liqTop, liqSide, bear, specks, bubbles = [], sk = [], ring;
  if (hasGL) {
    renderer.setSize(W0, H0, false); renderer.setPixelRatio(1);
    scene = new THREE.Scene(); scene.background = new THREE.Color(0xe6ecf3);
    camera = new THREE.PerspectiveCamera(38, W0 / H0, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    var dl = new THREE.DirectionalLight(0xffffff, 0.55); dl.position.set(4, 9, 5); scene.add(dl);
    var pl = new THREE.PointLight(0xffffff, 0.35); pl.position.set(-5, 6, -3); scene.add(pl);
    // Tisch
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshPhongMaterial({ color: 0xf1f4f8, shininess: 30 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.03; scene.add(floor);
    var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sx = sc.getContext('2d'), sg = sx.createRadialGradient(64, 64, 30, 64, 64, 64);
    sg.addColorStop(0, 'rgba(30,41,59,.28)'); sg.addColorStop(1, 'rgba(30,41,59,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
    var shadow = new THREE.Mesh(new THREE.CircleGeometry(R * 1.35, 48), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.01; scene.add(shadow);
    // Petrischale
    var glass = new THREE.MeshPhongMaterial({ color: 0xcfe8ee, transparent: true, opacity: 0.3, side: THREE.DoubleSide, shininess: 120, specular: 0xffffff, depthWrite: false });
    var wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.95, 72, 1, true), glass); wall.position.y = 0.475; wall.renderOrder = 4; scene.add(wall);
    var bot = new THREE.Mesh(new THREE.CircleGeometry(R, 72), new THREE.MeshPhongMaterial({ color: 0xe9f5f8, transparent: true, opacity: 0.55, shininess: 100 }));
    bot.rotation.x = -Math.PI / 2; bot.position.y = 0.02; scene.add(bot);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 8, 72), new THREE.MeshPhongMaterial({ color: 0xe8f6f9, transparent: true, opacity: 0.8, shininess: 130 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.95; rim.renderOrder = 4; scene.add(rim);
    // Lösung
    var lc = document.createElement('canvas'); lc.width = lc.height = 256; liqCtx = lc.getContext('2d'); liqTex = new THREE.CanvasTexture(lc);
    liqTop = new THREE.Mesh(new THREE.CircleGeometry(R - 0.07, 72), new THREE.MeshBasicMaterial({ map: liqTex, transparent: true, depthWrite: false }));
    liqTop.rotation.x = -Math.PI / 2; liqTop.position.y = HL; liqTop.renderOrder = 3; scene.add(liqTop);
    liqSide = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.07, R - 0.07, HL, 72, 1, true), new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.8, side: THREE.BackSide, depthWrite: false }));
    liqSide.position.y = HL / 2; liqSide.renderOrder = 1; scene.add(liqSide);
    var shine = new THREE.Mesh(new THREE.CircleGeometry(R - 0.07, 72), new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, shininess: 160, specular: 0xffffff, depthWrite: false }));
    shine.rotation.x = -Math.PI / 2; shine.position.y = HL + 0.004; shine.renderOrder = 5; scene.add(shine);
    // Gummibärchen
    bear = new THREE.Group();
    var bm = new THREE.MeshPhongMaterial({ color: 0xe0301e, transparent: true, opacity: 0.93, shininess: 35, specular: 0x663333 });
    function part(g, x, y, z, sx2, sy, sz, rz) { var m = new THREE.Mesh(g, bm); m.position.set(x, y, z); m.scale.set(sx2, sy, sz); if (rz) m.rotation.z = rz; m.renderOrder = 2; bear.add(m); return m; }
    var sph = new THREE.SphereGeometry(1, 24, 18);
    part(sph, 0, 0, 0, 0.62, 0.8, 0.46); part(sph, 0, 0.98, 0.04, 0.44, 0.42, 0.4);
    part(sph, -0.3, 1.34, 0, 0.16, 0.16, 0.12); part(sph, 0.3, 1.34, 0, 0.16, 0.16, 0.12);
    part(sph, 0, 0.92, 0.38, 0.18, 0.14, 0.14);
    part(sph, -0.7, 0.22, 0, 0.2, 0.44, 0.19, 0.55); part(sph, 0.7, 0.22, 0, 0.2, 0.44, 0.19, -0.55);
    part(sph, -0.32, -0.78, 0.04, 0.27, 0.34, 0.27); part(sph, 0.32, -0.78, 0.04, 0.27, 0.34, 0.27);
    var eye = new THREE.MeshBasicMaterial({ color: 0x4a0f08 });
    [-0.14, 0.14].forEach(function (x) { var m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eye); m.position.set(x, 1.08, 0.38); bear.add(m); });
    var bearWrap = new THREE.Group(); bearWrap.add(bear); bear.rotation.x = -Math.PI / 2; bear.rotation.z = 0.6; bearWrap.scale.setScalar(0.74); scene.add(bearWrap); GB.bear = bearWrap;
    bearWrap.position.set(0.1, 5, 0.1);
    // Pinzette
    var tw = new THREE.Group(), twm = new THREE.MeshPhongMaterial({ color: 0x94a3b8, shininess: 80 });
    [-0.09, 0.09].forEach(function (x) { var a = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.4, 0.12), twm); a.position.set(x * 1.6, 2.0, 0); a.rotation.z = x * 0.4; tw.add(a); });
    tw.position.set(0.1, 1.8, 0.1); tw.name = 'pinzette'; scene.add(tw); GB.tw = tw;
    // Braunstein-Flocken
    var N = 220, pos = new Float32Array(N * 3); for (var i = 0; i < N; i++) { var r0 = Math.sqrt(Math.random()) * (R - 0.3), a0 = Math.random() * 6.283; sk.push([r0, a0, 0.1 + Math.random() * (HL - 0.15), Math.random() * 6.283]); }
    var sg2 = new THREE.BufferGeometry(); sg2.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    specks = new THREE.Points(sg2, new THREE.PointsMaterial({ size: 0.075, color: 0x3a2412, transparent: true, opacity: 0, depthWrite: false })); specks.renderOrder = 2; scene.add(specks);
    // Bläschen
    var bg = new THREE.SphereGeometry(1, 10, 8), bmat = new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, shininess: 120 });
    for (i = 0; i < 46; i++) { var b = new THREE.Mesh(bg, bmat); b.visible = false; b.renderOrder = 6; scene.add(b); bubbles.push({ m: b, on: false, v: 0 }); }
    // Welle beim Eintauchen
    ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = HL + 0.01; ring.renderOrder = 7; scene.add(ring);
  } else {
    $('gbnogl').hidden = false; cv.style.display = 'none';
  }

  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function alphaOf(c) { var m = Math.min(c[0], c[1], c[2]); return clamp(0.28 + (1 - m / 255) * 0.95, 0.28, 0.94); }
  function paintLiquid() {
    var c0 = color(t), c1 = color(t + 0.012), c2 = color(t + 0.03), a = alphaOf(c0), g;
    g = liqCtx.createRadialGradient(128, 128, 6, 128, 128, 126);
    g.addColorStop(0, rgba(c2, alphaOf(c2))); g.addColorStop(0.38, rgba(c1, alphaOf(c1))); g.addColorStop(1, rgba(c0, a));
    liqCtx.clearRect(0, 0, 256, 256); liqCtx.fillStyle = g; liqCtx.beginPath(); liqCtx.arc(128, 128, 127, 0, 6.2832); liqCtx.fill();
    liqCtx.strokeStyle = 'rgba(0,0,0,.14)'; liqCtx.lineWidth = 5; liqCtx.beginPath(); liqCtx.arc(128, 128, 124, 0, 6.2832); liqCtx.stroke();
    liqTex.needsUpdate = true;
    liqSide.material.color.setRGB(c0[0] / 255, c0[1] / 255, c0[2] / 255); liqSide.material.opacity = Math.min(0.9, a + 0.05);
  }

  // ------------------------------------------------------------------ Kolbi färbt sich mit
  var kolbiInt = setInterval(function () {
    if (!window.Kolbi || !Kolbi.tint) return;
    var c = color(t); Kolbi.tint('rgb(' + c.join(',') + ')', clamp(0.25 + (1 - Math.min(c[0], c[1], c[2]) / 255) * 0.7, 0.25, 0.95));
  }, 150);

  // ------------------------------------------------------------------ Kamera
  function setCam() {
    var tx = 0, ty = 0.35, tz = 0;
    camera.position.set(tx + rad * Math.cos(el) * Math.sin(az), ty + rad * Math.sin(el), tz + rad * Math.cos(el) * Math.cos(az));
    camera.lookAt(tx, ty, tz);
  }
  var ptrs = {}, pinch0 = 0, rad0 = 0;
  cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = Object.keys(ptrs); if (k.length === 2) { var a = ptrs[k[0]], b = ptrs[k[1]]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); rad0 = rad; } });
  cv.addEventListener('pointermove', function (e) {
    var p = ptrs[e.pointerId]; if (!p) return; var k = Object.keys(ptrs);
    if (k.length === 1) { az -= (e.clientX - p.x) * 0.008; el = clamp(el + (e.clientY - p.y) * 0.006, 0.2, 1.54); }
    else if (k.length === 2) { ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var a = ptrs[k[0]], b = ptrs[k[1]]; var d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) rad = clamp(rad0 * pinch0 / d, 6.5, 17); return; }
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function (e) { delete ptrs[e.pointerId]; pinch0 = 0; }); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); rad = clamp(rad * Math.exp(e.deltaY * 0.001), 6.5, 17); }, { passive: false });
  document.querySelectorAll('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-view'); if (v === 'top') { el = 1.54; az = 0; rad = 10.5; } else if (v === 'side') { el = 0.3; az = 0.4; rad = 11.5; } else { el = 1.0; az = 0.55; rad = 11.5; }
    });
  });

  // ------------------------------------------------------------------ Bedienung
  var bPlay = $('gbplay'), bFast = $('gbfast'), bDrop = $('gbdrop'), bar = $('gbbar'), bPhoto = $('gbphoto'), tClock = $('gbclock'), bRestart = $('gbrestart');
  function sync() {
    bPlay.disabled = bFast.disabled = bar.disabled = bPhoto.disabled = bRestart.disabled = phase !== 'run';
    bPlay.textContent = userPaused ? '▶ Weiter' : '⏸ Pause';
    bFast.classList.toggle('on', fast); bFast.setAttribute('aria-pressed', fast); bFast.textContent = fast ? '⏩ Zeitraffer: an' : '⏩ Zeitraffer: aus';
    bar.value = Math.round(t * 1000); tClock.textContent = clock(t);
    bDrop.hidden = phase !== 'ready';
  }
  bDrop.addEventListener('click', function () { if (phase !== 'ready') return; phase = 'fall'; fall = 0; bDrop.hidden = true; say(''); });
  bPlay.addEventListener('click', function () { userPaused = !userPaused; if (!userPaused && t >= 1) t = 0; sync(); });
  bFast.addEventListener('click', function () { fast = !fast; sync(); });
  bRestart.addEventListener('click', function () { t = 0; userPaused = false; sync(); });
  var wasPaused = false;
  bar.addEventListener('pointerdown', function () { wasPaused = userPaused; userPaused = true; sync(); });
  bar.addEventListener('input', function () { t = +bar.value / 1000; tClock.textContent = clock(t); });
  ['pointerup', 'change'].forEach(function (ev) { bar.addEventListener(ev, function () { if (ev === 'change') { userPaused = wasPaused; sync(); } }); });

  // ------------------------------------------------------------------ Fotos
  function renderOnce() { if (hasGL) { setCam(); renderer.render(scene, camera); } }
  bPhoto.addEventListener('click', function () {
    if (phase !== 'run') return;
    var d = dominant(t);
    if (d.p < 0.72) { say('Die Lösung ist gerade ein Farbübergang. Warte, bis die Farbe deutlich ist, oder stelle die Zeit mit dem Balken ein.', 'bad'); return; }
    if (GB.photos[d.i]) { say('Diese Farbe hast du schon fotografiert. Suche eine andere.', 'bad'); return; }
    var url;
    if (hasGL) { renderOnce(); var tmp = document.createElement('canvas'); tmp.width = 240; tmp.height = 150; tmp.getContext('2d').drawImage(cv, 144, 90, 672, 420, 0, 0, 240, 150); url = tmp.toDataURL('image/jpeg', 0.85); }
    else { var tmp2 = document.createElement('canvas'); tmp2.width = 240; tmp2.height = 150; var x = tmp2.getContext('2d'), c = color(t); x.fillStyle = '#e6ecf3'; x.fillRect(0, 0, 240, 150); x.fillStyle = 'rgb(' + c.join(',') + ')'; x.beginPath(); x.arc(120, 75, 62, 0, 6.2832); x.fill(); x.fillStyle = '#e0301e'; x.beginPath(); x.ellipse(120, 75, 14, 22, 0.6, 0, 6.2832); x.fill(); url = tmp2.toDataURL('image/jpeg', 0.85); }
    GB.photos[d.i] = { url: url, t: t }; flashT = 1; say('📷 Foto gespeichert.', 'ok'); renderGallery();
  });
  function renderGallery() {
    var g = $('gbgal'), h = '', n = 0;
    GB.photos.forEach(function (p, i) { if (!p) return; n++; h += '<figure class="ph"><img alt="Foto" src="' + p.url + '"><figcaption>Foto ' + n + ' · nach ' + Math.round(p.t * TOTAL) + ' min <button class="del" data-i="' + i + '" title="Foto löschen" aria-label="Foto löschen">✕</button></figcaption></figure>'; });
    g.innerHTML = h || '<p class="small">Noch kein Foto aufgenommen.</p>';
    var all = GB.photos.every(function (p) { return !!p; });
    $('gbnext').hidden = !all;
    if (all) { say('✔ Du hast alle Farbstufen festgehalten. Weiter zur Auswertung.', 'ok'); window.KolbiNote = 'Du hast alle Farben der Reaktion fotografiert. Jetzt ordnest du die Teilchen zu.'; }
    document.dispatchEvent(new CustomEvent('gbphotos'));
  }
  $('gbgal').addEventListener('click', function (e) { var b = e.target.closest('.del'); if (!b) return; GB.photos[+b.getAttribute('data-i')] = null; renderGallery(); });
  $('gbnext').addEventListener('click', function () { showTab('m2'); });
  renderGallery();

  // ------------------------------------------------------------------ Schleife
  var bubT = 0, tAcc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var active = $('m1').classList.contains('on'); if (!active) return;
    if (phase === 'fall') {
      fall += dt / 0.95; var f = Math.min(1, fall), y = 5 - 4.62 * f * f; GB.bear.position.y = y; GB.tw.position.y = 1.8 + (f < 0.25 ? 0 : (f - 0.25) * 6);
      if (f >= 1) { phase = 'run'; userPaused = false; GB.inDish = true; ripple = 0; sync(); say('Das Gummibärchen liegt in der Lösung. Beobachte die Farbe der Lösung und fotografiere jede Farbe, die du siehst.', ''); }
    } else if (phase === 'run' && !userPaused) {
      t = Math.min(1, t + dt * (fast ? 1 / 22 : 1 / 130)); if (t >= 1) { userPaused = true; say('Das Ende der Reaktion ist erreicht. Spule mit dem Balken zurück, wenn du eine Farbe verpasst hast.', ''); } sync();
    }
    if (!hasGL) return;
    paintLiquid();
    // Gummibärchen: wird mit der Zeit etwas kleiner
    if (phase === 'run') { var sc2 = 0.84 * (1 - 0.14 * t); GB.bear.scale.setScalar(sc2); GB.bear.position.y = 0.4; GB.bear.rotation.y = Math.sin(t * 9) * 0.04; }
    GB.tw.visible = phase !== 'run' ? true : false; if (phase === 'run') GB.tw.position.y = 8;
    // Flocken
    var f4 = frac(t)[3], fa = frac(t), pos = specks.geometry.attributes.position.array, tm = now / 1000;
    for (var i = 0; i < sk.length; i++) { var s = sk[i], a = s[1] + Math.sin(tm * 0.15 + s[3]) * 0.08; pos[i * 3] = Math.cos(a) * s[0]; pos[i * 3 + 1] = s[2] + Math.sin(tm * 0.4 + s[3]) * 0.03; pos[i * 3 + 2] = Math.sin(a) * s[0]; }
    specks.geometry.attributes.position.needsUpdate = true; specks.material.opacity = clamp(f4 * 1.1 + fa[4] * 0.12, 0, 0.95) * (phase === 'run' ? 1 : 0);
    // Bläschen
    if (phase === 'run' && !userPaused) {
      var act = 0.25, b; for (b = 0; b < 5; b++) act += 1.4 * Math.exp(-Math.pow((t - BND[b]) / 0.05, 2)); act *= 1 - 0.8 * t * t;
      bubT += dt * act * (fast ? 4 : 1.6); while (bubT > 0.25) { bubT -= 0.25; var free = bubbles.filter(function (q) { return !q.on; })[0]; if (free) { free.on = true; free.m.visible = true; free.m.scale.setScalar(0.03 + Math.random() * 0.05); var aa = Math.random() * 6.283, rr = Math.random() * 0.9; free.m.position.set(0.1 + Math.cos(aa) * rr, 0.15, 0.1 + Math.sin(aa) * rr * 0.6); free.v = 0.5 + Math.random() * 0.7; } }
      bubbles.forEach(function (q) { if (!q.on) return; q.m.position.y += q.v * dt * (fast ? 2.5 : 1); if (q.m.position.y >= HL - 0.02) { q.on = false; q.m.visible = false; } });
    }
    // Welle
    if (ripple !== null) { ripple += dt * 1.1; var rs = 1 + ripple * 9; ring.scale.set(rs, rs, 1); ring.material.opacity = Math.max(0, 0.7 - ripple * 0.75); if (ripple > 1) { ripple = null; ring.material.opacity = 0; } }
    setCam(); renderer.render(scene, camera);
    if (flashT > 0) { flashT = Math.max(0, flashT - dt * 3); $('gbflash').style.opacity = flashT; }
  }
  sync(); if (hasGL) { setCam(); paintLiquid(); renderer.render(scene, camera); requestAnimationFrame(loop); }
  GB.state = function () { return { t: t, phase: phase }; };
  GB.set = function (x) { t = x; sync(); };
  document.addEventListener('tabchange', function (e) { if (e.detail !== 'm1' && !userPaused && phase === 'run') { userPaused = true; sync(); } });
})();
