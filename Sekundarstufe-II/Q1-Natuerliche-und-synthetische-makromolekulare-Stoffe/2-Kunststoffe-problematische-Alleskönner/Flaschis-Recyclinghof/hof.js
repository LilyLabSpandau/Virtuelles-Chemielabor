/* Rahmen: Lageplan, Stationen, Flaschis Sprechfunk, Album */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const ST=[];let aktiv=null,raf=0,loops=[],album=new Set();
try{album=new Set(JSON.parse(localStorage.getItem('flaschi-album')||'[]').filter(k=>Flaschi.formen[k]))}catch(e){}
const merke=f=>{if(album.has(f))return;album.add(f);try{localStorage.setItem('flaschi-album',JSON.stringify([...album]))}catch(e){}};
let last=0;
function tick(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;loops.forEach(f=>f(dt,t/1000));raf=loops.length?requestAnimationFrame(tick):0;}
function stopp(){loops=[];cancelAnimationFrame(raf);raf=0;}
const mische=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a;};
/* Hilfen, die jede Station bekommt */
function api(box){
 const A={box,$:s=>$(s,box),$$:s=>$$(s,box),mische,form:null,
  bau(svg,html,text,form){box.innerHTML=`<div class="zwei"><div class="plan">${svg}</div><div class="pult"><div class="funk" role="status" aria-live="polite"><div class="wer"></div><div class="sagt"></div></div>${html}</div></div><div class="nach"></div>`;A.sag(text,'ok',form||'flasche');setTimeout(()=>A.bereit=true,0);},
  zeigFunk(){if(innerWidth>800)return;const f=$('.funk',box).getBoundingClientRect(),p=$('.plan',box).getBoundingClientRect(),o=Math.max(0,p.bottom)+8;if(f.top<o-4||f.bottom>innerHeight)scrollBy({top:f.top-o,behavior:'smooth'});},
  sag(t,laune,form,art){const f=$('.funk',box),w=$('.wer',box);const neu=form&&form!==A.form;if(form)A.form=form;w.innerHTML=Flaschi.svg(A.form,laune||'ok');if(neu){w.classList.remove('plopp');void w.offsetWidth;w.classList.add('plopp');if(form)merke(form);}
   $('.sagt',box).innerHTML=t;if(A.bereit&&!A.ruhig)A.zeigFunk();f.className='funk '+(art||(laune==='froh'?'gut':laune==='schreck'||laune==='traurig'?'weg':''));},
  merk(html){$('.nach',box).innerHTML=`<div class="merk">${html}</div>`;const b=document.createElement('button');b.className='mehr';b.textContent='Zur Erklärung ↓';b.onclick=()=>{const r=$('.merk',box).getBoundingClientRect();scrollBy({top:r.top-14,behavior:'smooth'})};$('.sagt',box).append(b);},
  keinMerk(){$('.nach',box).innerHTML='';},
  loop(f){loops.push(f);if(!raf){last=performance.now();raf=requestAnimationFrame(tick);}},
  tap(el,f){el.classList.add('tap');el.setAttribute('role','button');el.setAttribute('tabindex','0');el.addEventListener('click',f);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f(e);}});},
  stell(el,wert,min,max,f){let v=wert;el.className='stell';el.innerHTML='<button aria-label="weniger">−</button><b></b><button aria-label="mehr">+</button>';const b=$('b',el),z=()=>{b.textContent=v;f(v)};$$('button',el).forEach((k,i)=>k.onclick=()=>{v=Math.max(min,Math.min(max,v+(i?1:-1)));z()});b.textContent=v;return()=>v;}
 };return A;}
