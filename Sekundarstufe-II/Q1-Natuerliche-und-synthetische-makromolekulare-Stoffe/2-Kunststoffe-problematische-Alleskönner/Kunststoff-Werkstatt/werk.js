/* Kunststoff-Werkstatt: Stationen, Spiele, Kolbi */
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const KO=()=>window.Kolbi;
function ktell(t,m,d){setTimeout(()=>{try{KO()&&KO().tell(t,m||'interested')}catch(e){}},d||0)}
/* Kurze Reaktionen nur über Kolbis Gesicht: Eine Sprechblase würde über dem Modell liegen. Die Rückmeldung steht unter dem Modell. */
function kreact(m,t){try{KO()&&KO().mood&&KO().mood(m,2600)}catch(e){}}
function ktint(c,a){try{KO()&&KO().tint&&KO().tint(c,a)}catch(e){}}
/* Kolbis Inhalt zeigt den Aggregatzustand des entstandenen Kunststoffs (fest, Schaum, zäh, Faden) */
function kmatter(k,c,a){try{const K=KO();if(!K)return;if(K.matter)K.matter(k,c,a);else K.tint(c,a)}catch(e){}}
const OKS=['Richtig!','Genau!','Stark!','Volltreffer!','Sehr gut!'];
function fb(el,kind,text){el.hidden=false;el.className='fb '+kind;el.innerHTML=(kind==='ok'?'✓ ':kind==='bad'?'✗ ':'')+text}

/* ---------- 3D-Ansichten einsetzen ---------- */
const CUBE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10"/></svg>';
const VIEWS={};
$$('[data-viewer]').forEach(d=>{
 const id=d.dataset.viewer,els=d.dataset.els.split(',');
 const w=document.createElement('div');w.className='viewer';
 w.innerHTML='<section class="space"><div class="panelhead"><span class="viewTitle">'+CUBE+'<span class="t-3d">Kugel-Stab-Modell</span><span class="t-lw">Lewis-Formel</span></span><div class="legend">'+els.map(e=>'<span><i style="--atom:'+EL[e].mid+'"></i>'+(e==='R'?'R = Rest':e)+'</span>').join('')+'</div></div>'+
  '<canvas id="cv-'+id+'" tabindex="0" aria-label="Drehbares Molekülmodell. Ziehen dreht das Modell, Antippen wählt ein Atom."></canvas>'+
  '<div class="modelFoot"><div class="vmode" role="group" aria-label="Darstellung"><button type="button" data-vmode="3d" aria-pressed="true">3D-Modell</button><button type="button" data-vmode="lewis" aria-pressed="false">Lewis-Formel</button></div><button type="button" data-home="'+id+'">Ansicht zurücksetzen</button></div></section>'+
  '<div class="strip"><p class="prompt" id="pr-'+id+'" aria-live="polite"></p><p class="hint" id="hn-'+id+'" aria-live="polite" hidden></p><div class="buttons" id="bt-'+id+'"></div></div>';
 d.replaceWith(w);
 VIEWS[id]=new MolView($('#cv-'+id),(id==='rad'||id==='det')?{pitch:.5,yaw:.3}:{pitch:.35,yaw:.15});
});
$$('[data-home]').forEach(b=>b.onclick=()=>VIEWS[b.dataset.home].reset());
$$('[data-vmode]').forEach(b=>b.onclick=()=>MolView.setMode(b.dataset.vmode));
MolView.setMode(MolView.mode);
function prompt(id,t){$('#pr-'+id).textContent=t||'';hint(id)}
/* Hinweis nach falschem Antippen: steht direkt unter dem Modell, damit nichts das Modell verdeckt. Kolbi schaut nur betroffen. */
function hint(id,t){const e=$('#hn-'+id);if(!e)return;e.hidden=!t;e.textContent=t||'';if(t)try{KO()&&KO().mood&&KO().mood('oops',2600)}catch(_){}}
function expl(id,h){$('#ex-'+id).innerHTML=h||''}
function btns(id,list){const b=$('#bt-'+id);b.innerHTML='';list.forEach(([label,fn,pri])=>{const e=document.createElement('button');e.type='button';e.className='control'+(pri?' primary':'');e.textContent=label;e.onclick=fn;b.append(e)})}

/* ---------- Kettenpolymerisation als Spiel ---------- */
class ChainGame{
 constructor(id,cfg){this.id=id;this.cfg=cfg;this.v=VIEWS[id];this.v.model=()=>this.model();this.v.fit=()=>this.fitList();this.v.onTap=i=>this.tap(i);this.reset(true)}
 model(){const m=this.mode==='perox'?peroxModel(this.t):chainModel(this.o,this.t);for(const k in this.rings)if(m.atoms[k])m.atoms[k].ring=this.rings[k];this.m=m;return m}
 fitList(){if(this.mode==='perox')return [peroxModel(0),peroxModel(1)];if(this.o.inc||this.o.term)return [chainModel(this.o,0),chainModel(this.o,1)];return []}
 reset(first){this.v.stop();this.o=Object.assign({n:0},this.cfg.o);this.mode=this.cfg.steps[0].k==='perox'?'perox':'chain';this.t=0;this.rings={};this.si=-1;expl(this.id,'');if(!first)ktint(null);this.cfg.onReset&&this.cfg.onReset();this.next()}
 next(){
  this.si++;this.miss=0;const s=this.s=this.cfg.steps[this.si];this.rings={};btns(this.id,[]);
  if(!s)return;
  if(s.k==='perox'){this.mode='perox';this.t=0}
  else if(s.k==='attack'){this.mode='chain';this.o.inc=true;this.o.term=false;this.t=0}
  else if(s.k==='where')this.o.noMk=true;
  else if(s.k==='term'){this.o.term=true;this.t=0}
  prompt(this.id,s.p||'');$('#pr-'+this.id).classList.toggle('done',s.k==='end');
  if(s.k==='auto')btns(this.id,[[s.btn,()=>this.auto(s.count,s.ok),1]]);
  if(s.k==='end'){btns(this.id,[['↺ Noch einmal',()=>this.reset()]]);this.cfg.onEnd&&this.cfg.onEnd()}
  this.v.draw();
 }
 targets(){const s=this.s,mt=this.m&&this.m.meta;if(!s||!mt)return null;if(s.k==='perox')return [0,1];if(s.k==='attack')return [mt.inA];if(s.k==='where'||s.k==='term')return [mt.end];return null}
 tap(i){
  if(this.v.busy())return;const tg=this.targets();if(!tg)return;
  if(tg.includes(i)){this.rings={[i]:'ok'};prompt(this.id,'');hint(this.id);expl(this.id,this.s.ok);kreact('excited',pick(OKS));this.after()}
  else{this.miss=(this.miss||0)+1;this.rings={[i]:'bad'};let h=this.s.bad;
   // Nach zwei Fehlversuchen wird das gesuchte Atom gelb gestrichelt markiert, damit niemand am Handy hängen bleibt
   if(this.miss>=2){tg.forEach(k=>{if(k!==i)this.rings[k]='sel'});h+=' Gelb gestrichelt markiert ist das gesuchte Atom.'}
   this.v.draw();hint(this.id,h)}
 }
 after(){
  const s=this.s;
  if(s.k==='perox'){this.v.draw();setTimeout(()=>this.v.play(1800,t=>this.t=t,()=>setTimeout(()=>{this.mode='chain';this.next()},1100)),300)}
  else if(s.k==='attack'){const nx=this.cfg.steps[this.si+1];this.o.hideNew=!!(nx&&nx.k==='where');this.v.draw();setTimeout(()=>{this.rings={};this.v.play(2600,t=>this.t=t,()=>{this.o.inc=false;this.o.n++;this.o.hideNew=false;this.t=0;this.next()})},350)}
  else if(s.k==='where'){this.o.noMk=false;this.v.draw();setTimeout(()=>this.next(),700)}
  else if(s.k==='term'){this.v.draw();setTimeout(()=>{this.rings={};this.v.play(2400,t=>this.t=t,()=>{this.t=1;this.next()})},350)}
 }
 auto(n,okText){btns(this.id,[]);const go=k=>{if(k>=n){expl(this.id,okText);this.next();return}this.o.inc=true;this.t=0;this.v.draw();setTimeout(()=>this.v.play(2200,t=>this.t=t,()=>{this.o.inc=false;this.o.n++;this.t=0;go(k+1)}),450)};go(0)}
}

