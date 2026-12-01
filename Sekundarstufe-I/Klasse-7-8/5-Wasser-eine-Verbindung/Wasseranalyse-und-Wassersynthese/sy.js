/* Station 3: Analyse und Synthese, Teilchenbau von Wasser (ohne Elektronen) */
(function () {
  'use strict';
  if (!$('syq1')) return;
  Prog.add('m3', 4);
  Prog.onFinish('m3', function () { $('symerke').hidden = false; $('syext').hidden = false; });
  gap($('syq1'), { parts: ['<p>Bei der Zerlegung von Wasser mit Strom wird die Verbindung Wasser in ihre Elemente getrennt. Das nennt man ', { o: ['Analyse', 'Synthese', 'Verbrennung'], ok: 0 }, '. Dabei wird Energie ', { o: ['zugeführt', 'abgegeben', 'vernichtet'], ok: 0 }, '.</p><p>Wenn Wasserstoff und Sauerstoff zu Wasser reagieren, nennt man das ', { o: ['Synthese', 'Analyse', 'Zersetzung'], ok: 0 }, '. Dabei wird Energie ', { o: ['abgegeben', 'zugeführt', 'erzeugt'], ok: 0 }, '.</p><p>Wortgleichung der Synthese: Wasserstoff + ', { o: ['Sauerstoff', 'Stickstoff', 'Wasser'], ok: 0 }, ' → ', { o: ['Wasser', 'Luft', 'Wasserstoffperoxid'], ok: 0 }, '</p>'], mod: 'm3',
    why: 'Analyse = Zerlegen einer Verbindung, Synthese = Aufbau einer Verbindung aus den Elementen.' });

  var nH = 3, nO = 1, solved = false;
  var NSV = 'http://www.w3.org/2000/svg';
  function circ(x, y, r, fill, stroke) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + (stroke || '#475569') + '" stroke-width="1.5"/>'; }
  function h2(x, y) { return circ(x - 7, y, 7, '#e2e8f0') + circ(x + 7, y, 7, '#e2e8f0') + '<text x="' + (x - 7) + '" y="' + (y + 3.5) + '" font-size="9" font-weight="700" text-anchor="middle" fill="#334155">H</text><text x="' + (x + 7) + '" y="' + (y + 3.5) + '" font-size="9" font-weight="700" text-anchor="middle" fill="#334155">H</text>'; }
  function o2(x, y) { return circ(x - 10, y, 10, '#fca5a5', '#b91c1c') + circ(x + 10, y, 10, '#fca5a5', '#b91c1c') + '<text x="' + (x - 10) + '" y="' + (y + 4) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#7f1d1d">O</text><text x="' + (x + 10) + '" y="' + (y + 4) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#7f1d1d">O</text>'; }
  function wm(x, y) { return circ(x - 16, y + 15, 7, '#e2e8f0') + circ(x + 16, y + 15, 7, '#e2e8f0') + circ(x, y, 11, '#fca5a5', '#b91c1c') + '<text x="' + x + '" y="' + (y + 4) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#7f1d1d">O</text>'; }
  function draw(box, arrs) { var h = ''; arrs.forEach(function (a) { h += a; }); $(box).innerHTML = h; }
  function before() {
    var s = '<text x="6" y="14" font-size="11" fill="#64748b">Wasserstoff</text>', i;
    for (i = 0; i < nH; i++) s += h2(22 + (i % 4) * 40 + (Math.floor(i / 4) ? 0 : 0), 36 + Math.floor(i / 4) * 26);
    s += '<text x="6" y="100" font-size="11" fill="#64748b">Sauerstoff</text>';
    for (i = 0; i < nO; i++) s += o2(30 + i * 56, 126);
    $('sybefore').innerHTML = s; $('syhn').textContent = nH; $('syon').textContent = nO;
  }
  function react() {
    var pairs = Math.min(Math.floor(nH / 2), nO), w = 2 * pairs, lh = nH - 2 * pairs, lo = nO - pairs, s = '', i, k = 0;
    for (i = 0; i < w; i++) s += wm(32 + (i % 4) * 56, 24 + Math.floor(i / 4) * 46);
    for (i = 0; i < lh; i++) { s += h2(24 + (i % 4) * 36, 100 + Math.floor(i / 4) * 20); }
    for (i = 0; i < lo; i++) s += o2(190 + (i % 2) * 0, 100 + i * 24);
    $('syafter').innerHTML = s || '<text x="130" y="80" text-anchor="middle" fill="#64748b" font-size="14">Es entsteht kein Wasser.</text>';
    var t = w ? ('Es entstehen <b>' + w + '</b> Wasser-Moleküle. ') : 'Es entsteht kein Wasser. ';
    t += (lh || lo) ? 'Übrig bleiben: ' + [lh ? lh + ' H₂' : '', lo ? lo + ' O₂' : ''].filter(Boolean).join(' und ') + '.' : '<b>Es bleibt nichts übrig.</b>';
    $('sytxt').innerHTML = t;
    var fb = $('syfb'); fb.hidden = false;
    if (w && !lh && !lo) {
      fb.className = 'fb ok'; fb.innerHTML = '✔ Richtig. Alle Teilchen sind zu Wasser reagiert, nichts blieb übrig.'; note('Zwei Wasserstoff-Moleküle reagieren mit einem Sauerstoff-Molekül zu zwei Wasser-Molekülen.');
      if (!solved) {
        solved = true; Prog.done('m3'); $('syq2').hidden = false; $('syq3').hidden = false;
        mc($('syq2'), { q: 'In welchem Zahlenverhältnis reagieren Wasserstoff-Moleküle und Sauerstoff-Moleküle ohne Rest?', opts: ['2 : 1', '1 : 1', '1 : 2', '3 : 1'], ok: 0, fix: false, mod: 'm3', why: 'Auf zwei H₂-Moleküle kommt ein O₂-Molekül: 2 H₂ + O₂ → 2 H₂O.', hints: { 1: 'Probiere im Gemisch aus, ob bei gleich vielen Molekülen etwas übrig bleibt.' } });
        mc($('syq3'), { q: 'Gleiche Volumina verschiedener Gase enthalten bei gleichen Bedingungen gleich viele Teilchen. Was erklärt das für Station 1?', opts: ['Doppeltes Volumen heißt doppelt so viele H₂- wie O₂-Moleküle.', 'Gleiche Volumina erklären, dass die Moleküle gleich schwer sind.', 'H₂-Moleküle sind nur halb so groß wie die Moleküle von O₂.', 'Das Volumen eines Gases sagt nichts über seine Teilchenzahl aus.'], ok: 0, mod: 'm3', why: 'Doppeltes Volumen heißt doppelt so viele Teilchen. Das passt zum Verhältnis 2 : 1 aus der Reaktionsgleichung.', hints: { 1: 'Gleiche Volumina enthalten gleich viele Teilchen. Was bedeutet dann doppeltes Volumen?' } });
      }
    } else { fb.className = 'fb bad'; fb.innerHTML = '✗ Noch nicht. ' + (w ? 'Es bleiben Teilchen übrig. Ändere die Zahlen so, dass alle zu Wasser reagieren.' : 'Mit diesen Zahlen entsteht kein Wasser. Stelle ein Gemisch zusammen, in dem alle Teilchen reagieren.'); }
  }
  function upd() { before(); }
  $('syhm').addEventListener('click', function () { nH = Math.max(0, nH - 1); upd(); });
  $('syhp').addEventListener('click', function () { nH = Math.min(8, nH + 1); upd(); });
  $('syom').addEventListener('click', function () { nO = Math.max(0, nO - 1); upd(); });
  $('syop').addEventListener('click', function () { nO = Math.min(4, nO + 1); upd(); });
  $('sygo').addEventListener('click', react);
  upd(); $('syafter').innerHTML = '<text x="130" y="80" text-anchor="middle" fill="#94a3b8" font-size="14">Hier erscheint das Ergebnis.</text>';
})();
