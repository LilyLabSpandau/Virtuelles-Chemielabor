/* Wasserstoff: Energieträger der Zukunft? Vier Stationen mit Infos, Zuordnungen, Rechnung zur Energiekette und Meinungsbildung. Es wird nichts gespeichert. */
(function () {
  'use strict';
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // Zuordnung: jede Zeile hat ein Auswahlfeld. o = { items:[[Text, Index der richtigen Option]], opts:[…], mod, why, wrongHint }
  function classify(box, o) {
    var d = document.createElement('div'), h = '<div class="list3">';
    shuf(o.items.map(function (it, i) { return i; })).forEach(function (i) {
      h += '<div class="li"><span class="tx">' + o.items[i][0] + '</span><select data-i="' + i + '"><option value="-1">… wähle …</option>';
      shuf(o.opts.map(function (x, k) { return k; })).forEach(function (k) { h += '<option value="' + k + '">' + o.opts[k] + '</option>'; });
      h += '</select></div>';
    });
    h += '</div><div class="row"><button class="btn">Prüfen</button></div><div class="fb" hidden></div>';
    d.innerHTML = h; box.appendChild(d);
    var fb = d.querySelector('.fb'), done = false;
    d.querySelector('.btn').addEventListener('click', function () {
      if (done) return; var bad = 0, empty = 0;
      Array.prototype.forEach.call(d.querySelectorAll('select'), function (s) {
        var v = +s.value, ok = o.items[+s.getAttribute('data-i')][1]; s.classList.remove('ok', 'no');
        if (v < 0) { empty++; return; } if (v === ok) s.classList.add('ok'); else { s.classList.add('no'); bad++; }
      });
      fb.hidden = false;
      if (empty) { fb.className = 'fb bad'; fb.innerHTML = '✗ Es fehlen noch Auswahlfelder.'; return; }
      if (bad) { fb.className = 'fb bad'; fb.innerHTML = '✗ ' + (bad === 1 ? 'Eine Zuordnung stimmt' : bad + ' Zuordnungen stimmen') + ' noch nicht (rot markiert). ' + (o.wrongHint || 'Lies noch einmal die Infos oben.'); return; }
      done = true; note(o.why); fb.className = 'fb ok'; fb.innerHTML = '✔ Alles richtig! ' + (o.why || '');
      Array.prototype.forEach.call(d.querySelectorAll('select'), function (s) { s.disabled = true; });
      if (o.mod) Prog.done(o.mod);
    });
  }
  function fin(mod, mer, nxt) { Prog.onFinish(mod, function () { $(mer).hidden = false; if (nxt) $(nxt).hidden = false; }); }

  // ------------------------------------------------------------ Station 1
  Prog.add('m1', 2); fin('m1', 'm1merke', 'n1');
  var STEPS = [
    ['☀️', 'Ökostrom', 'Sonne, Wind und Wasserkraft liefern elektrischen Strom. Sie sind <b>Energiequellen</b>: Sie stehen zur Verfügung, ohne dass man sie erst herstellen muss.'],
    ['⚡', 'Elektrolyse', 'Mit dem Strom wird Wasser in Wasserstoff und Sauerstoff zerlegt, genau wie im Hofmannschen Zersetzungsapparat. Die zugeführte Energie steckt danach im Wasserstoff.'],
    ['🛢️', 'Speichern', 'Wasserstoff ist ein Gas. Man kann ihn unter hohem Druck in Tanks speichern oder in Leitungen transportieren. So lässt sich Energie über Tage und Wochen aufbewahren.'],
    ['🔋', 'Nutzen', 'In einer Brennstoffzelle oder bei der Verbrennung reagiert Wasserstoff mit Sauerstoff. Dabei wird die gespeicherte Energie als Strom und Wärme frei. Das ist die Synthese von Wasser.'],
    ['💧', 'Wasser', 'Als Reaktionsprodukt entsteht nur Wasser, bei der Nutzung also kein Kohlenstoffdioxid. Das Wasser kann wieder zerlegt werden, und der Kreislauf beginnt von vorn.']
  ];
  var seen = {}, built1 = false;
  STEPS.forEach(function (s, i) {
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span class="ic">' + s[0] + '</span>' + (i + 1) + ' · ' + s[1]; $('flow').appendChild(b);
    b.addEventListener('click', function () {
      Array.prototype.forEach.call($('flow').children, function (x) { x.classList.remove('on'); }); b.classList.add('on', 'seen'); seen[i] = 1;
      $('flowinfo').innerHTML = '<b>' + s[1] + '</b><br>' + s[2];
      if (Object.keys(seen).length === STEPS.length && !built1) { built1 = true; build1(); }
    });
  });
  function build1() {
    classify($('q1'), { items: [['Wind', 0], ['Wasserstoff', 1], ['Benzin', 1], ['Sonne', 0], ['Akku', 1], ['Wasserkraft', 0]], opts: ['Energiequelle', 'Energieträger / Speicher'], mod: 'm1',
      why: 'Wind, Sonne und Wasserkraft sind Quellen. Wasserstoff, Benzin und ein Akku speichern Energie, die vorher hineingesteckt wurde.', wrongHint: 'Frage dich: Muss man den Stoff erst mit Energie herstellen und kann ihn dann speichern?' });
    gap($('q1'), { parts: ['<p>Zuerst liefern ', { o: ['Wind und Sonne', 'Kohle und Öl', 'Kühlschrank und Herd'], ok: 0 }, ' Strom. Mit dem Strom wird Wasser in ', { o: ['Wasserstoff und Sauerstoff', 'Kohlenstoff und Wasserstoff', 'Stickstoff und Sauerstoff'], ok: 0 }, ' zerlegt. Der Wasserstoff wird gespeichert. Bei der Nutzung reagiert er mit ', { o: ['Sauerstoff', 'Stickstoff', 'Kohlenstoffdioxid'], ok: 0 }, ', und es entsteht ', { o: ['Wasser', 'Kohlenstoffdioxid', 'Benzin'], ok: 0 }, '.</p>'], mod: 'm1', why: 'Der Kreislauf: Ökostrom, Elektrolyse, Speicherung, Reaktion mit Sauerstoff, Wasser.' });
  }

  // ------------------------------------------------------------ Station 2
  Prog.add('m2', 3); fin('m2', 'm2merke', 'n2');
  classify($('q2a'), { items: [['Elektrolyse von Wasser mit Strom aus Windrädern', 0], ['Herstellung aus Erdgas, das CO₂ entweicht in die Luft', 1], ['Herstellung aus Erdgas, das CO₂ wird abgetrennt und gespeichert', 2], ['Herstellung aus Methan, es entsteht fester Kohlenstoff', 3]], opts: ['grün', 'grau', 'blau', 'türkis'], mod: 'm2',
    why: 'Grün: Elektrolyse mit Ökostrom. Grau: aus Erdgas, CO₂ entweicht. Blau: wie grau, aber CO₂ wird gespeichert. Türkis: fester Kohlenstoff statt CO₂.', wrongHint: 'Achte auf Rohstoff (Wasser oder Erdgas) und darauf, was mit dem CO₂ passiert.' });
  var bars = [['Grüner Wasserstoff', 21, '#16a34a'], ['Grauer Wasserstoff', 297, '#6b7280']];
  bars.forEach(function (b) { var r = document.createElement('div'); r.className = 'bar'; r.innerHTML = '<span>' + b[0] + '</span><div class="tr"><div class="fl" style="background:' + b[2] + '"></div></div><b>' + b[1] + ' g</b>'; $('bars2').appendChild(r); setTimeout(function () { r.querySelector('.fl').style.width = (b[1] / 297 * 100) + '%'; }, 80); });
  var cap = document.createElement('p'); cap.className = 'small'; cap.textContent = 'Gramm CO₂ je Kilowattstunde Wasserstoff, gerundete Richtwerte.'; $('bars2').appendChild(cap);
  mc($('q2b'), { q: 'Welche Aussage über Wasserstoff stimmt?', opts: ['Nur grüner Wasserstoff kommt ohne fossile Rohstoffe aus.', 'Grauer Wasserstoff ist klimafreundlicher als grüner Wasserstoff.', 'Man erkennt die Farbe des Wasserstoffs mit bloßem Auge.', 'Blauer Wasserstoff entsteht ganz ohne Erdgas und Kohlendioxid.'], ok: 0, mod: 'm2', why: 'Grüner Wasserstoff entsteht aus Wasser und Ökostrom. Die „Farbe“ ist nur ein Name für den Herstellungsweg, das Gas selbst ist immer farblos.', hints: { 1: 'Schau dir die Balken an: Welcher Wasserstoff verursacht viel weniger CO₂?', 2: 'Wasserstoff ist ein farbloses Gas. Wofür steht dann die Farbe?', 3: 'Wie wird blauer Wasserstoff hergestellt? Lies noch einmal den Steckbrief.' } });
  mc($('q2b'), { q: 'Welcher Wasserstoff wird heute noch am häufigsten eingesetzt?', opts: ['Grauer Wasserstoff aus Erdgas.', 'Grüner Wasserstoff mit Ökostrom.', 'Türkiser Wasserstoff aus Methan.', 'Wasserstoff aus Windrädern direkt.'], ok: 0, mod: 'm2', why: 'Heute stammt Wasserstoff überwiegend aus fossilen Quellen. Grüner Wasserstoff muss erst in großen Mengen aufgebaut werden.', hints: { 1: 'Grüner Wasserstoff ist das Ziel. Gibt es ihn heute schon in großen Mengen?', 2: 'Dieses Verfahren ist noch selten.', 3: 'Windräder liefern Strom, keinen Wasserstoff.' } });

  // ------------------------------------------------------------ Station 3
  Prog.add('m3', 3); fin('m3', 'm3merke', 'n3');
  var CH = [['Ökostrom', 100, 'Du startest mit 100 kWh Strom aus Wind oder Sonne.'], ['Elektrolyse', 65, 'Bei der Elektrolyse geht ein Teil als Wärme verloren: Für 33 kWh Wasserstoff braucht man etwa 53 kWh Strom. Gerundet bleiben etwa 65 kWh im Wasserstoff.'], ['Verdichten und Transport', 57, 'Der Wasserstoff muss stark zusammengepresst werden. Das kostet selbst wieder Energie.'], ['Brennstoffzelle', 28, 'In der Brennstoffzelle wird nur etwa die Hälfte als Strom nutzbar, der Rest ist Wärme.']];
  var ci = 0, chart3 = false;
  function drawChain() {
    var h = ''; CH.forEach(function (c, i) { h += '<div class="step' + (i < ci ? ' on' : '') + '"><span class="n">' + (i + 1) + '</span><span><b>' + c[0] + '</b><br><span class="small">' + (i < ci ? c[2] : '') + '</span></span><span class="v">' + (i < ci ? 'ca. ' + c[1] + ' kWh' : '?') + '</span></div>'; });
    $('chain').innerHTML = h; $('chainbtn').disabled = ci >= CH.length;
    if (ci >= CH.length && !chart3) { chart3 = true; showBars3(); }
  }
  function showBars3() {
    var b = $('bars3'); b.innerHTML = '';
    [['Weg über Wasserstoff', 28, '#d97706'], ['Strom direkt in einen Akku', 75, '#2563eb']].forEach(function (r) {
      var e = document.createElement('div'); e.className = 'bar'; e.innerHTML = '<span>' + r[0] + '</span><div class="tr"><div class="fl" style="background:' + r[2] + '"></div></div><b>ca. ' + r[1] + '</b>'; b.appendChild(e); setTimeout(function () { e.querySelector('.fl').style.width = r[1] + '%'; }, 80);
    });
    var p = document.createElement('p'); p.className = 'small'; p.textContent = 'Von 100 kWh Ökostrom kommen am Ende ungefähr so viele kWh an (gerundete Richtwerte).'; b.appendChild(p);
    mc($('q3a'), { q: 'Was zeigt die Energiekette?', opts: ['Weniger als die Hälfte des Stroms steht am Ende noch zur Verfügung.', 'Am Ende kommt etwa so viel an, wie am Anfang hineingesteckt wurde.', 'Es kommt mehr Energie an, weil Wasserstoff so viel Energie enthält.', 'Nur beim Transport geht überhaupt Energie als Wärme verloren.'], ok: 0, mod: 'm3', why: 'Bei jedem Schritt geht ein Teil als Wärme verloren. Deshalb nutzt man Wasserstoff nur dort, wo es keine direktere Lösung gibt.', hints: { 1: 'Schau auf die Zahl hinter dem letzten Schritt.', 2: 'Energie kann bei der Umwandlung nutzbar verloren gehen, aber nicht mehr werden.', 3: 'Schau dir an, in welchen Schritten die Zahlen kleiner werden.' } });
  }
  $('chainbtn').addEventListener('click', function () { if (ci < CH.length) { ci++; drawChain(); } });
  $('chainrst').addEventListener('click', function () { ci = 0; drawChain(); });
  drawChain();
  mc($('q3b'), { q: 'Warum ist die Speicherung von Wasserstoff aufwendig?', opts: ['Pro Liter steckt wenig Energie drin, er wird stark verdichtet.', 'Er ist schwerer als Benzin und braucht deshalb sehr stabile Tanks.', 'Er verliert in jedem Tank seine Energie nach wenigen Minuten.', 'Er ist giftig und darf deshalb nur in kleinen Mengen lagern.'], ok: 0, mod: 'm3', why: 'Wasserstoff ist das leichteste Gas. Ein Liter enthält wenig Energie, darum presst man ihn in Tanks mit hohem Druck.', hints: { 1: 'Wasserstoff ist das leichteste Gas. Kann er schwerer als Benzin sein?', 2: 'Wasserstoff kann man über lange Zeit speichern.', 3: 'Wasserstoff ist nicht giftig, aber leicht entzündlich.' } });
  classify($('q3c'), { items: [['Herstellung von Stahl ohne Kohle', 0], ['Pkw für den täglichen Weg zur Arbeit', 1], ['Herstellung von Chemikalien wie Ammoniak', 0], ['Heizen eines Wohnhauses', 1], ['Langstreckenflüge und Seeschiffe (Wasserstoff oder daraus hergestellte Kraftstoffe)', 0]], opts: ['Wasserstoff sinnvoll', 'Strom direkt effizienter'], mod: 'm3',
    why: 'Wo hohe Temperaturen, Rohstoffe oder große Reichweiten nötig sind, hilft Wasserstoff. Bei Pkw und Heizungen ist die direkte Nutzung von Strom (Akku, Wärmepumpe) effizienter.', wrongHint: 'Frage dich: Gibt es hier eine einfachere Lösung mit Strom, bei der weniger Energie verloren geht?' });

  // ------------------------------------------------------------ Station 4
  Prog.add('m4', 2); Prog.onFinish('m4', function () { $('m4merke').hidden = false; });
  var C = [['Der Strom für die Elektrolyse stammt aus Sonne, Wind oder Wasserkraft.', 1], ['Es ist egal, woher der Strom kommt, Hauptsache es entsteht Wasserstoff.', 0], ['Wasserstoff wird vor allem dort eingesetzt, wo es keine effizientere Lösung gibt.', 1], ['Jedes Auto und jede Heizung wird auf Wasserstoff umgestellt.', 0], ['Elektrolyseure, Speicher, Leitungen und Tankstellen werden ausgebaut.', 1], ['Das bei der Herstellung entstehende CO₂ darf einfach in die Luft entweichen.', 0], ['Energie wird weiter sparsam genutzt, weil bei der Umwandlung viel verloren geht.', 1], ['Man braucht für Wasserstoff kein Wasser, er entsteht aus der Luft.', 0]];
  shuf(C.map(function (c, i) { return i; })).forEach(function (i) { var l = document.createElement('label'); l.innerHTML = '<input type="checkbox" data-i="' + i + '"><span>' + C[i][0] + '</span>'; $('chk').appendChild(l); });
  var chkDone = false;
  $('chkbtn').addEventListener('click', function () {
    if (chkDone) return; var bad = 0; var fb = $('chkfb'); fb.hidden = false;
    Array.prototype.forEach.call($('chk').querySelectorAll('label'), function (l) {
      var c = l.querySelector('input'), ok = C[+c.getAttribute('data-i')][1] === 1, on = c.checked; l.classList.remove('ok', 'no');
      if (on && ok) l.classList.add('ok'); else if (on && !ok) { l.classList.add('no'); bad++; } else if (!on && ok) { bad++; }
    });
    if (bad) { fb.className = 'fb bad'; fb.innerHTML = '✗ Noch nicht ganz. Rot markierte Aussagen gehören nicht dazu. Es fehlen eventuell noch Bedingungen, die erfüllt sein müssen. Denke an Herkunft des Stroms, sinnvollen Einsatz, Ausbau der Technik und Energiesparen.'; return; }
    chkDone = true; note('Nachhaltig wird Wasserstoff nur mit Ökostrom, gezieltem Einsatz, ausgebauter Technik und sparsamem Umgang mit Energie.'); fb.className = 'fb ok'; fb.innerHTML = '✔ Richtig. Nachhaltig ist Wasserstoff nur mit Ökostrom, gezieltem Einsatz, ausgebauter Technik und sparsamem Umgang mit Energie.';
    Array.prototype.forEach.call($('chk').querySelectorAll('input'), function (c) { c.disabled = true; }); Prog.done('m4');
  });
  var opDone = false;
  $('opinbtn').addEventListener('click', function () {
    var t = $('opin').value.trim(), fb = $('opinfb'); fb.hidden = false;
    if (t.length < 80) { fb.className = 'fb bad'; fb.innerHTML = '✗ Schreibe etwas mehr: drei bis vier Sätze mit mindestens einem Argument.'; return; }
    fb.className = 'fb ok'; fb.innerHTML = '✔ Danke für deine Meinung. Ihr könnt sie im Unterricht vergleichen und diskutieren.';
    if (!opDone) { opDone = true; Prog.done('m4'); }
  });
})();