/* Radikalisch: Styropor */
const GR=new ChainGame('rad',{o:{sub:['H','Ph'],init:'RO',mk:'•'},
 onReset:()=>{$('#foam').hidden=true},
 onEnd:()=>{kmatter('solid','#dfe7ec',.8);ktell('In mir ist gerade Polystyrol entstanden! Kompakt ist es glasklar und hart. Weiß wird es erst als Styropor. Probier unten das Aufschäumen aus.','excited',900);$('#foam').hidden=false;beadsReset()},
 steps:[
 {k:'perox',p:'Beim Erwärmen zerfällt der Initiator R–O–O–R. Tippe eines der beiden Atome an, zwischen denen die Bindung bricht.',
  ok:'<b>Homolytische Spaltung:</b> Die O–O-Bindung ist die schwächste Bindung im Initiator. Jedes O-Atom behält ein Elektron des bindenden Elektronenpaars. So entstehen zwei <b>Startradikale</b> R–O• mit je einem ungepaarten Elektron (gelber Punkt). Wir verfolgen eines davon.',
  bad:'Die Bindung zum Rest R hält fester. Gesucht ist die schwächste Bindung im Molekül: die zwischen zwei gleichen Atomen.'},
 {k:'attack',p:'Das Startradikal trifft auf ein Styrol-Molekül. Tippe das C-Atom an, mit dem das Radikal eine Bindung bildet.',
  ok:'<b>Kettenstart:</b> Das Radikal bildet mit einem Elektron aus der C=C-Doppelbindung eine neue Bindung zum CH₂-Ende. Das zweite Elektron der Doppelbindung bleibt ungepaart am anderen C-Atom zurück: Es entsteht ein <b>Monomer-Radikal</b>.',
  bad:'Dann säße das ungepaarte Elektron danach am CH₂-Ende, weit weg vom Benzolring. Überlege, wo der Ring ein ungepaartes Elektron stabilisieren kann.'},
 {k:'auto',count:2,btn:'▶ Kettenwachstum abspielen',ok:'<b>Kettenwachstum:</b> Das Radikal am Kettenende greift das nächste Styrol-Molekül an, immer am CH₂-Ende. So wächst die Kette Schritt für Schritt. In der Technik passiert das tausendfach in Sekundenbruchteilen.'},
 {k:'where',p:'Wo sitzt jetzt das ungepaarte Elektron? Tippe das Atom an.',
  ok:'<b>Richtig:</b> am letzten C-Atom der Kette, direkt neben dem Benzolring. Der Ring verteilt das ungepaarte Elektron über sein π-Elektronensystem (Mesomerie) und stabilisiert es.',
  bad:'Das ungepaarte Elektron wandert bei jedem Schritt an das neue Ende der Kette. Suche das letzte C-Atom der Kette.'},
 {k:'term',p:'Ein zweites Radikal kommt dazu. Tippe das Atom der Kette an, mit dem es eine Bindung bildet.',
  ok:'<b>Kettenabbruch:</b> Zwei Radikale vereinigen ihre ungepaarten Elektronen zu einem bindenden Elektronenpaar (<b>Rekombination</b>). Treffen zwei wachsende Ketten aufeinander, passiert dasselbe. Danach wächst die Kette nicht weiter.',
  bad:'Eine Bindung entsteht dort, wo die Kette ein ungepaartes Elektron hat.'},
 {k:'end',p:'✓ Fertig: Aus den Styrol-Molekülen ist eine Kette aus Polystyrol entstanden. Unten kannst du es zu Styropor aufschäumen.'}]});

/* Anionisch: Sekundenkleber */
const GA=new ChainGame('an',{o:{sub:['CN','COOCH3'],init:'HO',mk:'−',tx:'H'},
 onEnd:()=>{kmatter('glued','#eef2f3',.88);ktell('Huch, bei mir ist alles verklebt! Gut, dass im Fläschchen eine Spur Säure ist.','surprised',900)},
 steps:[
 {k:'attack',p:'Ein Hydroxid-Ion trifft auf ein Cyanacrylat-Molekül. Tippe das C-Atom an, das es angreift.',
  ok:'<b>Kettenstart:</b> Das Hydroxid-Ion ist ein <b>Nucleophil</b>. Mit einem freien Elektronenpaar bildet es eine Bindung zum CH₂-Ende der Doppelbindung. Das Elektronenpaar der Doppelbindung klappt dabei zum anderen C-Atom.',
  bad:'Dieses C-Atom ist von der Nitril- und der Estergruppe umgeben. Das Hydroxid-Ion greift das andere, frei zugängliche Ende an.'},
 {k:'where',p:'Wo sitzt jetzt die negative Ladung? Tippe das Atom an.',
  ok:'<b>Carbanion:</b> Die negative Ladung sitzt am C-Atom mit der Nitril- und der Estergruppe. Beide Gruppen ziehen Elektronen an und verteilen die Ladung. Darum polymerisiert Cyanacrylat so schnell.',
  bad:'Das Elektronenpaar aus der Doppelbindung ist zum anderen C-Atom der früheren Doppelbindung geklappt.'},
 {k:'auto',count:2,btn:'▶ Kette wachsen lassen',ok:'<b>Kettenwachstum:</b> Das Carbanion greift als Nucleophil das CH₂-Ende des nächsten Monomers an. Die negative Ladung wandert ans neue Kettenende. Die Kette wächst, bis etwas das Carbanion abfängt.'},
 {k:'term',p:'Eine Säure gibt ein Proton (H⁺) ab. Tippe das Atom der Kette an, mit dem es eine Bindung bildet.',
  ok:'<b>Kettenabbruch:</b> Das Carbanion bildet mit seinem freien Elektronenpaar eine Bindung zum Proton. Die negative Ladung ist ausgeglichen, die Kette wächst nicht weiter. Darum enthält Sekundenkleber eine Spur Säure: Sie verhindert, dass er schon im Fläschchen fest wird.',
  bad:'Das Proton bindet dort, wo die Kette ein freies Elektronenpaar und die negative Ladung trägt.'},
 {k:'end',p:'✓ Fertig: Aus den Cyanacrylat-Molekülen ist eine Kette aus Polycyanacrylat entstanden. Der Kleber ist fest.'}]});

