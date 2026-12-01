/* Station 2: Auswertung – Fotos in eine Tabelle einordnen. Je Zeile ist entweder die Formel oder die Oxidationszahl vorgegeben. */
(function () {
  'use strict';
  var box = $('awbox'); if (!box) return;
  var built = false, sel = null, rows = [], pool = [], locked = 0;
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sup(s) { return s.replace(/([₀-₉⁺⁻²³]+)/g, function (m) { return m; }); }
  function build() {
    if (built) return; built = true;
    var modes = shuf(['f', 'f', 'f', 'oz', 'oz', 'oz']);
    rows = GB.SP.map(function (s, i) { return { i: i, given: modes[i], sp: s, photo: GB.photos[i], placed: null, ok: false }; });
    pool = shuf(rows.map(function (r) { return { id: 'c' + r.i, row: r.i, kind: r.given === 'f' ? 'oz' : 'f', text: r.given === 'f' ? r.sp.oz : r.sp.s, used: false }; }));
    var h = '<p class="small" id="awhint">Tippe zuerst eine Strukturformel oder eine Oxidationszahl unten an und danach das freie Feld in der Tabelle. Ein Tipp auf ein ausgefülltes Feld nimmt die Karte zurück.</p>' +
      '<table class="awt"><thead><tr><th>Foto</th><th>Teilchen (Struktur&shy;formel)</th><th>Oxidationszahl von Mangan</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr data-r="' + r.i + '"><td><img class="awimg" alt="Foto ' + (r.i + 1) + '" src="' + r.photo.url + '"></td>' +
        '<td>' + (r.given === 'f' ? '<span class="giv">' + r.sp.s + '</span>' : '<button class="slot" data-r="' + r.i + '" data-k="f" aria-label="freies Feld Formel">?</button>') + '</td>' +
        '<td>' + (r.given === 'oz' ? '<span class="giv">' + r.sp.oz + '</span>' : '<button class="slot" data-r="' + r.i + '" data-k="oz" aria-label="freies Feld Oxidationszahl">?</button>') + '</td></tr>';
    });
    h += '</tbody></table><h4 class="awh">Zuordnen: Wähle eine Karte</h4><div class="pool" id="awpool"></div>' +
      '<div class="ctrl"><button class="btn" id="awchk">Prüfen</button></div><div class="fb" id="awfb" hidden></div>';
    box.innerHTML = h; paintPool();
    box.addEventListener('click', onClick);
    $('awchk').addEventListener('click', check);
  }
  function paintPool() {
    var p = $('awpool'); p.innerHTML = '';
    pool.forEach(function (c) { if (c.used) return; var b = document.createElement('button'); b.className = 'card2' + (sel === c ? ' on' : ''); b.setAttribute('data-c', c.id); b.innerHTML = c.text; p.appendChild(b); });
    if (!p.children.length) p.innerHTML = '<span class="small">Alle Karten sind eingeordnet. Prüfe jetzt deine Tabelle.</span>';
  }
  function slotOf(r, k) { return box.querySelector('.slot[data-r="' + r + '"][data-k="' + k + '"]'); }
  function onClick(e) {
    var c = e.target.closest('.card2');
    if (c) { sel = pool.filter(function (x) { return x.id === c.getAttribute('data-c'); })[0]; paintPool(); return; }
    var s = e.target.closest('.slot'); if (!s || s.disabled) return;
    var r = +s.getAttribute('data-r'), k = s.getAttribute('data-k'), row = rows[r];
    if (row.placed) { row.placed.used = false; row.placed = null; s.innerHTML = '?'; s.className = 'slot'; paintPool(); return; }
    if (!sel) { say('Wähle zuerst unten eine Karte aus.'); return; }
    row.placed = sel; sel.used = true; s.innerHTML = sel.text; s.className = 'slot full'; sel = null; paintPool(); say('');
  }
  function say(m, cls) { var f = $('awfb'); f.hidden = !m; f.className = 'fb ' + (cls || ''); f.innerHTML = m || ''; }
  function check() {
    var empty = 0, bad = 0, good = 0;
    rows.forEach(function (r) {
      var k = r.given === 'f' ? 'oz' : 'f', s = slotOf(r.i, k);
      if (r.ok) { good++; return; }
      if (!r.placed) { empty++; return; }
      if (r.placed.row === r.i && r.placed.kind === k) { r.ok = true; s.className = 'slot full ok'; s.disabled = true; good++; }
      else { bad++; s.className = 'slot full no'; var c = r.placed; setTimeout(function () { c.used = false; r.placed = null; s.innerHTML = '?'; s.className = 'slot'; paintPool(); }, 1100); }
    });
    if (empty) { say('✗ Es sind noch Felder frei. Ordne alle Karten ein und prüfe dann erneut.', 'bad'); return; }
    if (bad) { say('✗ ' + (bad === 1 ? 'Eine Zuordnung stimmt' : bad + ' Zuordnungen stimmen') + ' noch nicht (rot). Die Karten kommen gleich zurück. Vergleiche die Farben und überlege, was bei einer Reduktion mit der Oxidationszahl geschieht.', 'bad'); return; }
    say('✔ Alles richtig! Mangan wird Schritt für Schritt reduziert: Die Oxidationszahl sinkt von +7 auf +2, bei jedem Schritt nimmt ein Mn-Teilchen ein Elektron auf.', 'ok');
    window.KolbiNote = 'Von +7 bis +2 nimmt Mangan insgesamt fünf Elektronen auf. Mit jeder Stufe ändert sich die Farbe.';
    $('awmerke').hidden = false; Prog.done('m2');
  }
  function refresh() {
    var all = GB.photos.every(function (p) { return !!p; });
    $('awlock').hidden = all; box.hidden = !all;
    if (all && !built) build();
  }
  document.addEventListener('tabchange', function (e) { if (e.detail === 'm2') refresh(); });
  document.addEventListener('gbphotos', function () { if (built) { /* Fotos geändert: nur vor dem ersten Aufbau relevant */ } });
  Prog.add('m2', 1);
})();