function zeigTeil(st,i){stopp();const b=$('#blatt');b.innerHTML='';const box=document.createElement('div');b.append(box);
 $$('.teile button').forEach((k,j)=>k.setAttribute('aria-selected',j===i));
 st.teile[i].bau(api(box));
 const w=document.createElement('div');w.className='weiter';const n=ST[ST.indexOf(st)+1];
 w.innerHTML='<button class="kn">Lageplan</button>'+(i<st.teile.length-1?`<button class="kn los">Weiter: ${st.teile[i+1].t}</button>`:n?`<button class="kn los">Nächste Station: ${n.name}</button>`:'');
 b.append(w);const k=$$('button',w);k[0].onclick=()=>geh('');if(k[1])k[1].onclick=()=>{i<st.teile.length-1?zeigTeil(st,i+1):geh(n.id);window.scrollTo(0,0)};}
function geh(id){if(location.hash.slice(1)!==id)history.pushState(null,'',id?'#'+id:location.pathname+location.search);zeig();window.scrollTo(0,0);}
function zeig(){stopp();const st=ST.find(s=>s.id===location.hash.slice(1));aktiv=st;$('#hof').hidden=!!st;$('#station').hidden=!st;$('#zumHof').hidden=!st;
 if(!st){hofBild();return;}
 $('#station').innerHTML=`<div class="stKopf"><div class="stNr">${ST.indexOf(st)+1}</div><div><h1>${st.name}</h1><p>${st.text}</p></div></div><div class="teile" role="tablist">${st.teile.map(t=>`<button role="tab">${t.t}</button>`).join('')}</div><div class="blatt" id="blatt"></div>`;
 $$('.teile button').forEach((b,i)=>b.onclick=()=>zeigTeil(st,i));zeigTeil(st,0);}
/* Lageplan */
const S='stroke="#14302f" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const HAUS=[
 `<path d="M-46 0v-44l46-30 46 30V0z" fill="#fff5d6" ${S}/><path d="M-54-40L0-76l54 36" fill="none" ${S} stroke-width="5"/><rect x="-10" y="-30" width="22" height="30" fill="#7a4fe0" ${S}/><rect x="-36" y="-34" width="18" height="16" fill="#a9e6e6" ${S}/><rect x="20" y="-34" width="18" height="16" fill="#a9e6e6" ${S}/>`,
 `<path d="M-54 0v-46l26-16v16l26-16v16l26-16v16h28V0z" fill="#a9e6e6" ${S}/><path d="M-54-14H54" ${S}/><circle cx="-34" cy="-7" r="5" fill="#ff6a3d" ${S}/><circle cx="-6" cy="-7" r="5" fill="#fff" ${S}/><circle cx="24" cy="-7" r="5" fill="#ffc531" ${S}/>`,
 `<rect x="-52" y="-42" width="70" height="42" fill="#ff9d78" ${S}/><path d="M18-26h34v26H18z" fill="#fff5d6" ${S}/><path d="M-42-42l8-22h22l8 22" fill="#5fcfcb" ${S}/><path d="M-44-20q8-12 16 0t16 0 16 0 14 0" fill="none" ${S}/>`,
 `<path d="M-40 0v-56a18 9 0 0 1 36 0V0z" fill="#c9b6ff" ${S}/><ellipse cx="-22" cy="-56" rx="18" ry="8" fill="#e6dcff" ${S}/><path d="M8 0v-34a18 9 0 0 1 36 0V0z" fill="#8fd6ff" ${S}/><ellipse cx="26" cy="-34" rx="18" ry="8" fill="#cbeaff" ${S}/><path d="M-4-44h12v14" fill="none" ${S}/>`,
 `<rect x="10" y="-86" width="26" height="86" rx="12" fill="#e9a11b" ${S}/><path d="M10-62h26M10-42h26M10-22h26" ${S}/><path d="M-50-20l48-14v20l-48 14z" fill="#ff6a3d" ${S}/><path d="M36-72h14v16M36-32h14v20" fill="none" ${S}/>`,
 `<path d="M-46 0c-6-26 8-30 8-62h32c0 32 14 36 8 62z" fill="#8a9a98" ${S}/><circle cx="30" cy="-26" r="24" fill="#e3f3ff" ${S}/><path d="M14-8v8M46-8v8M6-26h48" ${S}/>`,
 `<rect x="-52" y="-44" width="76" height="44" fill="#fff5d6" ${S}/><path d="M30 0l4-92h14l4 92z" fill="#ff6a3d" ${S}/><path d="M32-60h18M32-34h20" ${S}/><path d="M-22-36l-10 16h12l-6 14 18-20h-12l6-10z" fill="#ffc531" ${S}/>`,
 `<path d="M-50 0v-40h100V0z" fill="#7a4fe0" ${S}/><path d="M-38-40l8-26h60l8 26z" fill="#cbeaff" ${S}/><path d="M0-66v-20" ${S}/><circle cx="0" cy="-88" r="4" fill="#ff6a3d" ${S}/><path d="M-36-22h18M-8-22h18M20-22h18" stroke="#ffc531" stroke-width="6" stroke-linecap="round"/>`];
