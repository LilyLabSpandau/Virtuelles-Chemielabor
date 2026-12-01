/* Station 3: Weiterdenken */
(function () {
  'use strict';
  var b = $('m3q'); if (!b) return;
  Prog.add('m3', 3);
  mc(b, { q: 'Wie viele Elektronen nimmt ein Permanganat-Ion insgesamt auf, bis Mangan(II) entstanden ist?', opts: ['3 Elektronen', '4 Elektronen', '5 Elektronen', '7 Elektronen'], ok: 2, fix: true, mod: 'm3',
    why: 'Die Oxidationszahl sinkt von +7 auf +2, das sind fünf Stufen und damit fünf Elektronen.', hints: { 3: 'Mangan wird nicht bis zum Element reduziert. Vergleiche die Oxidationszahlen am Anfang und am Ende der Tabelle.', 0: 'Zähle die Stufen von +7 bis +2 noch einmal ab.', 1: 'Zähle die Stufen von +7 bis +2 noch einmal ab.' } });
  mc(b, { q: 'Welche Rolle spielt das Gummibärchen (der Zucker) bei dieser Reaktion?', opts: ['Es gibt Elektronen ab und wird oxidiert.', 'Es nimmt Elektronen auf und wird reduziert.', 'Es beschleunigt die Reaktion und bleibt gleich.', 'Es zeigt nur an, wann die Reaktion endet.'], ok: 0, mod: 'm3',
    why: 'Der Zucker ist das Reduktionsmittel. Er wird dabei oxidiert, unter anderem zu Kohlenstoffdioxid. Deshalb steigen die Bläschen auf.', hints: { 1: 'Mangan nimmt die Elektronen auf. Wer liefert sie?', 2: 'Der Zucker wird bei der Reaktion verbraucht und ist damit kein Katalysator.', 3: 'Der Zucker nimmt aktiv an der Reaktion teil.' } });
  mc(b, { q: 'Warum ist die Lösung am Ende der Reaktion nahezu farblos?', opts: ['Mn²⁺-Ionen absorbieren kaum sichtbares Licht.', 'Alle Mn-Teilchen sind aus der Lösung verschwunden.', 'Mn²⁺-Ionen absorbieren das gesamte sichtbare Licht.', 'Das Gummibärchen hat die Farbe aufgenommen.'], ok: 0, mod: 'm3',
    why: 'Mn²⁺ hat nur eine sehr schwache Absorption im sichtbaren Bereich (höchstens ein zartes Rosa). Das Mangan ist weiterhin in der Lösung.', hints: { 1: 'Mangan bleibt erhalten, nur seine Oxidationszahl ändert sich.', 2: 'Dann wäre die Lösung schwarz und nicht farblos.', 3: 'Das Gummibärchen färbt sich zwar, aber das erklärt nicht die Farbe der Lösung.' } });
})();
