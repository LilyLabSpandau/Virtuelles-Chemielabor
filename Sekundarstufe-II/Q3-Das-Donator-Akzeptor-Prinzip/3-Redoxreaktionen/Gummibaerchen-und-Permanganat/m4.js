/* Station 4: Gesamtgleichung aus den Teilgleichungen (Glucose → Gluconsäure, Permanganat → Mangan(II)) */
(function () {
  'use strict';
  var box = $('m4g'); if (!box) return;
  Prog.add('m4', 4);
  Prog.onFinish('m4', function () { $('m4merke').hidden = false; window.KolbiNote = 'Aus zwei Teilgleichungen wird eine Gesamtgleichung: Elektronen angleichen, addieren, Elektronen und gleiche Teilchen kürzen.'; });
  function sec(t) { var h = document.createElement('h3'); h.innerHTML = t; box.appendChild(h); var d = document.createElement('div'); box.appendChild(d); return d; }
  var OX = 'C6H12O6 + 3 H2O → C6H12O7 + 2 H3O^+ + 2 e^-', RED = 'MnO4^- + 8 H3O^+ + 5 e^- → Mn^2+ + 12 H2O';
  build(sec('Oxidation: Glucose'), {
    lead: '<b>Aufgabe 1.</b> Glucose C₆H₁₂O₆ wird zu Gluconsäure C₆H₁₂O₇ oxidiert (die Aldehydgruppe wird zur Carboxygruppe). Stelle die Teilgleichung für saure Lösung auf: Elektronen rechts ergänzen, die Ladung mit H₃O⁺ ausgleichen, die Atome mit H₂O.',
    sp: [{ f: 'C6H12O6', side: 0, fix: 1 }, { f: 'H2O', side: 0 }, { f: 'C6H12O7', side: 1, fix: 1 }, { f: 'H3O^+', side: 1 }, { f: 'e^-', side: 1 }],
    sol: [1, 3, 1, 2, 2], mod: 'm4', why: 'C₆H₁₂O₆ + 3 H₂O → C₆H₁₂O₇ + 2 H₃O⁺ + 2 e⁻. Die Ladung rechts: +2 −2 = 0, passend zur ungeladenen Glucose.'
  });
  build(sec('Reduktion: Permanganat'), {
    lead: '<b>Aufgabe 2.</b> Permanganat wird in saurer Lösung zu Mangan(II)-Ionen reduziert (Mn: +7 → +2). Stelle die Teilgleichung auf: Elektronen links ergänzen, die Ladung mit H₃O⁺ ausgleichen, die Atome mit H₂O.',
    sp: [{ f: 'MnO4^-', side: 0, fix: 1 }, { f: 'H3O^+', side: 0 }, { f: 'e^-', side: 0 }, { f: 'Mn^2+', side: 1, fix: 1 }, { f: 'H2O', side: 1 }],
    sol: [1, 8, 5, 1, 12], mod: 'm4', why: 'MnO₄⁻ + 8 H₃O⁺ + 5 e⁻ → Mn²⁺ + 12 H₂O. Links −1 −5 + 8 = +2, rechts +2.'
  });
  var w = sec('Elektronen angleichen');
  waage(w, { lead: '<b>Aufgabe 3.</b> Die Oxidation gibt Elektronen ab, die Reduktion nimmt welche auf. Stelle die Faktoren so ein, dass beide Seiten gleich viele Elektronen austauschen (kleinste Zahlen).', ox: { eq: OX, n: 2 }, red: { eq: RED, n: 5 }, blind: false, mod: 'm4' });
  build(sec('Gesamtgleichung'), {
    lead: '<b>Aufgabe 4.</b> Addiere die beiden Teilgleichungen mit den Faktoren aus Aufgabe 3. Kürze die Elektronen und alle Teilchen, die auf beiden Seiten stehen (H₃O⁺ und H₂O), und gib die Gesamtgleichung mit den kleinsten ganzen Zahlen an.',
    sp: [{ f: 'C6H12O6', side: 0 }, { f: 'MnO4^-', side: 0 }, { f: 'H3O^+', side: 0 }, { f: 'C6H12O7', side: 1 }, { f: 'Mn^2+', side: 1 }, { f: 'H2O', side: 1 }],
    sol: [5, 2, 6, 5, 2, 9], mod: 'm4', why: '5 C₆H₁₂O₆ + 2 MnO₄⁻ + 6 H₃O⁺ → 5 C₆H₁₂O₇ + 2 Mn²⁺ + 9 H₂O. Von 16 H₃O⁺ links und 10 rechts bleiben 6 H₃O⁺, von 24 H₂O rechts und 15 links bleiben 9 H₂O.'
  });
})();