/* Kationisch: Polyisobuten */
const GK=new ChainGame('kat',{o:{sub:['CH3','CH3'],init:'H',mk:'+',tx:'OH'},
 onEnd:()=>{kmatter('viscous','#e7e1d6',.92);ktell('Jetzt bin ich voller Polyisobuten. Zäh und elastisch wie Kaugummi, nur ohne Geschmack.','excited',900)},
 steps:[
 {k:'attack',p:'Ein Proton (H⁺) trifft auf ein Isobuten-Molekül. Tippe das C-Atom an, an das es bindet.',
  ok:'<b>Kettenstart:</b> Die C=C-Doppelbindung stellt ihr Elektronenpaar für die Bindung zum Proton bereit. Das Proton bindet an das CH₂-Ende.',
  bad:'Dann entstünde die positive Ladung am CH₂-Ende. Dort gibt es keine Methylgruppen, die sie stabilisieren könnten.'},
 {k:'where',p:'Wo sitzt jetzt die positive Ladung? Tippe das Atom an.',
  ok:'<b>Carbenium-Ion:</b> Die positive Ladung sitzt am C-Atom mit den beiden Methylgruppen. Methylgruppen schieben Elektronendichte zum positiven C-Atom (+I-Effekt). Dieses tertiäre Carbenium-Ion ist darum besonders stabil.',
  bad:'Dem C-Atom, das kein Elektron des Paares mehr hat, fehlt jetzt Elektronendichte. Es ist das andere C-Atom der früheren Doppelbindung.'},
 {k:'attack',p:'Das Carbenium-Ion ist ein Elektrophil. Welches C-Atom des neuen Isobuten-Moleküls bindet an das Kettenende? Tippe es an.',
  ok:'<b>Kettenwachstum:</b> Die Doppelbindung des Monomers liefert das Elektronenpaar für die neue Bindung. Die positive Ladung wandert ans neue Kettenende, wieder an das C-Atom mit den Methylgruppen.',
  bad:'Dann läge die positive Ladung danach am CH₂-Ende, ohne stabilisierende Methylgruppen.'},
 {k:'auto',count:1,btn:'▶ Noch ein Monomer',ok:'<b>Kettenwachstum:</b> Schritt für Schritt entsteht eine lange Kette. Die Reaktion läuft bei tiefen Temperaturen (etwa −100 °C) sehr schnell ab.'},
 {k:'term',p:'Ein Hydroxid-Ion (OH⁻) trifft auf das Kettenende. Tippe das Atom der Kette an, mit dem es eine Bindung bildet.',
  ok:'<b>Kettenabbruch:</b> Das Hydroxid-Ion bildet mit einem freien Elektronenpaar eine Bindung zum positiv geladenen C-Atom. Die Ladung ist ausgeglichen, die Kette wächst nicht weiter. Deshalb muss bei der Herstellung jede Spur Wasser ferngehalten werden.',
  bad:'Das Hydroxid-Ion ist ein Nucleophil. Es bindet dort, wo die Kette die positive Ladung trägt.'},
 {k:'end',p:'✓ Fertig: Aus den Isobuten-Molekülen ist eine Kette aus Polyisobuten entstanden.'}]});

/* ---------- Styropor aufschäumen ---------- */
const BEADS=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++)BEADS.push([32+c*35+(r%2)*12,32+r*42]);
let beadV=1,steamT=0;
function beadsDraw(){
 const k=Math.cbrt(beadV),r=4.2*k;
 $('#beads').innerHTML='<rect x="4" y="4" width="232" height="142" rx="10" fill="#eef3f0"/>'+BEADS.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(1)+'" fill="'+(beadV>1.5?'#ffffff':'#dfe8ee')+'" stroke="#b7c4cc" stroke-width="1"/>').join('');
 $('#beadTxt').textContent='Volumen: das '+Math.round(beadV)+'-Fache'+(beadV>=49.5?' · Styropor besteht jetzt zu etwa 98 % aus Luft.':'');
}
function beadsReset(){beadV=1;beadsDraw()}
function steamStart(e){if(e)e.preventDefault();clearInterval(steamT);steamT=setInterval(()=>{beadV=Math.min(50,beadV*1.09+.15);beadsDraw();if(beadV>=50){clearInterval(steamT);kmatter('foam','#ffffff',.96);ktell('Jetzt bin ich voller Styropor: zu 98 Prozent Luft. Darum ist es so leicht und dämmt so gut!','excited')}},60)}
function steamStop(){clearInterval(steamT)}
$('#steam').addEventListener('pointerdown',steamStart);['pointerup','pointerleave','pointercancel'].forEach(ev=>$('#steam').addEventListener(ev,steamStop));
$('#steam').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();beadV=Math.min(50,beadV*1.6);beadsDraw()}});

/* ---------- Klebetest ---------- */
const PLATES=[{id:'dry',name:'Trockene Glasplatte',sub:'frisch aus dem Trockenschrank',res:'Bleibt etwa eine Minute flüssig, dann wird der Tropfen langsam fest.',col:'#e6f0f6'},
 {id:'acid',name:'Glasplatte mit Säure',sub:'mit verdünnter Essigsäure benetzt',res:'Bleibt flüssig.',col:'#eef5e6'},
 {id:'wet',name:'Angehauchte Glasplatte',sub:'mit feinem Wasserfilm',res:'Nach wenigen Sekunden fest!',col:'#e3eefb'}];