const POS=[[96,104],[300,104],[300,254],[96,254],[96,404],[300,404],[300,554],[96,554]];
function hofBild(){
 $('#held').innerHTML=Flaschi.svg('flasche','ok');
 const wrap=t=>{const w=t.split(' ');if(t.length<17||w.length<2)return[t];const h=Math.ceil(w.length/2);return[w.slice(0,h).join(' '),w.slice(h).join(' ')]};
 $('#karte').innerHTML=`<svg viewBox="0 0 400 612" role="group" aria-label="Lageplan mit acht Stationen"><rect x="4" y="10" width="392" height="598" rx="34" fill="#8fcf8a"/><path d="M26 92q30-26 60 0M330 330q20-18 44 0M24 470q22-18 44 0" stroke="#73bb70" stroke-width="7" fill="none" stroke-linecap="round"/>
 <path d="M96 112H330q42 0 42 42v66q0 42-42 42H68q-42 0-42 42v66q0 42 42 42H330q42 0 42 42v66q0 42-42 42H96" fill="none" stroke="#14302f" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path class="band" d="M96 112H330q42 0 42 42v66q0 42-42 42H68q-42 0-42 42v66q0 42 42 42H330q42 0 42 42v66q0 42-42 42H96" fill="none" stroke="#5b706e" stroke-width="14"/>
 ${ST.map((s,i)=>{const[x,y]=POS[i],z=wrap(s.name);return`<g class="haus" data-id="${s.id}" transform="translate(${x} ${y})" aria-label="Station ${i+1}: ${s.name}"><rect x="-84" y="-92" width="168" height="142" fill="transparent"/><g class="bau">${HAUS[i]}</g><rect class="schild" x="-80" y="8" width="160" height="${z.length>1?42:28}" rx="13" fill="#fffaf0" stroke="#14302f" stroke-width="2.4"/><circle cx="-80" cy="12" r="13" fill="#14302f"/><text x="-80" y="17" text-anchor="middle" font-size="15" font-weight="800" fill="#ffc531">${i+1}</text>${z.map((t,j)=>`<text x="4" y="${27+j*16}" text-anchor="middle" font-size="14.5" font-weight="750" fill="#14302f">${t}</text>`).join('')}</g>`}).join('')}</svg>`;
 $$('.haus').forEach(g=>api(g).tap(g,()=>geh(g.dataset.id)));
 const alle=Object.keys(Flaschi.namen);$('#albumText').textContent=album.size<alle.length?'Jede Gestalt, die Flaschi annimmt, klebt hier. Bisher '+album.size+' von '+alle.length+'.':'Alle '+alle.length+' Gestalten gefunden.';
 $('#albumGrid').innerHTML=alle.map(k=>album.has(k)?`<div>${Flaschi.svg(k,'froh')}${Flaschi.namen[k][0]}</div>`:`<div class="leer">${Flaschi.svg(k,'ok')}?</div>`).join('');}
window.Hof={neu:s=>ST.push(s),start(){merke('flasche');zeig();addEventListener('popstate',zeig);addEventListener('hashchange',zeig);$('#zumHof').onclick=()=>geh('');},
 pfeil:(d,c)=>`<path d="${d}" fill="none" stroke="${c||'#ffc531'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`};
})();
