/* Flaschi: PET-Flasche, die bei jeder Verwertung zu etwas anderem wird.
   Flaschi.g(form, laune) liefert den Inhalt in einem Feld von 100 x 130 Einheiten. */
(function(){
'use strict';
const I='#14302f';
function face(cx,cy,m,k){k=k||1;
  const e=m==='schlaf'?`<path d="M-15 0q5 5 10 0M5 0q5 5 10 0" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>`
   :m==='froh'?`<path d="M-15 2q5-8 10 0M5 2q5-8 10 0" fill="none" stroke="${I}" stroke-width="2.8" stroke-linecap="round"/>`
   :`<g class="fl-augen"><ellipse cx="-10" cy="0" rx="${m==='schreck'?5:4}" ry="${m==='schreck'?6.5:5.2}" fill="${I}"/><ellipse cx="10" cy="0" rx="${m==='schreck'?5:4}" ry="${m==='schreck'?6.5:5.2}" fill="${I}"/><circle cx="-8.6" cy="-2" r="1.5" fill="#fff"/><circle cx="11.4" cy="-2" r="1.5" fill="#fff"/></g>`;
  const s={froh:'M-9 9q9 11 18 0z',schreck:'M-5 13a5 6 0 1 0 10 0a5 6 0 1 0-10 0z',traurig:'M-8 15q8-8 16 0',denk:'M-6 12h11',schlaf:'M-4 11q4 4 8 0'}[m]||'M-8 10q8 7 16 0';
  const voll=m==='froh'||m==='schreck';
  return `<g transform="translate(${cx} ${cy}) scale(${k})">${e}<path d="${s}" fill="${voll?'#7d2a22':'none'}" stroke="${I}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-18" cy="8" r="3.4" fill="#ff8f6b" opacity=".55"/><circle cx="18" cy="8" r="3.4" fill="#ff8f6b" opacity=".55"/></g>`;}
const st=`stroke="${I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const PET='#9beae4',PET2='#5fcfcb';
const beine=`<path d="M38 122v6M62 122v6" ${st} fill="none"/>`;
const F={
 flasche:m=>`<path d="M22 74q-12 2-14 ${m==='froh'?-12:12}M78 74q12 2 14 ${m==='froh'?-12:12}" ${st} fill="none"/>${beine}<rect x="37" y="3" width="26" height="13" rx="3.5" fill="#ff6a3d" ${st}/><path d="M42 5v9M50 5v9M58 5v9" stroke="#14302f" stroke-opacity=".35" stroke-width="1.6"/><path d="M40 18h20v7c0 9 19 14 19 32v53c0 8-5 12-12 12H33c-7 0-12-4-12-12V57c0-18 19-23 19-32z" fill="${PET}" ${st}/><path d="M22 90h56v18H22z" fill="#fff3c9" ${st}/><path d="M44 99a6 6 0 0 1 10-4l2-2v6h-6l2-2a3 3 0 0 0-5 2zM56 101a6 6 0 0 1-9 3" fill="#2f9e74"/><path d="M29 56c1-7 6-11 10-15" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>${face(50,66,m)}`,
 deckel:m=>`<path d="M20 78q-12 4-10 14M80 78q12 4 10 14" ${st} fill="none"/><path d="M38 104v14M62 104v14" ${st}/><path d="M18 52c0-8 5-12 12-12h40c7 0 12 4 12 12v46c0 5-3 8-8 8H26c-5 0-8-3-8-8z" fill="#ff6a3d" ${st}/><path d="M27 42v8M38 42v8M50 42v8M62 42v8M73 42v8" stroke="${I}" stroke-opacity=".4" stroke-width="2.4"/>${face(50,74,m,1.15)}`,
 ballen:m=>`<path d="M10 40h80v72H10z" fill="${PET}" ${st}/><path d="M10 58l18-18M10 88l40-48M24 112l60-72M56 112l34-40M78 112l12-14M10 72l26 40M34 40l56 58M64 40l26 26" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M30 38v76M70 38v76" stroke="#ffc531" stroke-width="5"/>${face(50,78,m)}`,
 flakes:m=>{const p=[[18,40],[80,36],[12,72],[88,74],[24,104],[76,108],[50,22],[50,116]];return p.map((q,i)=>`<path transform="translate(${q[0]} ${q[1]}) rotate(${i*47})" d="M-9-6l12-4 7 9-6 8-12-1z" fill="${i%3?PET:PET2}" ${st}/>`).join('')+`<path d="M22 50l34-12 24 20-6 34-38 6-18-20z" fill="${PET}" ${st}/>${face(50,66,m)}`;},
 schmelze:m=>`<path d="M14 100c-4-26 8-30 14-48 5-15 12-30 22-30s18 14 22 30c5 18 18 22 14 48-2 14-70 14-72 0z" fill="#ffd9a0" ${st}/><path d="M28 72c4-12 8-18 12-30" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>${face(50,78,m)}`,
 granulat:m=>{let s='';[[20,110],[40,113],[60,113],[80,110],[30,97],[70,97],[16,96],[84,96]].forEach((q,i)=>s+=`<ellipse cx="${q[0]}" cy="${q[1]}" rx="11" ry="8.5" fill="${i%2?PET:PET2}" ${st}/>`);return s+`<ellipse cx="50" cy="66" rx="34" ry="28" fill="${PET}" ${st}/><path d="M26 58q6-14 18-15" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>${face(50,64,m)}`;},
 vorformling:m=>`<path d="M36 10h28v18H36z" fill="${PET2}" ${st}/><path d="M34 16h32M34 22h32" ${st}/><path d="M30 28h40v5H30z" fill="${PET2}" ${st}/><path d="M35 33h30v66c0 21-30 21-30 0z" fill="${PET}" ${st}/>${face(50,66,m,.68)}`,
 pulli:m=>`<path d="M34 24l-22 14-8 48 16 4 6-28v52h48V62l6 28 16-4-8-48-22-14q-16 12-32 0z" fill="#3fb99a" ${st}/><path d="M34 24q16 14 32 0" fill="none" stroke="#fff3c9" stroke-width="5"/><path d="M27 104h46" stroke="#fff3c9" stroke-width="5" stroke-dasharray="5 4"/>${face(50,66,m)}`,
 fueller:m=>`<path d="M8 108l16-26 12 6 14-30 16 26 10-6 16 30z" fill="#cbbf8a" ${st}/><path d="M22 100l5-8M44 96l4-8M66 98l5-7" stroke="#fff" stroke-width="3"/>${face(50,92,m,.8)}`,
 tpa:m=>`<path d="M50 26l30 18v36L50 98 20 80V44z" fill="#c9b6ff" ${st}/><path d="M50 34l23 14v28L50 90" fill="none" stroke="${I}" stroke-opacity=".28" stroke-width="3"/><path d="M50 26V14M50 98v12" ${st}/><circle cx="50" cy="10" r="8.5" fill="#ff6a3d" ${st}/><circle cx="50" cy="116" r="8.5" fill="#ff6a3d" ${st}/>${face(50,60,m,.95)}`,
 glykol:m=>`<path d="M12 76l22-18M64 74l24-20" ${st}/><circle cx="11" cy="78" r="9" fill="#ff6a3d" ${st}/><circle cx="89" cy="52" r="9" fill="#ff6a3d" ${st}/><rect x="24" y="42" width="52" height="46" rx="22" fill="#8fd6ff" ${st}/>${face(50,62,m,.85)}`,
 oel:m=>`<path d="M50 14c14 26 32 40 32 64a32 32 0 0 1-64 0c0-24 18-38 32-64z" fill="#e9a11b" ${st}/><path d="M31 78c0-12 6-20 11-28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>${face(50,80,m)}`,
 wachs:m=>`<path d="M20 44c10-8 50-8 60 0v64c-10 8-50 8-60 0z" fill="#fff0cf" ${st}/><path d="M20 52q8 16 14 2t14 4 14-2 18-4" fill="none" ${st}/>${face(50,82,m)}`,
 gas:m=>`<path d="M24 98a18 18 0 0 1-2-35 24 24 0 0 1 42-14 20 20 0 0 1 20 30 13 13 0 0 1-8 19z" fill="#e3f3ff" ${st}/><path d="M30 114h16M54 118h14" ${st} opacity=".5"/>${face(50,74,m)}`,
 synthesegas:m=>`<circle cx="66" cy="34" r="17" fill="#ff6a3d" ${st}/><circle cx="40" cy="44" r="24" fill="#5c6b6a" ${st}/><g>${face(40,42,m,.72).replace(/#14302f/g,'#fff')}</g><circle cx="44" cy="100" r="15" fill="#fff" ${st}/><circle cx="66" cy="100" r="15" fill="#fff" ${st}/>${face(55,98,m,.62)}`,
 flamme:m=>`<path d="M52 10c4 20 32 34 32 64a34 34 0 0 1-68 4c0-16 8-22 12-34 6 6 8 10 9 16 8-12 16-26 15-50z" fill="#ff6a3d" ${st}/><path d="M52 52c3 12 18 18 18 34a20 20 0 0 1-40 0c0-12 6-14 9-22 4 4 5 6 6 10 4-6 7-12 7-22z" fill="#ffc531"/>${face(50,84,m)}`,
 dampf:m=>`<path d="M26 112c-10-10 8-16 0-28M50 116c-10-10 8-16 0-28M74 112c-10-10 8-16 0-28" ${st} fill="none" opacity=".6"/><path d="M26 82a16 16 0 0 1 0-32 24 24 0 0 1 46-6 19 19 0 0 1 2 38z" fill="#fff" ${st}/>${face(50,60,m)}`,
 lampe:m=>`<g stroke="#ffc531" stroke-width="5" stroke-linecap="round"><path d="M50 2v8M10 20l7 6M90 20l-7 6M2 58h8M98 58h-8"/></g><path d="M36 96c0-14-18-20-18-42a32 32 0 0 1 64 0c0 22-18 28-18 42z" fill="#ffe683" ${st}/><path d="M36 98h28v16c0 8-28 8-28 0z" fill="#b8c6c4" ${st}/><path d="M36 106h28" ${st}/>${face(50,56,m)}`,
 co2:m=>`<circle cx="18" cy="70" r="16" fill="#ff6a3d" ${st}/><circle cx="82" cy="70" r="16" fill="#ff6a3d" ${st}/><circle cx="50" cy="70" r="27" fill="#5c6b6a" ${st}/>${face(50,68,m,.85).replace(/#14302f/g,'#fff')}`,
};
const N={flasche:['Flasche','PET, so wie du mich kennst'],deckel:['Deckel','mein Verschluss aus PE-HD'],ballen:['PET-Ballen','sortiert und gepresst'],flakes:['Flakes','gemahlen, immer noch PET'],schmelze:['Schmelze','PET bei etwa 270 °C'],granulat:['Granulat','Rohstoff für neue Teile'],vorformling:['Vorformling','wird zur Flasche aufgeblasen'],pulli:['Fleecepulli','gesponnen aus PET-Fasern'],fueller:['Füllstoff','Ketten zu kurz für mehr'],tpa:['Terephthalsäure','Monomer Nr. 1'],glykol:['Ethylenglykol','Monomer Nr. 2'],oel:['Pyrolyseöl','flüssige Kohlenwasserstoffe'],wachs:['Wachs','lange Kettenstücke'],gas:['Pyrolysegas','C₁ bis C₄'],synthesegas:['Synthesegas','CO und H₂'],flamme:['Flamme','Oxidation im Feuerraum'],dampf:['Wasserdampf','treibt die Turbine an'],lampe:['Licht','aus elektrischer Energie'],co2:['Kohlenstoffdioxid','das Ende jeder Verbrennung']};
window.Flaschi={formen:F,namen:N,
 g:(f,m)=>(F[f]||F.flasche)(m||'ok'),
 at:(f,m,x,y,s)=>`<g transform="translate(${x-50*s} ${y-65*s}) scale(${s})">${(F[f]||F.flasche)(m||'ok')}</g>`,
 svg:(f,m)=>`<svg viewBox="-4 -2 108 134" aria-hidden="true">${(F[f]||F.flasche)(m||'ok')}</svg>`};
})();
