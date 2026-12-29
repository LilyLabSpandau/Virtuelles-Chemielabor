/* Station 2: Sortieranlage planen, dann NIR-Trenner selbst bedienen */
(function(){
const st='stroke="#14302f" stroke-width="2" stroke-linejoin="round"';
const T={kl:`<circle cx="-6" cy="4" r="4" fill="#cbbf8a" ${st}/><circle cx="5" cy="5" r="3.4" fill="#fff5d6" ${st}/><circle cx="0" cy="-3" r="3.6" fill="#ff9d78" ${st}/>`,
 fo:`<path d="M-15 2q6-12 14-6t15-3q-1 9-5 13-11 4-24-4z" fill="#ffffffcc" ${st}/>`,
 do:`<path d="M-8-11h16v22H-8z" fill="#9aa7a5" ${st}/><path d="M-8-5H8M-8 0H8M-8 5H8" stroke="#14302f" stroke-width="1.3"/>`,
 al:`<path d="M-7-10h14l2 4v13l-2 4H-7l-2-4V-6z" fill="#dfe8ff" ${st}/><path d="M-9-2l18-4v6l-18 4z" fill="#ff6a3d"/>`,
 sw:`<path d="M-14-5h28l-4 12h-20z" fill="#20262b" stroke="#8fa" stroke-width="1"/>`};
const NAME={kl:'Kleinteile',fo:'Folie',do:'Weißblechdose',al:'Aludose',fl:'Flaschi',sw:'schwarze Schale'};
const M={sieb:['Trommelsieb','lässt alles unter etwa 2 cm durchfallen',`<g class="dreh"><circle r="15" class="A"/><path d="M-9-9l3 3M9-9l-3 3M0-13v5M0 13V8M-13 0h5M13 0H8" class="L"/></g>`],
 wind:['Windsichter','bläst leichte, flächige Teile weg','<path d="M-15-6q8-8 14 0t14-2M-15 3q8-8 14 0t14-2M-15 12q8-8 14 0t14-2" class="L"/>'],
 mag:['Magnetscheider','zieht eisenhaltige Metalle an','<path d="M-12-13v13a12 12 0 0 0 24 0v-13h-8v13a4 4 0 0 1-8 0v-13z" fill="#ff6a3d" stroke="#e9fbf5" stroke-width="2"/>'],
 wirb:['Wirbelstromscheider','stößt Metalle ab, die den Strom gut leiten','<circle r="13" class="A"/><path d="M0 0q9-3 6-9-6-7-13 0-5 8 2 14 9 6 17-2" class="L"/>'],
 nir:['NIR-Trenner','erkennt Kunststoffe an ihrem Infrarotspektrum und bläst die Zielsorte mit Druckluft aus','<path d="M-9-14H9l4 8h-26z" class="A"/><path d="M-7-4l-6 17M0-4v17M7-4l6 17" stroke="#ff6a3d" stroke-width="3"/>']};
Hof.neu({id:'sortieren',name:'Sortieranlage',text:'Flaschi liegt zwischen Dosen, Folie und Krümeln. Nur sortenreiner Kunststoff ist wertvoll.',teile:[
{t:'Anlage planen',bau(A){const slots=[null,null,null,null,null];let wahl=null,teile=[],lauft=false,fehler=[];
 const X=i=>46+i*63;const ks=A.mische(Object.keys(M));
 A.bau(`<svg viewBox="0 0 400 300"><path d="M0 134h400M0 150h400" class="L"/><path d="M0 142h400" stroke="#bfe9df" stroke-width="5" class="band" opacity=".5"/>
 ${slots.map((_,i)=>`<g data-s="${i}" aria-label="Platz ${i+1}"><rect x="${X(i)-28}" y="34" width="56" height="60" rx="9" class="A2" stroke-dasharray="6 5"/><g class="masch" transform="translate(${X(i)} 64)"><text class="m" y="7" style="font-size:20px">${i+1}</text></g><path d="M${X(i)} 94v18" class="L"/></g><path d="M${X(i)-25} 212h50l-5 46h-40z" class="A"/><path d="M${X(i)-16} 152l-4 56M${X(i)+16} 152l4 56" class="L" opacity=".35"/>`).join('')}
 <path d="M352 212h46l-5 46h-36z" class="A2"/><text x="375" y="278" class="m kl">Rest</text><g id="t"></g></svg>`,
 `<p class="auf">Baue alle fünf Maschinen ein. Von links nach rechts läuft das Band.</p><div class="spalte" id="ms">${ks.map(k=>`<button class="kn" data-m="${k}">${M[k][0]}<small>${M[k][1]}</small></button>`).join('')}</div><div class="reihe"><button class="kn los" id="an" disabled>Band anfahren</button><button class="kn" id="neu">Alles ausbauen</button></div>`,'Uff, ist das eng hier. Wähle eine Maschine und tippe dann auf einen Platz über dem Band. Danach schicken wir uns alle durch.');
 const mal=()=>{A.$$('[data-s]').forEach((g,i)=>{g.querySelector('.masch').innerHTML=slots[i]?M[slots[i]][2]:`<text class="m" y="7" style="font-size:20px">${i+1}</text>`});A.$$('#ms button').forEach(b=>{const p=slots.indexOf(b.dataset.m);b.setAttribute('aria-pressed',wahl===b.dataset.m);b.style.opacity=p>=0?.5:1});A.$('#an').disabled=slots.includes(null)||lauft};
 A.$$('#ms button').forEach(b=>b.onclick=()=>{if(lauft)return;wahl=b.dataset.m;mal()});
 A.$$('[data-s]').forEach(g=>A.tap(g,()=>{if(lauft)return;const i=+g.dataset.s;if(!wahl){if(slots[i]){wahl=slots[i];slots[i]=null;}else A.sag('Wähle zuerst eine Maschine aus der Liste.','denk');mal();return;}const p=slots.indexOf(wahl);if(p>=0)slots[p]=null;slots[i]=wahl;wahl=null;mal();}));
 A.$('#neu').onclick=()=>{if(lauft)return;slots.fill(null);wahl=null;teile=[];A.$('#t').innerHTML='';A.keinMerk();mal()};
 A.$('#an').onclick=()=>{const p=k=>slots.indexOf(k);fehler=[];A.keinMerk();
  const ziel={kl:p('sieb')===0?0:0,fo:p('wind'),do:p('mag'),al:p('wirb'),fl:p('nir'),sw:5};
  if(p('sieb')!==0)fehler.push('Die Kleinteile sind schon beim ersten Abwurf mitgerutscht und verschmutzen dort die Fraktion.');
  if(p('wirb')<p('mag')){ziel.do=p('wirb');fehler.push('Die Weißblechdose klebt am Wirbelstromscheider! In dessen Rotor stecken starke Magnete.');}
  if(p('nir')<p('wind')){ziel.fl=5;fehler.push('Die Folie lag beim Scannen auf mir. Der NIR-Trenner hat nur Folie gesehen, und ich lande im Rest.');}
  teile=['al','kl','fo','fl','sw','do'].map((k,i)=>({k,x:-20-i*46,y:k==='fl'?120:122,z:ziel[k],f:0}));lauft=true;mal();A.sag('Los geht’s. Beobachte, wer wo herunterfällt.','ok','flasche');};
 A.loop((dt)=>{if(!teile.length)return;let fertig=true;teile.forEach((o,i)=>{const zx=o.z===5?375:X(o.z);if(!o.f){o.x+=dt*88;if(o.x>=zx){o.x=zx;o.f=1}fertig=false}else if(o.y<232){o.y=Math.min(232+(i%2)*6,o.y+dt*190);fertig=false}});
  A.$('#t').innerHTML=teile.map(o=>o.k==='fl'?Flaschi.at('flasche',o.f&&o.z===5?'traurig':'ok',o.x,o.y-2,.3):`<g transform="translate(${o.x} ${o.y+4})">${T[o.k]}</g>`).join('');
  if(fertig&&lauft){lauft=false;mal();if(fehler.length)A.sag(fehler.join(' ')+' Baue um und versuche es noch einmal.','traurig','flasche');
   else{A.sag('Alle getrennt! Ich werde mit vielen anderen PET-Flaschen zu einem Ballen gepresst.','froh','ballen');A.merk('<h3>Warum gerade so?</h3><p>Nur drei Regeln sind zwingend: Kleinteile zuerst heraus, Folie vor dem NIR-Trenner, Magnet vor dem Wirbelstromscheider. Wo du die restlichen Freiheiten nutzt, ist deine Entscheidung.</p><p>Eine Sache landet in <b>jeder</b> Reihenfolge im Rest. Welche ist es? Im zweiten Teil findest du heraus, warum.</p>');}}});
 mal();}},
{t:'Am Infrarotscanner',bau(A){A.ruhig=true;
 const BD={PET:[.33,.72],PE:[.2,.84],PP:[.16,.3,.8]};
 const spek=(k,x,y,w,h,c,stark)=>{if(!k)return`<path d="M${x} ${y+h-3}h${w}" stroke="${c}" stroke-width="2.6" fill="none"/>`;let d='';for(let i=0;i<=50;i++){const u=i/50;let v=.86;BD[k].forEach((b,j)=>v-=.6*Math.exp(-Math.pow((u-b)/.045,2))*(j===BD[k].length-1?1:.6));d+=(i?'L':'M')+(x+u*w).toFixed(1)+' '+(y+h-v*h).toFixed(1)}return`<path d="${d}" stroke="${c}" stroke-width="${stark||2.6}" fill="none"/>`};
 const G=[['PET','wasserklare Flasche','#9beae4'],['PE','weiße Flasche','#fff'],['PP','Becher','#ffd3c4'],['PET','grüne Flasche','#7ed08a'],[null,'schwarze Schale (Ruß)','#20262b'],['PP','klarer Deckel','#dff3ff'],['PET','klare Schale','#c6f4f0'],['PE','klare Flasche','#d9f3ff'],['PET','blaue Flasche','#6aa8ff'],[null,'schwarze Schale (Ruß)','#20262b'],['PP','weißer Becher','#fff'],['PET','Flaschi','fl']];
 let q=[],o=null,treffer=0,fehl=0,verp=0,an=false,luft=0;
 A.bau(`<svg viewBox="0 0 400 300"><rect x="12" y="12" width="376" height="104" rx="10" class="A2"/><text x="22" y="30" class="kl">reflektierte Strahlung</text><text x="378" y="110" class="kl r">Wellenlänge →</text><g id="sp"></g>
 <path d="M150 120h60l12 26h-84z" class="A"/><path id="strahl" d="M152 148l-14 62h84l-14-62z" fill="#ff6a3d" opacity=".25"/><path d="M0 214h290M0 230h290" class="L"/><path d="M0 222h290" stroke="#bfe9df" stroke-width="5" class="band" opacity=".5"/><path d="M286 252l22-8 6 14-22 8z" class="A"/><g id="luft"></g><path d="M330 168h62v34h-62z" class="A"/><text x="361" y="190" class="m">PET</text><path d="M330 256h62v34h-62z" class="A2"/><text x="361" y="278" class="m">Andere</text><g id="ding"></g></svg>`,
 `<div class="plan" style="margin-bottom:10px"><svg viewBox="0 0 360 84">${['PET','PE','PP'].map((k,i)=>`<g transform="translate(${i*120} 0)"><text x="60" y="78" class="m">${k}</text>${spek(k,12,4,96,58,'#ffc531')}</g>`).join('')}</svg></div><p class="rest">Vergleichsspektren (schematisch)</p><p class="auf">Blase alles aus, was PET ist. Drücke, sobald du dir sicher bist.</p><div class="reihe"><button class="kn los" id="go">Schicht beginnen</button><button class="kn" id="pf" disabled style="flex:1;background:#ff6a3d;font-size:1.1rem;text-align:center">Druckluft!</button></div><p id="stand" class="rest"></p>`,'Im nahen Infrarot verschluckt jeder Kunststoff andere Wellenlängen. Wo die Kurve einbricht, fehlt Strahlung. Lass dich nicht vom Aussehen täuschen.');
 const zahl=()=>A.$('#stand').textContent=`Richtig ausgeblasen: ${treffer} · Falsch ausgeblasen: ${fehl} · PET verpasst: ${verp}`;
 A.$('#go').onclick=()=>{q=A.mische(G.slice(0,11)).concat([G[11]]);treffer=fehl=verp=0;an=true;o=null;A.$('#go').disabled=true;A.keinMerk();A.sag('Band läuft. Achte auf die Kurve oben.','ok');zahl()};
 A.$('#pf').onclick=()=>{if(o&&!o.d&&o.x>120){o.d=true;o.wunsch=true;A.$('#pf').disabled=true;}};
 A.loop(dt=>{luft=Math.max(0,luft-dt*2.4);A.$('#luft').innerHTML=luft>0?`<path d="M304 240l10-34M298 238l-2-36M310 244l22-28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${luft}"/>`:'';
  if(!an)return;if(!o){if(!q.length){an=false;A.$('#go').disabled=false;A.$('#go').textContent='Noch eine Schicht';A.$('#pf').disabled=true;const alle=5;A.sag(treffer===alle&&!fehl?'Alle fünf PET-Teile erkannt, kein Fehlwurf!':'Von fünf PET-Teilen hast du '+treffer+' erwischt'+(fehl?', dazu '+fehl+' falsche.':'.'),treffer>=4&&fehl<2?'froh':'denk',treffer>=4?'ballen':'flasche');
    A.merk('<h3>Und die schwarze Schale?</h3><p>Der Ruß in schwarzem Kunststoff verschluckt das Infrarotlicht fast vollständig. Zum Detektor kommt nichts zurück, also gibt es auch kein Spektrum. Deshalb landet solches Material meist im Rest, obwohl die Sorte selbst gut verwertbar wäre. Hersteller können das ändern, indem sie andere Farbstoffe verwenden.</p>');return;}o={g:q.shift(),x:-20,y:192,d:false};}
  o.x+=dt*(o.x>292?170:62);if(o.x>120&&o.x<292&&!o.wunsch)A.$('#pf').disabled=false;
  if(o.x>292){A.$('#pf').disabled=true;if(!o.e){o.e=true;if(o.wunsch){luft=1;o.g[0]==='PET'?treffer++:fehl++;}else if(o.g[0]==='PET')verp++;zahl();}o.y+=dt*(o.wunsch?-22:120);}
  const f=o.g[2];A.$('#ding').innerHTML=f==='fl'?Flaschi.at('flasche',o.e&&!o.wunsch?'schreck':'ok',o.x,o.y,.34):`<g transform="translate(${o.x} ${o.y})">${/Schale/.test(o.g[1])?`<path d="M-24-4h48l-7 22h-34z" fill="${f}" stroke="#e9fbf5" stroke-width="1.6"/>`:/Becher/.test(o.g[1])?`<path d="M-16-18h32l-5 38h-22z" fill="${f}" ${st}/>`:/Deckel/.test(o.g[1])?`<rect x="-20" y="4" width="40" height="14" rx="4" fill="${f}" ${st}/>`:`<path d="M-5-28H5v9q9 4 9 13v20q0 6-6 6H-8q-6 0-6-6V-6q0-9 9-13z" fill="${f}" ${st}/>`}</g>`;
  A.$('#sp').innerHTML=o.x>140&&o.x<330?spek(o.g[0],24,36,352,66,'#ffc531',3.2):'';
  if(o.x>372||o.y>300)o=null;});
 zahl();}}
]});
})();