let gluePick=null,glueDone=false;
function plateSvg(p,state){
 const drop=state==='fest'?'<ellipse cx="60" cy="44" rx="22" ry="9" fill="#f4f6f8" stroke="#94a3b8" stroke-width="1.5"/><path d="M44 42 q16 -8 32 0" stroke="#cbd5e1" fill="none"/>':
  state==='halb'?'<ellipse cx="60" cy="44" rx="24" ry="9" fill="#e2ecf3" stroke="#94a3b8" stroke-width="1.2" opacity=".9"/>':
  state==='fl'?'<ellipse cx="60" cy="44" rx="26" ry="8" fill="#cfe6fb" opacity=".8"/><ellipse cx="54" cy="41" rx="7" ry="2.4" fill="#fff" opacity=".9"/>':'';
 return '<svg viewBox="0 0 120 70"><rect x="6" y="40" width="108" height="16" rx="3" fill="'+p.col+'" stroke="#9fb3c2"/><path d="M12 43 h40" stroke="#fff" stroke-width="2" opacity=".8"/>'+drop+'</svg>';
}
function glueRender(states){
 $('#glueLab').innerHTML=PLATES.map(p=>'<button type="button" class="plate'+(gluePick===p.id?' pick':'')+'" data-p="'+p.id+'">'+plateSvg(p,states?states[p.id]:'')+'<div><b>'+p.name+'</b><br><small>'+p.sub+'</small><div class="res">'+(states?p.res:'')+'</div></div></button>').join('');
}
$('#glueLab').addEventListener('click',e=>{const b=e.target.closest('.plate');if(!b||glueDone)return;gluePick=b.dataset.p;glueRender();$('#glueGo').disabled=false;$('#glueTxt').textContent='Deine Vermutung ist markiert. Trage jetzt auf alle drei Platten einen Tropfen auf.'});
$('#glueGo').onclick=()=>{
 if(!gluePick||glueDone)return;glueDone=true;$('#glueGo').disabled=true;
 glueRender({dry:'fl',acid:'fl',wet:'fl'});
 setTimeout(()=>glueRender({dry:'fl',acid:'fl',wet:'fest'}),900);
 setTimeout(()=>{glueRender({dry:'halb',acid:'fl',wet:'fest'});
  const txt=' Wasser startet die Reaktion: Hydroxid-Ionen aus dem Wasser greifen als Nucleophil an. Auch auf der „trockenen“ Platte und in der Luft gibt es Spuren von Wasser, nur weniger. Säure fängt die Starter ab. Darum enthält Sekundenkleber eine Spur Säure als Stabilisator und härtet nicht schon in der Tube aus.';
  if(gluePick==='wet'){fb($('#glueFb'),'ok','Richtig vermutet: Auf der angehauchten Platte wird der Kleber sofort fest.'+txt);kreact('excited','Gut vermutet!')}
  else{fb($('#glueFb'),'bad','Deine Vermutung stimmt nicht: Am schnellsten wird der Kleber auf der angehauchten Platte fest.'+txt);kreact('oops')}
  $('#glueTxt').textContent='Ergebnis nach einer Minute:';
 },2200);
};
$('#glueReset').onclick=()=>{gluePick=null;glueDone=false;$('#glueGo').disabled=true;$('#glueFb').hidden=true;$('#glueTxt').textContent='Auf welcher Glasplatte wird der Tropfen am schnellsten fest? Tippe zuerst deine Vermutung an.';glueRender()};
glueRender();

/* ---------- Steuerpult ---------- */
const MONOS=[['Ethen','H₂C=CH₂'],['Styrol','H₂C=CH–C₆H₅'],['Isobuten','H₂C=C(CH₃)₂'],['Cyanacrylat','H₂C=C(CN)–COOCH₃']];
const STARTS=[['radikalisch','R•'],['anionisch','Nu⁻'],['kationisch','H⁺']];
const RES=[[1,0,0],[1,1,1],[0,0,1],[1,1,0]];
const WHY=[
 ['Funktioniert, aber nur unter hohem Druck und hoher Temperatur. So entsteht PE-LD, z. B. für Folien.','Kein Substituent kann eine negative Ladung stabilisieren.','Kein Substituent kann eine positive Ladung stabilisieren. Das Carbenium-Ion wäre zu instabil.'],
 ['Der Benzolring stabilisiert das ungepaarte Elektron. So wird Polystyrol technisch hergestellt.','Der Benzolring verteilt auch eine negative Ladung über sein π-Elektronensystem.','Der Benzolring verteilt auch eine positive Ladung über sein π-Elektronensystem.'],
 ['Das Radikal reißt eher ein H-Atom von einer Methylgruppe ab, als sich zu addieren. Lange Ketten entstehen so nicht.','Methylgruppen schieben Elektronendichte zum C-Atom. Eine negative Ladung wird dadurch noch ungünstiger.','Zwei Methylgruppen stabilisieren das tertiäre Carbenium-Ion (+I-Effekt). So entsteht Polyisobuten.'],
 ['Möglich, wenn man die anionische Reaktion mit Säure unterdrückt. Für den Kleber spielt das keine Rolle.','Nitril- und Estergruppe ziehen Elektronen an und stabilisieren das Carbanion. Schon Spuren von Wasser starten die Reaktion.','Die elektronenziehenden Gruppen machen ein Kation am C-Atom sehr ungünstig.']];
