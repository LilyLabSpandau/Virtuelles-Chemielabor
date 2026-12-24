/* Kunststoff-Werkstatt: 3D-Kugel-Stab-Modelle (gleiche Darstellung wie „Elektrophile Addition“), Antippen von Atomen, Bausteine für Moleküle */
'use strict';
const V3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ramp=(t,a,b)=>smooth((t-a)/(b-a));
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const EL={
 C:{r:.38,light:'#b3c5c8',mid:'#546872',dark:'#1a292f'},
 H:{r:.24,light:'#ffffff',mid:'#e6eee8',dark:'#849c91'},
 O:{r:.36,light:'#ffb9ad',mid:'#d9473a',dark:'#7a1d15'},
 N:{r:.37,light:'#bfd0fb',mid:'#3d63d6',dark:'#172f78'},
 Cl:{r:.44,light:'#d4f2c4',mid:'#4fa36a',dark:'#1d4f31'},
 R:{r:.52,light:'#eadcff',mid:'#8b5cf6',dark:'#3f1d7a'}
};
/* Molekül-Baukasten. Gruppen werden an ein Atom gehängt: Richtung d, Ebene über q (für Ringe und planare Gruppen). */
class MB{
 constructor(){this.atoms=[];this.bonds=[];this.meta={}}
 at(e,p,o){this.atoms.push(Object.assign({e,p},o||{}));return this.atoms.length-1}
 bd(a,b,o){this.bonds.push(Object.assign({a,b,al:1,d:0,t:0},o||{}));return this.bonds.length-1}
 grp(type,ai,d,q){
  const O=this.atoms[ai].p;d=V3.nrm(d);q=V3.nrm(V3.sub(q,V3.mul(d,d[0]*q[0]+d[1]*q[1]+d[2]*q[2])));const w=V3.cross(d,q);
  const P=(b,l,v)=>V3.add(b,V3.mul(v,l));
  const tet=(dd,f)=>{f*=Math.PI/180;return V3.nrm(V3.add(V3.mul(dd,.334),V3.add(V3.mul(q,.943*Math.cos(f)),V3.mul(w,.943*Math.sin(f)))))};
  const r={};
  if(type==='H'||type==='Cl'){r.x=this.at(type,P(O,type==='H'?1.09:1.77,d));this.bd(ai,r.x)}
  else if(type==='CH3'){r.c=this.at('C',P(O,1.54,d));this.bd(ai,r.c);const c=this.atoms[r.c].p;r.h=[0,120,240].map(f=>{const h=this.at('H',P(c,1.09,tet(d,f+60)));this.bd(r.c,h);return h})}
  else if(type==='Ph'){
   const ip=P(O,1.50,d),ce=P(ip,1.40,d);r.ring=[];
   for(let k=0;k<6;k++){const th=k*Math.PI/3;r.ring.push(this.at('C',V3.add(ce,V3.add(V3.mul(d,-1.40*Math.cos(th)),V3.mul(q,1.40*Math.sin(th))))))}
   this.bd(ai,r.ring[0]);for(let k=0;k<6;k++)this.bd(r.ring[k],r.ring[(k+1)%6],{d:k%2?0:1});
   for(let k=1;k<6;k++){const p=this.atoms[r.ring[k]].p,h=this.at('H',P(p,1.09,V3.nrm(V3.sub(p,ce))));this.bd(r.ring[k],h)}
  }
  else if(type==='CN'){r.c=this.at('C',P(O,1.47,d));r.n=this.at('N',P(this.atoms[r.c].p,1.16,d));this.bd(ai,r.c);this.bd(r.c,r.n,{t:1})}
  else if(type==='COOCH3'){
   r.c=this.at('C',P(O,1.50,d));const c=this.atoms[r.c].p;this.bd(ai,r.c);
   r.o1=this.at('O',P(c,1.22,V3.nrm(V3.add(V3.mul(d,.5),V3.mul(q,.866)))));this.bd(r.c,r.o1,{d:1});
   r.o2=this.at('O',P(c,1.34,V3.nrm(V3.add(V3.mul(d,.5),V3.mul(q,-.866)))));this.bd(r.c,r.o2);
   this.grp('CH3',r.o2,d,q);
  }
  return r;
 }
}
/* Zickzack-Rückgrat: Position und Außenrichtung des i-ten Kettenatoms (auch negative i) */
const DX=1.258,AMP=.445;
const par=i=>((i%2)+2)%2;
const zpos=i=>[i*DX,par(i)?-AMP:AMP,0];
const zout=i=>par(i)?-1:1;
const tetDirs=(i,zs)=>{const s=zout(i);zs=zs||1;return [[0,.577*s,.816*zs],[0,.577*s,-.816*zs]]};

