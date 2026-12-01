/* Auswertung Station 1 und Station 2: Gase nachweisen (Proben aus dem Apparat, Glimmspan/Knallgasprobe, Wassernachweis) */
(function () {
  'use strict';
  if (!$('hfq')) return;
  // ------------------------------------------------------------ Station 1: Fragen nach den Messwerten
  Prog.add('m1', 3);
  Prog.onFinish('m1', function () { $('hfmerke').hidden = false; $('hfnext').hidden = false; });
  var qBuilt = false, rowsDone = false;
  document.addEventListener('hfrows', function () {
    if (HF.rows.length >= 3 && !rowsDone) { rowsDone = true; Prog.done('m1'); }
    if (HF.rows.length >= 3 && !qBuilt) {
      qBuilt = true; $('hfq').hidden = false;
      mc($('hfq1'), { q: 'Vergleiche die Gasvolumina in deiner Tabelle. Was stellst du fest?', opts: ['Rechts entsteht doppelt so viel Gas wie links.', 'Links und rechts entsteht gleich viel Gas.', 'Links entsteht doppelt so viel Gas wie rechts.', 'Rechts entsteht dreimal so viel Gas wie links.'], ok: 0, mod: 'm1',
        why: 'Die Spalte rechts ÷ links ist immer etwa 2. Die Gasvolumina verhalten sich wie 2 : 1.', hints: { 1: 'Schau in die letzte Spalte deiner Tabelle: Wie groß ist der Quotient?', 2: 'Vergleiche, welches Rohr den größeren Wert hat.', 3: 'Rechne nach: V rechts ÷ V links. Welche Zahl kommt heraus?' } });
      mc($('hfq1'), { q: 'Warum wird dem Wasser etwas Schwefelsäure zugesetzt?', opts: ['Reines Wasser leitet den Strom kaum.', 'Die Säure ist selbst ein Gas im Wasser.', 'Ohne Säure würde das Wasser kochen.', 'Die Säure löst die Elektroden auf.'], ok: 0, mod: 'm1',
        why: 'Erst durch gelöste Teilchen im Wasser fließt ein Strom, sonst bilden sich kaum Gasbläschen.', hints: { 1: 'Überlege, was das Wasser braucht, damit der Strom hindurchfließt.' } });
    }
  });

  // ------------------------------------------------------------ Station 2
  Prog.add('m2', 2);
  Prog.onFinish('m2', function () { $('gnmerke').hidden = false; $('gnnext').hidden = false; });
  var sample = null, tested = { l: false, r: false }, qA = false, qB = false;
  var svg = $('gnsvg');
  function f1(x) { return (Math.round(x * 2) / 2).toFixed(1).replace('.', ','); }
  function chips() { var s = HF.state(); $('gnvl').textContent = f1(s.vl) + ' mL'; $('gnvr').textContent = f1(s.vr) + ' mL'; }
  document.addEventListener('hfchange', chips); chips();
  function msg(t, bad) { var r = $('gnres'); r.hidden = !t; r.innerHTML = t || ''; r.style.borderLeftColor = bad ? '#dc2626' : ''; }
  function draw(kind, anim) {
    var h = '<rect x="40" y="250" width="240" height="8" rx="4" fill="#94a3b8"/>';
    var side = sample ? (sample.side === 'l' ? 'links (+)' : 'rechts (−)') : '';
    // Reagenzglas
    h += '<path d="M120 50 V205 a40 40 0 0 0 80 0 V50" fill="' + (sample ? 'rgba(186,230,253,.28)' : 'rgba(226,232,240,.35)') + '" stroke="#475569" stroke-width="3" stroke-linecap="round"/>';
    h += '<rect x="112" y="46" width="96" height="8" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>';
    if (sample && sample.beschlag) { for (var i = 0; i < 16; i++) { var a = (i * 53) % 100, y = 70 + ((i * 37) % 120); h += '<circle cx="' + (i % 2 ? 126 + (a % 8) : 194 - (a % 8)) + '" cy="' + y + '" r="2.4" fill="#7dd3fc" opacity=".85"/>'; } }
    if (sample && sample.water) h += '<ellipse cx="160" cy="231" rx="26" ry="10" fill="' + (sample.beschlag ? '#2563eb' : '#f8fafc') + '" stroke="#64748b" stroke-width="1.5"/>';
    // Holzspan
    if (kind === 'flame') {
      h += '<line x1="250" y1="12" x2="170" y2="44" stroke="#a16207" stroke-width="7" stroke-linecap="round"/><ellipse cx="164" cy="40" rx="11" ry="17" fill="#f97316" transform="rotate(-20 164 40)"/><ellipse cx="164" cy="43" rx="5.5" ry="10" fill="#fde047" transform="rotate(-20 164 43)"/>';
      if (anim === 'pop') h += '<polygon class="fx pop" points="160,8 168,34 194,26 176,44 200,60 170,56 160,84 150,56 120,60 144,44 126,26 152,34" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>';
    } else if (kind === 'glim') {
      h += '<line x1="262" y1="30" x2="160" y2="150" stroke="#a16207" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="150" r="6" fill="#ef4444"/><circle cx="160" cy="150" r="10" fill="rgba(251,146,60,.5)"/>';
      if (anim === 'flare') h += '<ellipse class="fx flare" cx="160" cy="132" rx="30" ry="46" fill="#fb923c"/><ellipse class="fx flare" cx="160" cy="140" rx="15" ry="30" fill="#fef08a"/>';
      if (anim === 'pop') h += '<polygon class="fx pop" points="160,90 166,120 190,112 174,130 196,146 168,144 160,174 152,144 124,146 146,130 130,112 154,120" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>';
    } else if (kind === 'out') {
      h += '<line x1="262" y1="30" x2="160" y2="150" stroke="#78350f" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="150" r="5" fill="#292524"/>';
    }
    h += '<text x="160" y="284" text-anchor="middle" font-size="15" font-weight="700" fill="#334155">' + (sample ? 'Probe aus dem Rohr ' + side + (sample.used ? ' (benutzt)' : '') : 'Noch keine Probe aufgefangen') + '</text>';
    svg.innerHTML = h;
  }
  function buttons() {
    var can = !!sample && !sample.used;
    $('gnflame').disabled = !can; $('gnglim').disabled = !can; $('gnwater').disabled = !(sample && sample.used && !sample.water);
  }
  function logRow(probe, test, obs) {
    var b = $('gnlog'); if (b.querySelector('td[colspan]')) b.innerHTML = '';
    var tr = document.createElement('tr'); tr.innerHTML = '<td>' + probe + '</td><td>' + test + '</td><td style="text-align:left">' + obs + '</td>'; b.appendChild(tr);
  }
  function take(side) {
    if (!HF.take(side, 10)) { msg('Im ' + (side === 'l' ? 'linken' : 'rechten') + ' Rohr ist zu wenig Gas (unter 10 mL). Lass in Station 1 den Strom laufen oder hole mit dem Knopf links unten 10 Minuten Strom nach.', true); return; }
    sample = { side: side, used: false, beschlag: false, water: false }; msg(''); draw(null); buttons(); chips();
  }
  $('gnl').addEventListener('click', function () { take('l'); });
  $('gnr').addEventListener('click', function () { take('r'); });
  $('gnmore').addEventListener('click', function () { if (HF.state().vr >= 50) { msg('Das rechte Rohr ist schon voll. Fülle das Wasser in Station 1 neu ein, wenn du mehr Proben brauchst.', true); return; } HF.fast(10); chips(); msg('Es sind 10 Minuten Elektrolyse vergangen.'); });
  var busy = false;
  function test(kind) {
    if (!sample || sample.used || busy) return; busy = true; var h2 = sample.side === 'r', who = sample.side === 'l' ? 'links (+)' : 'rechts (−)', text, obs, anim, end;
    if (kind === 'flame') {
      if (h2) { anim = 'pop'; text = 'Es knallt laut (Plopp!). Die Flamme erlischt. Innen an der Glaswand bildet sich ein feiner Beschlag.'; obs = 'Knall (Plopp), Flamme erlischt, Beschlag'; end = 'out'; sample.beschlag = true; }
      else { anim = null; text = 'Der brennende Span brennt im Reagenzglas mit hellerer, größerer Flamme weiter.'; obs = 'Span brennt heller'; end = 'flame'; }
    } else {
      if (h2) { anim = 'pop'; text = 'Es knallt leise (Plopp!). Der Glimmspan erlischt. Innen an der Glaswand bildet sich ein feiner Beschlag.'; obs = 'leiser Knall, Glimmspan erlischt, Beschlag'; end = 'out'; sample.beschlag = true; }
      else { anim = 'flare'; text = 'Der Glimmspan flammt hell auf.'; obs = 'Glimmspan flammt hell auf'; end = 'glim'; }
    }
    sample.used = true; tested[sample.side] = true;
    draw(kind, anim); buttons();
    setTimeout(function () { busy = false; draw(end, null); msg('<b>Beobachtung:</b> ' + text); logRow(who, kind === 'flame' ? 'Brennender Span' : 'Glimmspan', obs); buttons(); gate(); }, 1400);
  }
  $('gnflame').addEventListener('click', function () { test('flame'); });
  $('gnglim').addEventListener('click', function () { test('glim'); });
  $('gnwater').addEventListener('click', function () {
    if (!sample || !sample.used || sample.water) return; sample.water = true; draw('none', null); var yes = sample.beschlag;
    msg('<b>Beobachtung:</b> ' + (yes ? 'Das weiße Pulver wird blau.' : 'Das weiße Pulver bleibt weiß.'));
    logRow(sample.side === 'l' ? 'links (+)' : 'rechts (−)', 'Kupfersulfat', yes ? 'Pulver wird blau' : 'Pulver bleibt weiß'); buttons();
    if (yes) { qB = qB || 'ready'; gate(); }
  });
  function gate() {
    if (tested.l && tested.r && !qA) {
      qA = true; $('gnq').hidden = false;
      gap($('gnq1'), { parts: ['<p>Bestimme die Gase mit Hilfe der Nachweise in der Info. Im Rohr am Pluspol (links) entsteht ', { o: ['Wasserstoff', 'Sauerstoff', 'Stickstoff'], ok: 1 }, ', im Rohr am Minuspol (rechts) entsteht ', { o: ['Sauerstoff', 'Wasserstoff', 'Kohlenstoffdioxid'], ok: 1 }, '.</p>'], mod: 'm2',
        why: 'Der Glimmspan flammt im linken Rohr auf (Sauerstoff). Im rechten Rohr knallt es bei der Knallgasprobe (Wasserstoff).' });
    }
    if (qB === 'ready') {
      qB = true; $('gnq').hidden = false;
      mc($('gnq2'), { q: 'Nach der Knallgasprobe beschlägt das Reagenzglas, und das weiße Kupfersulfat wird blau. Was folgt daraus?', opts: ['Wasserstoff reagiert mit Sauerstoff zu Wasser.', 'Der Wasserstoff war schon vorher feucht gewesen.', 'Das Kupfersulfat hat mit dem Span reagiert.', 'Sauerstoff aus der Luft wurde zu Wasser.'], ok: 0, mod: 'm2',
        why: 'Der Beschlag besteht aus Wasser. Wasserstoff und Sauerstoff reagieren zu Wasser: Das ist die Synthese von Wasser.', hints: { 1: 'Die Gasprobe stammt aus dem Messrohr und wurde dort durch Zerlegung von Wasser gewonnen. Würde das Wasser den Beschlag erklären?', 2: 'Ohne die Knallgasprobe bleibt Kupfersulfat weiß. Es fehlt nur das Wasser aus der Reaktion.', 3: 'Ein Gas wandelt sich nicht einfach in einen anderen Stoff um. Es reagiert mit einem Reaktionspartner.' } });
    }
  }
  draw(null); buttons();
  document.addEventListener('hfchange', chips);
})();