let pultDone=false;
function pultBuild(){
 pultDone=false;let h='<div></div>'+STARTS.map(s=>'<div class="hd"><b>'+s[1]+'</b>'+s[0]+'</div>').join('');
 MONOS.forEach((m,r)=>{h+='<div class="mono"><b>'+m[0]+'</b><small>'+m[1]+'</small></div>';STARTS.forEach((s,c)=>{h+='<button type="button" class="cell" data-r="'+r+'" data-c="'+c+'" data-v="0" aria-label="'+m[0]+', '+s[0]+': noch keine Vermutung">?</button>'})});
 $('#pult').innerHTML=h;$('#pultFb').hidden=true;$('#pultRule').hidden=true;$('#pultGo').disabled=false;
}
$('#pult').addEventListener('click',e=>{
 const b=e.target.closest('.cell');if(!b)return;const r=+b.dataset.r,c=+b.dataset.c;
 if(pultDone){fb($('#pultFb'),'neu','<b>'+MONOS[r][0]+', '+STARTS[c][0]+':</b> '+WHY[r][c]);return}
 const v=(+b.dataset.v+1)%3;b.dataset.v=v;b.textContent=['?','✓','✗'][v];b.setAttribute('aria-label',MONOS[r][0]+', '+STARTS[c][0]+': '+['noch keine Vermutung','läuft','läuft nicht'][v]);
});
$('#pultGo').onclick=()=>{
 const cells=$$('#pult .cell');
 if(cells.some(b=>b.dataset.v==='0')){fb($('#pultFb'),'neu','Lege zuerst für jedes Feld eine Vermutung fest.');return}
 pultDone=true;$('#pultGo').disabled=true;let hit=0;
 cells.forEach((b,k)=>{setTimeout(()=>{const r=+b.dataset.r,c=+b.dataset.c,real=RES[r][c],guess=b.dataset.v==='1'?1:0,ok=real===guess;if(ok)hit++;
  b.classList.add(real?'r1':'r0',ok?'hit':'miss');b.innerHTML=(real?'✓':'✗')+'<small>'+(real?'läuft':'läuft nicht')+'</small>';
  if(k===cells.length-1){
   fb($('#pultFb'),hit>=10?'ok':'bad',hit+' von 12 Vermutungen stimmen. Grün umrandet: richtig vermutet, rot umrandet: falsch vermutet. Tippe ein Feld an, dann siehst du die Begründung.');
   $('#pultRule').hidden=false;
   $('#pultRule').innerHTML='<b>Die Regel dahinter:</b> Entscheidend ist, ob die Gruppen am C-Atom das aktive Kettenende stabilisieren. <b>Elektronenschiebende Gruppen</b> wie Methylgruppen stabilisieren ein Kation → kationische Polymerisation. <b>Elektronenziehende Gruppen</b> wie –CN oder –COOR stabilisieren ein Anion → anionische Polymerisation. Der <b>Benzolring</b> kann Ladungen und ungepaarte Elektronen über sein π-System verteilen und funktioniert darum mit allen drei Startern. Ethen hat keine stabilisierende Gruppe und polymerisiert nur radikalisch unter harten Bedingungen.';
   try{KO()&&KO().shake&&KO().shake(900)}catch(e){}
   ktell(hit>=10?'Der Reaktor läuft! Du hast die Monomere gut durchschaut.':'Der Reaktor hat gesprochen. Tippe die rot umrandeten Felder an und lies nach, warum.','interested',400);
  }},k*110)});
};
$('#pultReset').onclick=pultBuild;pultBuild();

/* ---------- Nylonseiltrick ---------- */
const RP={L:0,broken:false,drag:null,max:640};
function ropeDraw(){
 const naoh=$('#naoh').checked,L=RP.L,iy=178,vis=Math.min(L,148),top=iy-vis,wound=Math.max(0,L-148);
 const thick=naoh?3.2:Math.max(1,3.2-L/45);
 let s='<rect x="52" y="96" width="116" height="150" rx="8" fill="#f8fbff" stroke="#9fb3c2" stroke-width="2"/>'+
  '<rect x="54" y="'+iy+'" width="112" height="66" rx="0" fill="#d6ebfb"/><rect x="54" y="122" width="112" height="56" fill="#fbf3d2"/>'+
  '<path d="M54 '+iy+' H166" stroke="#d4c38a" stroke-width="2.5"/>'+
  '<text x="110" y="140" text-anchor="middle" font-size="9" fill="#7a6a2a">Dichlorid in Heptan</text><text x="110" y="222" text-anchor="middle" font-size="9" fill="#2a5a7a">Diamin in Wasser'+(naoh?' + NaOH':'')+'</text>';
 if(!RP.broken||L>0){
  if(wound>0){s+='<path d="M110 '+iy+' V40" stroke="#f3efe2" stroke-width="'+thick+'"/><path d="M110 '+iy+' V40" stroke="#c9bd94" stroke-width="'+(thick*.35)+'" opacity=".6"/>';
   const r=8+Math.min(18,wound/22);s+='<rect x="30" y="28" width="160" height="6" rx="3" fill="#9aa9b3"/><circle cx="110" cy="31" r="'+r+'" fill="#f3efe2" stroke="#c9bd94" stroke-width="1.5"/><circle cx="110" cy="31" r="'+(r*.55)+'" fill="none" stroke="#d9d0ad" stroke-width="1"/>'}
  else if(L>0){s+='<path d="M110 '+iy+' V'+top+'" stroke="#f3efe2" stroke-width="'+thick+'"/><path d="M110 '+iy+' V'+top+'" stroke="#c9bd94" stroke-width="'+(thick*.35)+'" opacity=".6"/>'}
 }
 if(wound<=0){const ty=RP.broken?top-18:top;s+='<g transform="translate(110 '+ty+')"><path d="M-3 0 L-9 -46 M3 0 L9 -46" stroke="#64748b" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-48" r="4" fill="#64748b"/></g>'}
 if(RP.broken)s+='<text x="110" y="'+(top+12)+'" text-anchor="middle" font-size="10" fill="#b83a3a" font-weight="700">gerissen</text>';
 $('#rope').innerHTML=s;$('#ropeTxt').textContent='Fadenlänge: '+Math.round(L*.25)+' cm';
}
function ropeReset(){RP.L=0;RP.broken=false;$('#ropeFb').hidden=true;ropeDraw()}
$('#ropeStage').addEventListener('pointerdown',e=>{RP.drag=e.clientY;try{$('#ropeStage').setPointerCapture(e.pointerId)}catch(_){}} );
$('#ropeStage').addEventListener('pointermove',e=>{
 if(RP.drag==null||RP.broken)return;const sc=270/$('#rope').getBoundingClientRect().height,dy=(RP.drag-e.clientY)*sc;RP.drag=e.clientY;if(dy<=0)return;
 const before=RP.L;RP.L=Math.min(RP.max,RP.L+dy);
 if(!$('#naoh').checked&&RP.L>110){RP.broken=true;fb($('#ropeFb'),'neu','Der Faden wird dünner und reißt. Ohne Natronlauge reagiert der abgespaltene Chlorwasserstoff mit dem Diamin zu einem Ammoniumsalz. Die protonierte Aminogruppe hat kein freies Elektronenpaar mehr und kann nicht mehr angreifen.');ktell('Oh, gerissen! Ohne Natronlauge bremst der Chlorwasserstoff die Reaktion aus.','oops')}
 if(before<40&&RP.L>=40)ktell('Jeder Zentimeter Faden enthält unvorstellbar viele Amidbindungen. Und bei jeder einzelnen wurde ein HCl-Molekül abgespalten.','excited');
 if(RP.L>=RP.max){fb($('#ropeFb'),'neu','Die Lösungen an der Grenzfläche sind verbraucht. '+Math.round(RP.max*.25)+' cm Nylonfaden!');kmatter('fiber','#f3efe2',.9)}
 ropeDraw();
});
['pointerup','pointercancel'].forEach(ev=>$('#ropeStage').addEventListener(ev,()=>{RP.drag=null}));
$('#ropeReset').onclick=ropeReset;$('#naoh').onchange=ropeReset;ropeDraw();

