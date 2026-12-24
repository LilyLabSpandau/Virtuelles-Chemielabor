/* Kunststoff-Werkstatt: Molekülmodelle */
'use strict';
/* ---------- Kettenpolymerisation (radikalisch, anionisch, kationisch) ----------
   o: {sub:[X,Y] am zweiten C-Atom, init:'RO'|'HO'|'H', mk:'•'|'−'|'+', n: fertige Einheiten,
       inc: neues Monomer unterwegs, term: zweites Radikal zum Abbruch, noMk, hideNew} */
/* Ebene des Benzolrings an der Kette: schräg zur Kettenachse, damit er im Bild als Sechseck erkennbar ist */
const RING=d=>V3.nrm(V3.add(V3.cross(d,[1,0,0]),[.3,0,0]));
function buildChain(o,att){
 const M=new MB(),mt=M.meta,units=o.n+(o.inc?1:0);
 if(o.init==='RO'){mt.ini=M.at('O',zpos(-1));const R=M.at('R',zpos(-2));M.bd(mt.ini,R)}
 else if(o.init==='HO'){mt.ini=M.at('O',zpos(-1));const h=M.at('H',V3.add(zpos(-1),V3.mul(V3.nrm(V3.sub(zpos(-2),zpos(-1))),.96)));M.bd(mt.ini,h)}
 mt.C=[];
 for(let u=0;u<units;u++){
  const inc=o.inc&&u===o.n,park=inc&&!att,ia=2*u,ib=2*u+1,zs=(u%2&&o.sub[1]!=='Ph')?-1:1;
  let Ca,Cb,dA,dB,qA,qB;
  if(!park){Ca=zpos(ia);Cb=zpos(ib);dA=tetDirs(ia);dB=tetDirs(ib,zs);qA=dA.map(d=>V3.cross(d,[1,0,0]));qB=dB.map(d=>RING(d))}
  else{const c=V3.add(V3.mul(V3.add(zpos(ia),zpos(ib)),.5),[1.5,3.1,1.1]);Ca=V3.add(c,[-.67,0,0]);Cb=V3.add(c,[.67,0,0]);
   dA=[[-.5,.866,0],[-.5,-.866,0]];dB=[[.5,.866*zs,0],[.5,-.866*zs,0]];qA=dA.map(d=>V3.cross(d,[0,0,1]));qB=dB.map(d=>V3.cross(d,[0,0,1]))}
  const a=M.at('C',Ca),b=M.at('C',Cb);mt.C.push([a,b]);
  const cc=M.bd(a,b);if(inc){mt.incCC=cc;mt.inA=a;mt.inB=b}
  M.grp('H',a,dA[0],qA[0]);M.grp('H',a,dA[1],qA[1]);
  M.grp(o.sub[0],b,dB[0],qB[0]);M.grp(o.sub[1],b,dB[1],qB[1]);
  const prev=u>0?mt.C[u-1][1]:(o.init==='H'?null:mt.ini);
  if(prev!=null){const l=M.bd(prev,a);if(inc)mt.link=l}
 }
 if(o.init==='H'){
  const first=mt.C.length?mt.C[0][0]:null,free=V3.add(zpos(-1),[-.3,.9,0]);
  const bonded=first!=null&&!(o.inc&&o.n===0&&!att);
  mt.ini=M.at('H',bonded?V3.add(M.atoms[first].p,V3.mul(V3.nrm(V3.sub(zpos(-1),zpos(0))),1.09)):free);
  if(first!=null){const l=M.bd(first,mt.ini);if(o.inc&&o.n===0)mt.link=l}
 }
 if(o.term){
  const e=mt.C[units-1][1],i=2*units;let Op,Rp;
  if(att){Op=zpos(i);Rp=zpos(i+1)}else{Op=V3.add(zpos(i),[1.4,2.6,.9]);Rp=V3.add(Op,[1.35,.55,0])}
  // Abbruch: o.tx = 'RO' (Radikal R–O•), 'H' (Proton H⁺) oder 'OH' (Hydroxid-Ion OH⁻)
  const tx=o.tx||'RO',ep=M.atoms[e].p;
  if(tx==='H'){const dir=V3.nrm(V3.sub(Op,ep));mt.tO=M.at('H',att?V3.add(ep,V3.mul(dir,1.09)):Op)}
  else{mt.tO=M.at('O',Op);if(tx==='OH'){const dir=att?V3.nrm(V3.sub(zpos(i+1),zpos(i))):[.8,.6,0];M.bd(mt.tO,M.at('H',V3.add(Op,V3.mul(dir,.96))))}else{const R=M.at('R',Rp);M.bd(mt.tO,R)}}
  mt.link=M.bd(e,mt.tO);
 }
 mt.end=units>0?mt.C[units-1][1]:mt.ini;
 mt.oldEnd=o.n>0?mt.C[o.n-1][1]:mt.ini;
 return M;
}
function chainModel(o,t){
 const B=buildChain(o,true),mt=B.meta;
 if(o.inc||o.term){
  const A=buildChain(o,false),mv=ramp(t,.05,.8),lk=ramp(t,.55,.85);
  B.atoms.forEach((a,i)=>{a.p=V3.lerp(A.atoms[i].p,a.p,mv)});
  B.bonds[mt.link].al=lk;
  if(o.inc)B.bonds[mt.incCC].d=1-ramp(t,.4,.85);
  B.atoms[mt.oldEnd].mk=o.mk;B.atoms[mt.oldEnd].mkAl=1-lk;
  if(o.inc&&!o.hideNew){B.atoms[mt.end].mk=o.mk;B.atoms[mt.end].mkAl=lk}
  if(o.term){B.atoms[mt.tO].mk={H:'+',OH:'−'}[o.tx]||'•';B.atoms[mt.tO].mkAl=1-lk}
 }else if(!o.noMk)B.atoms[mt.end].mk=o.mk;
 return B;
}
/* Initiator R–O–O–R zerfällt homolytisch */
function peroxModel(t){
 const M=new MB(),sp=1.1*ramp(t,.15,.7);
 const o1=M.at('O',[-.74-sp,0,0]),o2=M.at('O',[.74+sp,0,0]),r1=M.at('R',[-2.05-sp,.6,0]),r2=M.at('R',[2.05+sp,-.6,0]);
 M.bd(r1,o1);M.bd(o2,r2);M.bd(o1,o2,{al:1-ramp(t,.15,.45)});
 if(t>0){M.atoms[o1].mk=M.atoms[o2].mk='•';M.atoms[o1].mkAl=M.atoms[o2].mkAl=ramp(t,.3,.55)}
 return M;
}
/* ---------- Polykondensation: Amid (HCl) bzw. Ester (H2O) ---------- */
function pkBuild(kind,att){
 const M=new MB(),mt=M.meta;mt.leave=[];
 const L=[-.2,3.3,1.9];
 const s0=M.at(null,zpos(-4)),c3=M.at('C',zpos(-3)),c2=M.at('C',zpos(-2)),x=M.at(kind==='amid'?'N':'O',zpos(-1));
 M.bd(s0,c3,{al:.45});M.bd(c3,c2);M.bd(c2,x);
 tetDirs(-3).forEach(d=>M.grp('H',c3,d,[1,0,0]));tetDirs(-2).forEach(d=>M.grp('H',c2,d,[1,0,0]));
 const pX=zpos(-1);
 if(kind==='amid'){const hs=M.at('H',att?V3.add(pX,[0,-1.01,0]):V3.add(pX,[0,-.583,-.824]));M.bd(x,hs);mt.hs=hs}
 // H, das die linke Seite abgibt
 const hx=M.at('H',att?(kind==='amid'?V3.add(L,[-.64,0,0]):V3.add(L,[-.76,.59,0])):V3.add(pX,kind==='amid'?[0,-.583,.824]:[0,-.555,.785]));
 mt.hX=hx;mt.leave.push(hx);mt.bXH=M.bd(x,hx);
 // rechte Seite: Säurechlorid bzw. Säure
 const off=att?[0,0,0]:[1.7,1.5,.7],sh=p=>V3.add(p,off);
 const c0=M.at('C',sh(zpos(0))),o0=M.at('O',sh(V3.add(zpos(0),[0,1.22,0]))),c1=M.at('C',sh(zpos(1))),c2r=M.at('C',sh(zpos(2))),s1=M.at(null,sh(zpos(3)));
 mt.c0=c0;mt.link=M.bd(x,c0);M.bd(c0,o0,{d:1});M.bd(c0,c1);M.bd(c1,c2r);M.bd(c2r,s1,{al:.45});
 tetDirs(1).forEach(d=>M.grp('H',c1,d,[1,0,0]));
 tetDirs(2).forEach(d=>M.grp('H',c2r,d,[1,0,0]));
 const dirL=V3.nrm(V3.sub(zpos(-1),zpos(0)));
 if(kind==='amid'){
  const cl=M.at('Cl',att?V3.add(L,[.64,0,0]):sh(V3.add(zpos(0),V3.mul(dirL,1.77))));mt.leave.push(cl);mt.lv=cl;mt.bC=M.bd(c0,cl);mt.form=[M.bd(hx,cl)];
 }else{
  const ow=M.at('O',att?L:sh(V3.add(zpos(0),V3.mul(dirL,1.34))));
  const hw=M.at('H',att?V3.add(L,[.76,.59,0]):V3.add(M.atoms[ow].p,V3.mul(V3.nrm([-.2,-.75,.65]),.96)));
  mt.leave.push(ow,hw);mt.lv=ow;mt.hw=hw;mt.bC=M.bd(c0,ow);M.bd(ow,hw);mt.form=[M.bd(hx,ow)];
 }
 return M;
}
function pkModel(kind,t){
 const A=pkBuild(kind,false),B=pkBuild(kind,true),mt=B.meta,mv=ramp(t,0,.45),lv=ramp(t,.4,.85),dep=ramp(t,.75,1);
 B.atoms.forEach((a,i)=>{
  if(mt.leave.includes(i)){a.p=V3.add(V3.lerp(A.atoms[i].p,a.p,lv),[0,1.3*dep,0])}
  else a.p=V3.lerp(A.atoms[i].p,a.p,mv);
 });
 B.bonds[mt.link].al=ramp(t,.3,.5);B.bonds[mt.bXH].al=1-ramp(t,.38,.55);B.bonds[mt.bC].al=1-ramp(t,.38,.55);
 mt.form.forEach(b=>B.bonds[b].al=ramp(t,.6,.78));
 if(t>.9){B.bonds[mt.link].hl=true}
 return B;
}
/* ---------- Polyaddition: Isocyanat + Alkohol bzw. + Wasser ---------- */
function paModel(kind,t){
 const M=new MB(),mt=M.meta;
 const s0=M.at(null,zpos(-4)),c3=M.at('C',zpos(-3)),c2=M.at('C',zpos(-2)),n=M.at('N',zpos(-1));
 M.bd(s0,c3,{al:.45});M.bd(c3,c2);M.bd(c2,n);
 tetDirs(-3).forEach(d=>M.grp('H',c3,d,[1,0,0]));tetDirs(-2).forEach(d=>M.grp('H',c2,d,[1,0,0]));
 const u=V3.nrm(V3.sub(zpos(0),zpos(-1))),C0r=V3.add(zpos(-1),V3.mul(u,1.21)),Ocr=V3.add(C0r,V3.mul(u,1.17));
 if(kind==='diol'){
  const mv=ramp(t,0,.4),hm=ramp(t,.35,.75),bd=ramp(t,.35,.6);
  const C0=V3.lerp(C0r,zpos(0),mv),Oc=V3.lerp(Ocr,V3.add(zpos(0),[0,1.22,0]),ramp(t,.3,.75));
  const off=V3.mul([1.5,-2.0,.9],1-mv),sh=p=>V3.add(p,off);
  const c0=M.at('C',C0),oc=M.at('O',Oc);mt.c0=c0;
  const o1=M.at('O',sh(zpos(1))),c4=M.at('C',sh(zpos(2))),c5=M.at('C',sh(zpos(3))),s1=M.at(null,sh(zpos(4)));
  const hStart=sh(V3.add(zpos(1),V3.mul(V3.nrm([-.75,-.45,.5]),.96))),hEnd=V3.add(zpos(-1),[0,-1.01,0]);
  const mid=V3.add(V3.lerp(hStart,hEnd,.5),[0,-.6,.6]);
  const hp=hm<.5?V3.lerp(hStart,mid,hm*2):V3.lerp(mid,hEnd,(hm-.5)*2);
  const h=M.at('H',hp);mt.h=h;mt.o1=o1;
  M.bd(n,c0,{d:1-bd});M.bd(c0,oc,{d:1});mt.link=M.bd(c0,o1,{al:bd,hl:t>.9});
  M.bd(o1,h,{al:1-ramp(t,.4,.6)});M.bd(n,h,{al:ramp(t,.6,.78)});
  M.bd(o1,c4);M.bd(c4,c5);M.bd(c5,s1,{al:.45});
  tetDirs(2).forEach(d=>M.grp('H',c4,d,[1,0,0]));
  tetDirs(3).forEach(d=>M.grp('H',c5,d,[1,0,0]));
 }else{
  const mv=ramp(t,0,.35),hm=ramp(t,.35,.65),go=ramp(t,.65,1),L=[.6,3.4,1.2];
  const Ow0=V3.add(zpos(0),[.4,-2.1,1.0]),OwMid=V3.add(C0r,[.35,-1.15,.2]);
  const Ow=V3.lerp(V3.lerp(V3.add(Ow0,[1.2,-1.2,.4]),OwMid,mv),V3.add(L,[1.16,0,0]),go);
  const C0=V3.lerp(C0r,L,go),Oc=V3.lerp(Ocr,V3.add(L,[-1.16,0,0]),go);
  const c0=M.at('C',C0),oc=M.at('O',Oc),ow=M.at('O',Ow);mt.co2=[c0,oc,ow];
  const nh=tetDirs(-1).map(d=>V3.add(zpos(-1),V3.mul(d,1.01)));
  const h1s=V3.add(Ow,[.75,.55,.2]),h2s=V3.add(Ow,[-.2,-.7,.62]);
  const hA=M.at('H',hm>0?V3.lerp(V3.add(V3.lerp(V3.add(Ow0,[1.2,-1.2,.4]),OwMid,mv),[.75,.55,.2]),nh[0],hm):h1s);
  const hB=M.at('H',hm>0?V3.lerp(V3.add(V3.lerp(V3.add(Ow0,[1.2,-1.2,.4]),OwMid,mv),[-.2,-.7,.62]),nh[1],hm):h2s);
  M.bd(n,c0,{d:1-ramp(t,.4,.6),al:1-ramp(t,.6,.72)});M.bd(c0,oc,{d:1});M.bd(c0,ow,{al:ramp(t,.38,.55),d:ramp(t,.55,.7)});
  M.bd(ow,hA,{al:1-ramp(t,.4,.55)});M.bd(ow,hB,{al:1-ramp(t,.4,.55)});M.bd(n,hA,{al:ramp(t,.55,.7)});M.bd(n,hB,{al:ramp(t,.55,.7)});
 }
 return M;
}
/* ---------- Detektiv: Kettenausschnitte ---------- */
function backbone(spec){
 const M=new MB(),idx=[],link=[];
 spec.forEach((s,i)=>{idx.push(M.at(s[0],zpos(i)));if(i>0)M.bd(idx[i-1],idx[i])});
 const a0=M.at(null,zpos(-1)),a1=M.at(null,zpos(spec.length));M.bd(a0,idx[0],{al:.45});M.bd(idx[idx.length-1],a1,{al:.45});
 spec.forEach((s,i)=>{
  const a=idx[i],sub=s[1],o=zout(i),L=s[2]==='L',got=[];
  if(sub==='H2')tetDirs(i).forEach(d=>got.push(M.grp('H',a,d,[1,0,0]).x));
  else if(sub==='Me2')tetDirs(i).forEach(d=>M.grp('CH3',a,d,[1,0,0]));
  else if(sub==='HPh+'||sub==='HPh-'){const ds=tetDirs(i,sub==='HPh+'?1:-1);M.grp('Ph',a,ds[0],RING(ds[0]));M.grp('H',a,ds[1],[1,0,0])}
  else if(sub==='Hp'){const h=M.at('H',V3.add(zpos(i),[0,1.01*o,0]));M.bd(a,h);got.push(h)}
  else if(sub==='Op'){const x=M.at('O',V3.add(zpos(i),[0,1.22*o,0]));M.bd(a,x,{d:1});got.push(x)}
  if(L){link.push(a);got.forEach(g=>link.push(g))}
 });
 M.meta.link=link;return M;
}
const CASES=[
 {name:'Nylon-6,6',use:'Strumpfhosen, Seile, Zahnbürsten',type:'pk',spec:[['C','H2'],['C','H2'],['C','Op','L'],['N','Hp','L'],['C','H2'],['C','H2'],['C','H2'],['C','H2']],
  ok:'Die Amidgruppe –CO–NH– verknüpft ein Diamin mit einer Dicarbonsäure. Bei jeder Verknüpfung wurde Wasser (bzw. HCl beim Säurechlorid) abgespalten.'},
 {name:'Polystyrol',use:'Joghurtbecher, Styropor',type:'pm',spec:[['C','H2'],['C','HPh+'],['C','H2'],['C','HPh+'],['C','H2'],['C','HPh+']],
  ok:'Die Kette besteht nur aus C–C-Bindungen. Der Benzolring hängt seitlich an. Styrol-Moleküle wurden über ihre C=C-Doppelbindung verknüpft.'},
 {name:'Polyurethan',use:'Bauschaum, Matratzen, Schuhsohlen',type:'pa',spec:[['C','H2'],['C','H2'],['N','Hp','L'],['C','Op','L'],['O','','L'],['C','H2'],['C','H2']],
  ok:'Die Urethangruppe –NH–CO–O– verknüpft Diisocyanat und Diol. Das H-Atom der OH-Gruppe ist zum N-Atom gewandert. Abgespalten wurde nichts.'},
 {name:'Ein Polyester',use:'z. B. PET in Flaschen und Fleece-Pullis',type:'pk',spec:[['C','H2'],['C','H2'],['O','','L'],['C','Op','L'],['C','H2'],['C','H2'],['C','H2']],
  ok:'Die Estergruppe –CO–O– verknüpft ein Diol mit einer Dicarbonsäure. Bei jeder Verknüpfung wurde Wasser abgespalten. Bei PET ist die Säure Terephthalsäure mit einem Benzolring.'},
 {name:'Polyisobuten',use:'Kaugummi-Grundmasse, Fahrradschläuche',type:'pm',spec:[['C','H2'],['C','Me2'],['C','H2'],['C','Me2'],['C','H2'],['C','Me2']],
  ok:'Nur C–C-Bindungen in der Kette, an jedem zweiten C-Atom zwei Methylgruppen: Isobuten-Moleküle wurden über ihre Doppelbindung verknüpft.'}
];