/* Darstellung */
class MolView{
 constructor(cv,o){
  o=o||{};this.cv=cv;this.cx=cv.getContext('2d');this.model=o.model||(()=>({atoms:[],bonds:[]}));this.fit=o.fit||(()=>[]);
  this.y0=o.yaw||0;this.p0=o.pitch==null?.5:o.pitch;this.yaw=this.y0;this.pitch=this.p0;this.hits=[];this.onTap=null;this.raf=0;this.pend=null;
  (MolView.all||(MolView.all=[])).push(this);
  let drag=null,down=null;
  cv.addEventListener('pointerdown',e=>{this.dragged=false;if(drag)return;drag=[e.pointerId,e.clientX,e.clientY];down={x:e.clientX,y:e.clientY,t:Date.now(),moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}} );
  cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag[0])return;const dx=e.clientX-drag[1],dy=e.clientY-drag[2];if(down)down.moved=Math.max(down.moved,Math.hypot(dx,dy));if(down&&down.moved<12)return;this.dragged=true;if(MolView.mode==='lewis')return;this.yaw+=dx*.012;this.pitch=clamp(this.pitch+dy*.012,-1.48,1.48);drag=[e.pointerId,e.clientX,e.clientY];this.draw()});
  const up=e=>{drag=null;down=null};
  cv.addEventListener('click',e=>{if(this.dragged){this.dragged=false;return}this.tap(e.clientX,e.clientY)});
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',()=>{drag=null});
  cv.addEventListener('keydown',e=>{if(MolView.mode==='lewis')return;const mv={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(mv){e.preventDefault();this.yaw+=mv[0];this.pitch=clamp(this.pitch+mv[1],-1.48,1.48);this.draw()}});
 }
 reset(){this.yaw=this.y0;this.pitch=this.p0;this.draw()}
 tap(cx,cy){
  if(!this.onTap)return;const r=this.cv.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;let best=null;
  // Zuerst Atome, die genau getroffen wurden (das vorderste gewinnt), sonst das nächste in Fingerreichweite
  for(const h of this.hits){const d=Math.hypot(x-h.x,y-h.y);if(d<=h.r&&(!best||h.z>best.z))best=h}
  if(!best){let bd=1e9;for(const h of this.hits){const d=Math.hypot(x-h.x,y-h.y)-h.r;if(d<=12&&d<bd){bd=d;best=h}}}
  if(best)this.onTap(best.i);
 }
 proj(p){const x=p[0]*Math.cos(this.yaw)+p[2]*Math.sin(this.yaw),zz=p[2]*Math.cos(this.yaw)-p[0]*Math.sin(this.yaw);return [x,-p[1]*Math.cos(this.pitch)+zz*Math.sin(this.pitch),p[1]*Math.sin(this.pitch)+zz*Math.cos(this.pitch)]}
 /* Animation: step(t) wird bis t=1 aufgerufen; stop() springt sofort ans Ende */
 play(dur,step,done){
  this.stop();if(REDUCED||dur<=0){step(1);this.draw();done&&done();return}
  let prev=0,t=0;this.pend=()=>{step(1);done&&done()};
  const tick=now=>{if(prev)t=Math.min(1,t+(now-prev)/dur);prev=now;step(t);this.draw();if(t<1)this.raf=requestAnimationFrame(tick);else{this.raf=0;const p=this.pend;this.pend=null;done&&done()}};
  this.raf=requestAnimationFrame(tick);
 }
 stop(){if(this.raf){cancelAnimationFrame(this.raf);this.raf=0;const p=this.pend;this.pend=null;if(p)p();this.draw()}}
 busy(){return !!this.raf}
 draw(){
  if(MolView.mode==='lewis'&&this.drawLewis){this.drawLewis();return}
  const cv=this.cv,ctx=this.cx,w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
  if(w<=56||h<=13)return;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const m=this.model(),fr=[m].concat(this.fit());
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  fr.forEach(f=>f.atoms.forEach(a=>{if(a.hide)return;const p=this.proj(a.p),r=a.e?EL[a.e].r:0;x0=Math.min(x0,p[0]-r);x1=Math.max(x1,p[0]+r);y0=Math.min(y0,p[1]-r);y1=Math.max(y1,p[1]+r)}));
  if(x0>x1)return;
  const scale=Math.min((w-40)/(x1-x0),(h-22)/(y1-y0),h/3.4);
  const P=m.atoms.map(a=>{const p=this.proj(a.p);return [(p[0]-(x0+x1)/2)*scale+w/2,(p[1]-(y0+y1)/2)*scale+h/2,p[2]]});
  const items=[],rad=i=>m.atoms[i].e?EL[m.atoms[i].e].r:0;
  const stick=(i,j,alpha,off,hl,thin)=>{
   if(alpha<.01)return;
   const a=P[i],b=P[j],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,o=off*scale;
   const ax=a[0]+o*nx,ay=a[1]+o*ny,bx=b[0]+o*nx,by=b[1]+o*ny,radius=scale*(thin?.045:.073);
   const d=V3.dist(m.atoms[i].p,m.atoms[j].p)||1,st=rad(i)*.9/d,fi=1-rad(j)*.9/d;
   if(fi<=st)return;
   const al=alpha*Math.min(m.atoms[i].al==null?1:m.atoms[i].al,m.atoms[j].al==null?1:m.atoms[j].al);
   items.push({z:mix(a[2],b[2],.5),paint(){
    const px=mix(ax,bx,st),py=mix(ay,by,st),f=ctx.createLinearGradient(px-nx*radius,py-ny*radius,px+nx*radius,py+ny*radius);
    f.addColorStop(0,hl?'#5e8e64':'#768c85');f.addColorStop(.34,hl?'#c8ecac':'#d6e1d9');f.addColorStop(1,hl?'#69965f':'#91a29b');
    ctx.globalAlpha=al;ctx.strokeStyle=f;ctx.lineCap='round';ctx.lineWidth=radius*2;
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(mix(ax,bx,fi),mix(ay,by,fi));ctx.stroke();ctx.globalAlpha=1;
   }});
  };
  m.bonds.forEach(b=>{
   if(b.t){stick(b.a,b.b,b.al,-.11,b.hl,1);stick(b.a,b.b,b.al,0,b.hl,1);stick(b.a,b.b,b.al,.11,b.hl,1)}
   else if(b.d>.005){stick(b.a,b.b,b.al,-.103*b.d,b.hl);stick(b.a,b.b,b.al*b.d,.103,b.hl)}
   else stick(b.a,b.b,b.al,0,b.hl);
  });
  this.hits=[];
  P.forEach(([x,y,z],i)=>{
   const A=m.atoms[i];if(!A.e||A.hide)return;
   const mat=EL[A.e],r=mat.r*scale,al=A.al==null?1:A.al;
   if(al>.3)this.hits.push({i,x,y,z,r});
   items.push({z:z+.12,paint(){
    const f=ctx.createRadialGradient(x-r*.32,y-r*.39,r*.015,x,y,r*1.03);
    f.addColorStop(0,mat.light);f.addColorStop(.45,mat.mid);f.addColorStop(1,mat.dark);
    ctx.globalAlpha=al;ctx.fillStyle=f;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    if(A.e==='R'){ctx.fillStyle='#fff';ctx.font='bold '+Math.max(11,r*.95)+'px Segoe UI,Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('R',x,y+1)}
    if(A.lbl){ctx.fillStyle='#fff';ctx.font='bold '+Math.max(10,r*.8)+'px Segoe UI,Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.fillText(A.lbl,x,y+1);ctx.shadowBlur=0}
    ctx.globalAlpha=1;
   }});
  });
  items.sort((a,b)=>a.z-b.z).forEach(o=>o.paint());
  // Ringe (Rückmeldung beim Antippen) und Markierungen (Radikal, Ladung) immer obenauf
  P.forEach(([x,y],i)=>{
   const A=m.atoms[i];if(!A.e||A.hide)return;const r=EL[A.e].r*scale;
   if(A.ring){ctx.lineWidth=3;ctx.strokeStyle={ok:'#4ade80',bad:'#f87171',sel:'#facc15'}[A.ring]||'#fff';ctx.setLineDash(A.ring==='sel'?[5,4]:[]);ctx.beginPath();ctx.arc(x,y,r+5,0,2*Math.PI);ctx.stroke();ctx.setLineDash([])}
   const ma=A.mkAl==null?1:A.mkAl;
   if(A.mk&&ma>.02){
    ctx.globalAlpha=ma;const mx=x+r*.78,my=y-r*.78;
    if(A.mk==='•'){const g=ctx.createRadialGradient(mx,my,0,mx,my,Math.max(9,r*.75));g.addColorStop(0,'rgba(255,236,120,.95)');g.addColorStop(1,'rgba(255,236,120,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(mx,my,Math.max(9,r*.75),0,2*Math.PI);ctx.fill();ctx.fillStyle='#fff7c2';ctx.strokeStyle='#8a6d00';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(mx,my,Math.max(3.4,r*.17),0,2*Math.PI);ctx.fill();ctx.stroke()}
    else{const rr=Math.max(9,r*.42);ctx.fillStyle=A.mk==='+'?'#dc2626':'#2563eb';ctx.beginPath();ctx.arc(mx,my,rr,0,2*Math.PI);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold '+Math.round(rr*1.5)+'px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(A.mk==='+'?'+':'−',mx,my+1)}
    ctx.globalAlpha=1;
   }
  });
 }
}