/* ---------- Polykondensation in 3D ---------- */
const PK={kind:'amid',t:0,rings:{},sel:new Set(),done:false};
const VK=VIEWS.pk;
VK.model=()=>{const m=pkModel(PK.kind,PK.t);for(const k in PK.rings)if(m.atoms[k])m.atoms[k].ring=PK.rings[k];PK.m=m;return m};
VK.fit=()=>[pkModel(PK.kind,0),pkModel(PK.kind,1)];
function pkNeed(mt){return PK.kind==='amid'?[[mt.hX,mt.hs],[mt.lv]]:[[mt.hX],[mt.lv],[mt.hw]]}
function pkReset(){VK.stop();PK.t=0;PK.rings={};PK.sel=new Set();PK.done=false;btns('pk',[]);expl('pk','');
 prompt('pk','Tippe alle Atome an, die bei der Verknüpfung gemeinsam als kleines Molekül abgespalten werden.');VK.draw()}
VK.onTap=i=>{
 if(PK.done||VK.busy())return;const need=pkNeed(PK.m.meta),grp=need.findIndex(g=>g.includes(i));
 if(grp<0){PK.rings[i]='bad';VK.draw();hint('pk',PK.kind==='amid'?'Abgespalten wird ein kleines anorganisches Molekül. Es entsteht aus einem Atom der Aminogruppe und einem Atom am Carbonyl-C-Atom.':'Es entsteht Wasser: aus der OH-Gruppe der Säure und einem Atom der OH-Gruppe des Alkohols.');return}
 for(const k in PK.rings)if(PK.rings[k]==='bad')delete PK.rings[k];
 hint('pk');PK.sel.add(grp);PK.rings[i]='sel';VK.draw();
 if(PK.sel.size<need.length){prompt('pk','Gut! '+(need.length-PK.sel.size===1?'Ein Atom fehlt noch.':'Es fehlen noch '+(need.length-PK.sel.size)+' Atome.'));return}
 PK.done=true;prompt('pk','');kreact('excited',PK.kind==='amid'?'H + Cl = HCl!':'H + OH = H₂O!');
 setTimeout(()=>{PK.rings={};VK.play(3400,t=>PK.t=t,()=>{
  expl('pk',PK.kind==='amid'?'<b>Polykondensation:</b> Das freie Elektronenpaar der Aminogruppe greift das Carbonyl-C-Atom an. Ein H-Atom der Aminogruppe und das Cl-Atom verlassen die Moleküle als <b>Chlorwasserstoff</b>. Es entsteht die <b>Amidgruppe</b> –CO–NH– (grün). Mit Adipinsäure statt des Dichlorids wird Wasser abgespalten. Weil beide Monomere zwei funktionelle Gruppen haben, kann die Kette an beiden Enden weiterwachsen.':
   '<b>Polykondensation:</b> Die OH-Gruppe des Alkohols reagiert mit der Carboxygruppe der Säure. <b>Wasser</b> wird abgespalten, es entsteht die <b>Estergruppe</b> –CO–O– (grün). So entsteht PET aus Ethandiol und Terephthalsäure. Weil beide Monomere zwei funktionelle Gruppen haben, wächst die Kette an beiden Enden weiter.');
  btns('pk',[['↺ Noch einmal',pkReset]]);
 })},400);
};
$$('[data-pk]').forEach(b=>b.onclick=()=>{PK.kind=b.dataset.pk;$$('[data-pk]').forEach(x=>x.setAttribute('aria-pressed',x===b));pkReset()});
pkReset();
/* Bilanz-Rätsel */
let bVal=0;const bOut=$('#bv');
$('#bm').onclick=()=>{bVal=Math.max(0,bVal-1);bOut.textContent=bVal};$('#bp').onclick=()=>{bVal=Math.min(60,bVal+1);bOut.textContent=bVal};
$('#bCheck').onclick=()=>{
 if(bVal===19){fb($('#bFb'),'ok','Richtig. 20 Monomere in einer Reihe haben 19 Verknüpfungen, und jede setzt ein HCl-Molekül frei. An den beiden Kettenenden bleiben eine Amino- und eine Säurechlorid-Gruppe übrig.');kreact('excited','Stark gerechnet!')}
 else if(bVal===20){fb($('#bFb'),'bad','Knapp daneben. Wie viele Verbindungsstellen haben drei Perlen auf einer Schnur? Und wie viele haben 20?');kreact('oops')}
 else fb($('#bFb'),'bad','Stell dir die Kette als 20 Perlen auf einer Schnur vor. Jede Verbindungsstelle zwischen zwei Perlen setzt ein HCl-Molekül frei.');
};

/* ---------- Polyaddition in 3D ---------- */
const PA={kind:'diol',t:0,rings:{},done:false};
const VA=VIEWS.pa;
VA.model=()=>{const m=paModel(PA.kind,PA.t);for(const k in PA.rings)if(m.atoms[k])m.atoms[k].ring=PA.rings[k];PA.m=m;return m};
VA.fit=()=>[paModel(PA.kind,0),paModel(PA.kind,1)];
function paReset(){
 VA.stop();PA.t=0;PA.rings={};PA.done=false;expl('pa','');btns('pa',[]);
 if(PA.kind==='diol')prompt('pa','Bei dieser Reaktion wechselt genau ein Atom seinen Platz. Tippe es an.');
 else{prompt('pa','Was passiert, wenn Wasser an die Isocyanatgruppe gerät? Spiele die Reaktion ab und beobachte.');btns('pa',[['▶ Abspielen',paWater,1]])}
 VA.draw();
}
function paWater(){btns('pa',[]);prompt('pa','');VA.play(4200,t=>PA.t=t,()=>{
 expl('pa','<b>Treibgas aus Wasser:</b> Das O-Atom des Wassers bindet an das C-Atom der Isocyanatgruppe. Beide H-Atome landen am N-Atom: Es entsteht eine <b>Aminogruppe</b>. C-Atom und die beiden O-Atome verlassen das Molekül als <b>Kohlenstoffdioxid</b>. Das CO₂-Gas bläht den Schaum auf. Die Aminogruppe reagiert mit weiteren Isocyanatgruppen und verknüpft die Ketten. Darum braucht Bauschaum aus der Dose Feuchtigkeit.');
 btns('pa',[['↺ Noch einmal',paReset]]);ktell('Blubb! Das CO₂ macht aus dem Kunststoff einen Schaum.','excited',300)})}
VA.onTap=i=>{
 if(PA.kind!=='diol'||PA.done||VA.busy())return;
 if(i!==PA.m.meta.h){PA.rings[i]='bad';VA.draw();hint('pa','Dieses Atom bleibt, wo es ist. Gesucht ist ein kleines Atom, das am Ende an einem anderen Atom sitzt als vorher.');return}
 hint('pa');PA.done=true;PA.rings={[i]:'sel'};prompt('pa','');VA.draw();kreact('excited',pick(OKS));
 setTimeout(()=>{PA.rings={};VA.play(3600,t=>PA.t=t,()=>{
  expl('pa','<b>Polyaddition:</b> Das O-Atom der OH-Gruppe bindet an das C-Atom der Isocyanatgruppe. Sein H-Atom wandert zum N-Atom. Es entsteht die <b>Urethangruppe</b> –NH–CO–O– (grün). Alle Atome beider Moleküle bleiben im Produkt: <b>Es wird nichts abgespalten</b>. Das ist der Unterschied zur Polykondensation.');
  btns('pa',[['↺ Noch einmal',paReset]]);})},400);
};
$$('[data-pa]').forEach(b=>b.onclick=()=>{PA.kind=b.dataset.pa;$$('[data-pa]').forEach(x=>x.setAttribute('aria-pressed',x===b));paReset()});
paReset();

/* ---------- Fugen-Füller ---------- */
const LV=[{n:'Fuge 1',V:10,w:44},{n:'Fuge 2',V:15,w:64},{n:'Fuge 3',V:6,w:28}];
let fl=0,fillNow=0,fAnim=0,fDone=[false,false,false],fTold=false;
function fLvlBuild(){$('#fLvl').innerHTML=LV.map((l,i)=>'<button type="button" data-l="'+i+'" aria-pressed="'+(i===fl)+'">'+l.n+(fDone[i]?' ✓':'')+'</button>').join('')}
function fDraw(f,wet){
 const L=LV[fl],x0=120-L.w/2,top=30,H=150,fh=Math.min(f,1)*H,over=Math.max(0,f-1)*H;
 const col=wet?'#ecc75a':'#f3df9b';
 let s='<rect x="0" y="0" width="240" height="200" fill="#eef1f0"/><rect x="8" y="'+top+'" width="'+(x0-8)+'" height="'+H+'" fill="#cfd5d3" stroke="#9aa5a1"/><rect x="'+(x0+L.w)+'" y="'+top+'" width="'+(232-x0-L.w)+'" height="'+H+'" fill="#c9965c" stroke="#8a5f2f"/>'+
  '<text x="'+((x0+8)/2+4)+'" y="'+(top+H+14)+'" text-anchor="middle" font-size="9" fill="#5b6b66">Mauer</text><text x="'+((x0+L.w+232)/2)+'" y="'+(top+H+14)+'" text-anchor="middle" font-size="9" fill="#5b6b66">Türrahmen</text>'+
  '<rect x="'+x0+'" y="'+top+'" width="'+L.w+'" height="'+H+'" fill="#fafafa" stroke="#b9c2bf" stroke-dasharray="3 3"/>';
 if(f>0){
  s+='<rect x="'+x0+'" y="'+(top+H-fh)+'" width="'+L.w+'" height="'+fh+'" fill="'+col+'"/>';
  for(let k=0;k<Math.floor(fh/7);k++)for(let j=0;j<Math.floor(L.w/9);j++){s+='<circle cx="'+(x0+5+j*9+(k%2)*4)+'" cy="'+(top+H-4-k*7)+'" r="'+(wet?1.6:2.6)+'" fill="#fff" opacity=".55"/>'}
  if(over>0){const ow=L.w+Math.min(40,over*.7);s+='<ellipse cx="120" cy="'+top+'" rx="'+(ow/2)+'" ry="'+Math.min(40,over*.55+4)+'" fill="'+col+'"/>'}
 }
 $('#fuge').innerHTML=s;
}
$('#fLvl').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;fl=+b.dataset.l;fLvlBuild();$('#fFb').hidden=true;fDraw(0,false)});
$('#fSec').oninput=()=>{$('#fSecTxt').textContent=(+$('#fSec').value).toFixed(1).replace('.',',')+' s'};
$('#fGo').onclick=()=>{
 cancelAnimationFrame(fAnim);const sec=+$('#fSec').value,wet=$('#fWet').checked,L=LV[fl],f=sec*2*(wet?2.5:1.6)/L.V;
 let t0=0;$('#fGo').disabled=true;$('#fFb').hidden=true;
 const tick=now=>{if(!t0)t0=now;const t=REDUCED?1:Math.min(1,(now-t0)/2200);fDraw(f*smooth(t),wet);if(t<1){fAnim=requestAnimationFrame(tick);return}
  $('#fGo').disabled=false;const pc=Math.round(f*100);
  if(!wet)fb($('#fFb'),'bad','Ohne Wasser fehlt die Reaktion, die CO₂ und Vernetzung liefert. Der Schaum wächst kaum ('+pc+' %) und bleibt lange weich. Feuchte die Fuge an.');
  else if(f<.95)fb($('#fFb'),'bad','Die Fuge ist nur zu '+pc+' % gefüllt. Es bleiben Lücken, durch die es zieht. Rechne nach: Die Fuge fasst '+L.V+' Volumeneinheiten.');
  else if(f>1.15)fb($('#fFb'),'bad','Der Schaum quillt heraus ('+pc+' %). Den Überstand musst du später abschneiden. Rechne nach: Die Fuge fasst '+L.V+' Volumeneinheiten.');
  else{fb($('#fFb'),'ok','Perfekt gefüllt ('+pc+' %). '+L.n+' ist geschafft!');fDone[fl]=true;fLvlBuild();
   if(!fTold&&fDone.every(Boolean)){fTold=true;kmatter('rise','#ecc75a',.92);ktell('Alle Fugen dicht! Und ich bin jetzt voller Polyurethan-Schaum.','excited')}else kreact('excited',pick(OKS))}
 };fAnim=requestAnimationFrame(tick);
};
fLvlBuild();fDraw(0,false);

/* ---------- Detektiv ---------- */
const DT={ci:0,found:false,solved:[false,false,false,false,false],rings:{}};
const VD=VIEWS.det;
VD.model=()=>{const m=backbone(CASES[DT.ci].spec);for(const k in DT.rings)if(m.atoms[k])m.atoms[k].ring=DT.rings[k];DT.m=m;return m};
function detLoad(i){
 DT.ci=i;DT.found=false;DT.rings={};const C=CASES[i];
 $('#detTitle').textContent='Fall '+(i+1)+' von '+CASES.length+': unbekannter Kunststoff';
 $('#detDots').innerHTML=CASES.map((c,k)=>'<i class="'+(DT.solved[k]?'on':'')+(k===i?' cur':'')+'"></i>').join('');
 $$('.stamp').forEach(b=>b.disabled=true);$('#detFb').hidden=true;$('#detNext').hidden=true;
 prompt('det','Schritt 1: Tippe ein Atom der Gruppe an, die zwei Monomere verknüpft. Gibt es keine, nimm den Knopf darunter.');
 btns('det',[['Nur C–C-Bindungen in der Kette',detNone]]);VD.reset();
}
function detFound(){DT.found=true;$$('.stamp').forEach(b=>b.disabled=false);prompt('det','Schritt 2: Welcher Reaktionstyp hat diese Kette erzeugt? Stemple unten.');btns('det',[])}
function detNone(){
 if(DT.found)return;const C=CASES[DT.ci];
 if(C.type==='pm'){hint('det');kreact('excited',pick(OKS));detFound()}
 else hint('det','Schau noch einmal genau hin: In dieser Kette gibt es Atome, die keine C-Atome sind.');
}
VD.onTap=i=>{
 if(DT.found)return;const C=CASES[DT.ci],link=DT.m.meta.link;
 if(C.type!=='pm'&&link.includes(i)){hint('det');link.forEach(k=>DT.rings[k]='ok');for(const k in DT.rings)if(DT.rings[k]==='bad')delete DT.rings[k];VD.draw();kreact('excited',pick(OKS));detFound()}
 else{DT.rings[i]='bad';VD.draw();hint('det',C.type==='pm'?'Das ist ein Teil der Kohlenwasserstoffkette. Gibt es hier überhaupt eine besondere Verknüpfungsgruppe?':'Das gehört zur Kohlenwasserstoffkette. Suche Atome, die weder C noch H sind, und ihre direkten Nachbarn.')}
};
$$('.stamp').forEach(b=>b.onclick=()=>{
 const C=CASES[DT.ci],s=b.dataset.s;
 if(s===C.type){DT.solved[DT.ci]=true;fb($('#detFb'),'ok','Das war <b>'+C.name+'</b> ('+C.use+'). '+C.ok);$$('.stamp').forEach(x=>x.disabled=true);
  $('#detDots').innerHTML=CASES.map((c,k)=>'<i class="'+(DT.solved[k]?'on':'')+(k===DT.ci?' cur':'')+'"></i>').join('');
  if(DT.solved.every(Boolean)){ktell('Alle fünf Fälle gelöst! Du erkennst jetzt an der Kette, wie ein Kunststoff hergestellt wurde.','excited')}else kreact('excited',pick(OKS));
  $('#detNext').hidden=false;$('#detNext').textContent=DT.solved.every(Boolean)?'↺ Von vorn':'Nächster Fall →'}
 else{let h;
  if(C.type==='pm')h='In dieser Kette gibt es keine funktionelle Gruppe als Verknüpfung, nur C–C-Bindungen.';
  else if(s==='pm')h='Bei einer Polymerisation entstünde eine reine C–C-Kette. Hier verknüpft aber eine funktionelle Gruppe die Monomere.';
  else if(C.type==='pa')h='Wurde hier etwas abgespalten? In der Urethangruppe sind alle Atome beider Monomere noch vorhanden. Nur ein H-Atom hat den Platz gewechselt.';
  else h='Hier fehlt etwas: Aus der Säuregruppe und der Amino- bzw. Alkoholgruppe ist ein kleines Molekül abgespalten worden.';
  fb($('#detFb'),'bad',h);kreact('oops')}
});
$('#detNext').onclick=()=>{if(DT.solved.every(Boolean)){DT.solved=DT.solved.map(()=>false)}const nx=DT.solved.findIndex((v,k)=>!v&&k>DT.ci);detLoad(nx>=0?nx:Math.max(0,DT.solved.findIndex(v=>!v)))};
detLoad(0);

/* ---------- Start: Produkte ---------- */
const PROD=[['📦','Styropor','Polystyrol aus Styrol','rad'],['💧','Sekundenkleber','Polycyanacrylat','an'],['🚲','Kaugummi & Fahrradschlauch','Polyisobuten','kat'],['🧵','Nylon','Polyamid aus Diamin und Dicarbonsäure','pk'],['🧽','Bauschaum','Polyurethan aus Diisocyanat und Diol','pa']];
$('#prodGrid').innerHTML=PROD.map(p=>'<button type="button" data-go="'+p[3]+'"><span class="em">'+p[0]+'</span><b>'+p[1]+'</b><small>'+p[2]+'</small></button>').join('');
$('#prodGrid').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)showTab(b.dataset.go,true)});

/* ---------- Reiter ---------- */
const HELLO={rad:'Hier stellst du Polystyrol her. Wenn alles klappt, entsteht es am Ende in mir!',an:'Sekundenkleber! Mach zuerst den Klebetest. Ich halte mich von den Tropfen lieber fern.',kat:'Jetzt arbeitet ein positiv geladenes Kettenende. Achte auf die Methylgruppen.',pult:'Lege erst alle Vermutungen fest. Dann zeigt der Reaktor, was wirklich passiert.',pk:'Den Nylonseiltrick finde ich jedes Mal faszinierend. Zieh mal!',pa:'Bauschaum! Achte darauf, was bei der Polyaddition mit den Atomen passiert.',det:'Fünf unbekannte Kunststoffe warten auf dich. Dreh die Ketten und such die Verknüpfung.'};
const seen={};let CUR='start';
function showTab(id,scroll){
 Object.values(VIEWS).forEach(v=>v.stop());CUR=id;
 $$('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===id));
 $$('section.tab').forEach(s=>s.hidden=s.id!=='tab-'+id);
 requestAnimationFrame(()=>{if(VIEWS[id])VIEWS[id].draw()});
 if(!seen[id]&&HELLO[id]){seen[id]=1;ktell(HELLO[id],'interested',400)}
 if(scroll)$('.tabs').scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'});
}
$$('.tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
window.addEventListener('resize',()=>{if(VIEWS[CUR])VIEWS[CUR].draw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)Object.values(VIEWS).forEach(v=>v.stop())});
/* Kolbi-Hilfe beim Antippen */
window.KWHelp={
 tap(){const p=$('#pr-'+CUR);const t=p&&p.textContent;return {text:t?'Dein Auftrag gerade: '+t:'Wähle oben eine Station. Die Modelle kannst du mit dem Finger drehen, Atome wählst du durch kurzes Antippen.',tip:'Ziehen dreht das Modell, kurzes Antippen wählt ein Atom. Unter jedem Modell schaltest du zwischen 3D-Modell und Lewis-Formel um.'}},
 idle(){return {text:pick(['Kommst du gut voran?','Hängst du irgendwo fest? Ich helfe gern.','Alles klar bei dir?']),tip:'Tippe mich an, dann sage ich dir, was gerade zu tun ist.'}}
};

/* ---------- Kolbis Sprechblase darf kein Modell verdecken ---------- */
(function(){
 let t=0;const watch=()=>{const b=document.getElementById('kolbi-bubble');if(!b){setTimeout(watch,500);return}
  new MutationObserver(()=>{clearTimeout(t);if(!b.classList.contains('show'))return;const n=(b.textContent||'').length;t=setTimeout(()=>{try{KO().hush()}catch(_){}},Math.min(11000,2600+n*55))}).observe(b,{attributes:true,attributeFilter:['class']})};
 watch();
 document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('canvas, .viewer, .stage'))try{KO()&&KO().hush()}catch(_){}},true);
})();
