/* Kunststoff-Werkstatt: Lewis-Formel als zweite Ansicht derselben Moleküle.
   Aus dem 3D-Modell (Atome, Bindungen) wird eine ebene Strukturformel berechnet:
   Hauptkette waagerecht, Substituenten nach oben und unten, Benzolringe als Sechseck,
   freie Elektronenpaare als Striche, ungepaarte Elektronen als Punkt, Ladungen als ⊕/⊖.
   Antippen funktioniert wie im 3D-Modell, weil dieselben Atom-Nummern verwendet werden. */
'use strict';
const LW={
 col:{C:'#1f2937',H:'#475569',O:'#d12f22',N:'#2350c8',Cl:'#15803d',R:'#7c3aed'},
 val:{C:4,H:1,O:6,N:5,Cl:7,R:1},
 key:'kw-ansicht'
};
MolView.mode=(()=>{try{return localStorage.getItem(LW.key)==='lewis'?'lewis':'3d'}catch(_){return '3d'}})();

/* Bindung zählt im Layout, wenn sie (fast) besteht; Verbindungen zu Kettenstücken „…“ immer */
function lwBondOn(m,b){const A=m.atoms[b.a],B=m.atoms[b.b];if(!A||!B||A.hide||B.hide)return false;if(!A.e||!B.e)return true;return b.al>.5}
function lwOrder(b){return b.t?3:(b.d>.5?2:1)}
const rot2=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const nrm2=v=>{const l=Math.hypot(v[0],v[1])||1;return [v[0]/l,v[1]/l]};

/* Ebene Anordnung berechnen. ref(p) projiziert einen 3D-Punkt in die Startansicht (Bildschirmkoordinaten, y nach unten). */
function lewisLayout(m,ref){
 const n=m.atoms.length,adj=[...Array(n)].map(()=>[]),vis=i=>{const a=m.atoms[i];return a&&!a.hide&&!(a.al!=null&&a.al<.3)};
 m.bonds.forEach(b=>{if(lwBondOn(m,b)){adj[b.a].push(b.b);adj[b.b].push(b.a)}});
 const pos=new Array(n).fill(null),R2=m.atoms.map(a=>ref(a.p)),seen=new Array(n).fill(false),comps=[];
 for(let i=0;i<n;i++){if(seen[i]||!vis(i))continue;const c=[],q=[i];seen[i]=true;while(q.length){const x=q.shift();c.push(x);adj[x].forEach(y=>{if(!seen[y]&&vis(y)){seen[y]=true;q.push(y)}})}comps.push(c)}
 const isH=i=>m.atoms[i].e==='H',len=(i,j)=>(isH(i)||isH(j))?.78:1;
 const local=[];
 comps.forEach(c=>{
  const L={},inC=new Set(c),heavy=c.filter(i=>!isH(i));
  // Ringatome: Zwei Nachbarn sind auch ohne dieses Atom miteinander verbunden
  const ring=new Set(),hv=new Set(heavy);
  heavy.forEach(a=>{const nb=adj[a].filter(j=>hv.has(j));for(let x=0;x<nb.length&&!ring.has(a);x++)for(let y=x+1;y<nb.length;y++){
   const seen2=new Set([a,nb[x]]),qq=[nb[x]];let ok=false;while(qq.length&&!ok){const z=qq.shift();for(const w of adj[z]){if(!hv.has(w)||seen2.has(w))continue;if(w===nb[y]){ok=true;break}seen2.add(w);qq.push(w)}}
   if(ok){ring.add(a);break}}});
  const occ=[];const free=(p,lim)=>occ.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=(lim||.55));
  const put=(i,p)=>{L[i]=p;occ.push(p)};
  // Hauptkette: zwischen dem Gerüstatom ganz links und ganz rechts (Ringatome ausgenommen)
  const cand=heavy.filter(i=>!ring.has(i));const pool=cand.length?cand:(heavy.length?heavy:c);
  let A=pool[0],B=pool[0];pool.forEach(i=>{if(R2[i][0]<R2[A][0])A=i;if(R2[i][0]>R2[B][0])B=i});
  const prev={},q=[A],got=new Set([A]);while(q.length){const x=q.shift();if(x===B)break;adj[x].forEach(y=>{if(inC.has(y)&&!got.has(y)&&!isH(y)){got.add(y);prev[y]=x;q.push(y)}})}
  const path=[];if(got.has(B)){for(let x=B;x!==undefined;x=prev[x])path.unshift(x)}else path.push(A);
  const onPath=new Set(path);
  path.forEach((a,k)=>put(a,[k,0]));
  // Teilbaum ab Atom i (vom Elternatom par aus in Richtung dir) platzieren
  const placeRing=(entry,par,dir)=>{
   const cyc=[entry];let cur=entry,last=null;
   while(cyc.length<12){const nx=adj[cur].find(y=>ring.has(y)&&y!==last&&!cyc.includes(y));if(nx==null)break;cyc.push(nx);last=cur;cur=nx}
   const ce=[L[entry][0]+dir[0],L[entry][1]+dir[1]],back=[-dir[0],-dir[1]];
   cyc.forEach((a,k)=>{if(k===0)return;const v=rot2(back,k*Math.PI/3);put(a,[ce[0]+v[0],ce[1]+v[1]])});
   cyc.forEach(a=>adj[a].forEach(y=>{if(L[y]||!inC.has(y)||ring.has(y))return;const d=nrm2([L[a][0]-ce[0],L[a][1]-ce[1]]);place(y,a,d)}));
  };
  const place=(i,par,dir)=>{
   if(L[i])return;
   let d=dir,p=[L[par][0]+d[0]*len(i,par),L[par][1]+d[1]*len(i,par)];
   if(!free(p)){for(const a of [.52,-.52,1.05,-1.05,1.57,-1.57]){const d2=rot2(dir,a),p2=[L[par][0]+d2[0]*len(i,par),L[par][1]+d2[1]*len(i,par)];if(free(p2)){d=d2;p=p2;break}}}
   put(i,p);
   if(ring.has(i)){placeRing(i,par,d);return}
   const kids=adj[i].filter(y=>inC.has(y)&&!L[y]&&y!==par);if(!kids.length)return;
   const heavyKids=kids.filter(y=>!isH(y)).length;
   let slots;
   if(kids.length===1)slots=[0];
   else if(kids.length===2)slots=heavyKids===2?[Math.PI/3,-Math.PI/3]:[Math.PI/2,-Math.PI/2];
   else slots=[0,Math.PI/3,-Math.PI/3];
   const dirs=slots.map(a=>rot2(d,a));
   // Kinder den Richtungen zuordnen, die am besten zur 3D-Lage passen (schwere Atome zuerst)
   const order=kids.slice().sort((a,b)=>isH(a)-isH(b)),used=new Set();
   order.forEach(y=>{const r=nrm2([R2[y][0]-R2[i][0],R2[y][1]-R2[i][1]]);let best=-1,bs=-9;dirs.forEach((v,k)=>{if(used.has(k))return;const sc=v[0]*r[0]+v[1]*r[1]+(isH(y)?0:(k===0&&slots[0]===0?.6:0));if(sc>bs){bs=sc;best=k}});used.add(best);place(y,i,dirs[best])});
  };
  const size=(y,from)=>{const sn=new Set([from,y]),qq=[y];while(qq.length){const z=qq.shift();adj[z].forEach(w=>{if(inC.has(w)&&!sn.has(w)&&!onPath.has(w)){sn.add(w);qq.push(w)}})}return sn.size-1};
  let big=0;
  path.forEach((a,k)=>{
   const subs=adj[a].filter(y=>inC.has(y)&&!onPath.has(y)&&!L[y]);if(!subs.length)return;
   const sz=subs.map(y=>size(y,a)),mx=Math.max(...sz),bigSub=mx>=4?subs[sz.indexOf(mx)]:null;
   const slots=[[0,-1],[0,1]];if(k===0)slots.push([-1,0]);if(k===path.length-1)slots.push([1,0]);
   if(path.length===1&&k===0&&!slots.some(s=>s[0]===1))slots.push([1,0]);
   const order=subs.slice().sort((x,y)=>isH(x)-isH(y)),used=new Set();
   if(bigSub!=null){order.splice(order.indexOf(bigSub),1);order.unshift(bigSub)}
   order.forEach(y=>{let r=nrm2([R2[y][0]-R2[a][0],R2[y][1]-R2[a][1]]);
    if(y===bigSub&&path.length>2){r=[0,big%2?1:-1];big++}
    let best=-1,bs=-9;slots.forEach((v,s)=>{if(used.has(s))return;const sc=v[0]*r[0]+v[1]*r[1];if(sc>bs){bs=sc;best=s}});
    if(best<0){const v=nrm2([r[0]||.01,r[1]]);place(y,a,v);return}used.add(best);place(y,a,slots[best])});
  });
  c.forEach(i=>{if(!L[i]){const nb=adj[i].find(y=>L[y]);L[i]=nb!=null?[L[nb][0]+.8,L[nb][1]-.8]:[0,0]}});
  // Schwerpunkt der Formel an den Schwerpunkt im 3D-Modell legen (Startansicht), damit getrennte Teilchen ihre Lage behalten
  let lx=0,ly=0,rx=0,ry=0;c.forEach(i=>{lx+=L[i][0];ly+=L[i][1];rx+=R2[i][0];ry+=R2[i][1]});lx/=c.length;ly/=c.length;rx/=c.length;ry/=c.length;
  const K=.82;let bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
  c.forEach(i=>{L[i]=[L[i][0]-lx+rx*K,L[i][1]-ly+ry*K];bx0=Math.min(bx0,L[i][0]);bx1=Math.max(bx1,L[i][0]);by0=Math.min(by0,L[i][1]);by1=Math.max(by1,L[i][1])});
  local.push({c,L,box:[bx0,by0,bx1,by1]});
 });
 // Überlappende Teilchen auseinanderschieben (größtes bleibt stehen)
 local.sort((a,b)=>b.c.length-a.c.length);
 const done=[];
 local.forEach(o=>{
  for(let it=0;it<60;it++){
   const hit=done.find(d=>o.box[0]-.7<d.box[2]&&o.box[2]+.7>d.box[0]&&o.box[1]-.7<d.box[3]&&o.box[3]+.7>d.box[1]);if(!hit)break;
   const v=nrm2([(o.box[0]+o.box[2])-(hit.box[0]+hit.box[2])||.3,(o.box[1]+o.box[3])-(hit.box[1]+hit.box[3])||-1]),s=.25;
   o.c.forEach(i=>{o.L[i]=[o.L[i][0]+v[0]*s,o.L[i][1]+v[1]*s]});o.box=[o.box[0]+v[0]*s,o.box[1]+v[1]*s,o.box[2]+v[0]*s,o.box[3]+v[1]*s];
  }
  done.push(o);o.c.forEach(i=>pos[i]=o.L[i]);
 });
 return pos;
}

MolView.prototype.refProj=function(p){const y=this.y0,pi=this.p0,x=p[0]*Math.cos(y)+p[2]*Math.sin(y),zz=p[2]*Math.cos(y)-p[0]*Math.sin(y);return [x,-p[1]*Math.cos(pi)+zz*Math.sin(pi)]};

MolView.prototype.drawLewis=function(){
 const cv=this.cv,ctx=this.cx,w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
 if(w<=56||h<=13)return;
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 ctx.fillStyle='#fbfaf3';ctx.fillRect(0,0,w,h);
 const ref=p=>this.refProj(p),m=this.model(),target=lewisLayout(m,ref);
 // Zoom über alle Zustände der laufenden Animation festhalten, damit die Formel nicht pumpt
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 [target].concat(this.fit().map(f=>lewisLayout(f,ref))).forEach(L=>L.forEach(p=>{if(!p)return;x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}));
 if(x0>x1)return;
 const pad=.75,S=Math.min((w-16)/(x1-x0+2*pad),(h-10)/(y1-y0+2*pad),h/3.2);
 // Weiche Übergänge, wenn sich während einer Animation die Anordnung ändert
 let cur=target;
 if(this.busy()&&this.lwPrev&&this.lwPrev.length===target.length){cur=target.map((p,i)=>{const o=this.lwPrev[i];return p&&o?[o[0]+(p[0]-o[0])*.22,o[1]+(p[1]-o[1])*.22]:p})}
 this.lwPrev=cur;
 const X=p=>(p[0]-(x0+x1)/2)*S+w/2,Y=p=>(p[1]-(y0+y1)/2)*S+h/2;
 const P=cur.map(p=>p?[X(p),Y(p)]:null),fs=Math.max(12,Math.min(26,S*.44)),rs=fs*.62;
 const lineW=Math.max(1.4,fs*.085);
 // Bindungen
 const bondAng=m.atoms.map(()=>[]),bo=m.atoms.map(()=>0);
 m.bonds.forEach(b=>{
  const a=P[b.a],c=P[b.b];if(!a||!c)return;const A=m.atoms[b.a],B=m.atoms[b.b];
  const on=lwBondOn(m,b);if(on){bondAng[b.a].push(Math.atan2(c[1]-a[1],c[0]-a[0]));bondAng[b.b].push(Math.atan2(a[1]-c[1],a[0]-c[0]));bo[b.a]+=lwOrder(b);bo[b.b]+=lwOrder(b)}
  const dx=c[0]-a[0],dy=c[1]-a[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
  const sa=A.e?rs:0,sb=B.e?rs*(B.e?1:0):0;if(L<=sa+sb)return;
  const line=(off,al,dash)=>{if(al<.02)return;ctx.globalAlpha=al;ctx.strokeStyle=b.hl?'#15803d':'#334155';ctx.lineWidth=lineW;ctx.lineCap='round';ctx.setLineDash(dash||[]);
   ctx.beginPath();ctx.moveTo(a[0]+ux*sa+nx*off,a[1]+uy*sa+ny*off);ctx.lineTo(c[0]-ux*sb+nx*off,c[1]-uy*sb+ny*off);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1};
  const al=(!A.e||!B.e)?1:b.al,dash=(!A.e||!B.e)?[3,4]:null,g=fs*.2;
  if(b.t){line(-g,al);line(0,al);line(g,al)}
  else if(b.d>.005){line(-g/2,al,dash);line(g/2,al*b.d,dash)}
  else line(0,al,dash);
 });
 // Atome, freie Elektronenpaare, Ladungen
 this.hits=[];
 m.atoms.forEach((A,i)=>{
  const p=P[i];if(!p||!A.e)return;const al=A.al==null?1:A.al;
  if(al>.3)this.hits.push({i,x:p[0],y:p[1],z:0,r:Math.max(rs*1.15,15)});
  ctx.globalAlpha=al;ctx.fillStyle=LW.col[A.e]||'#111';ctx.font='700 '+fs+'px Segoe UI,Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(A.e,p[0],p[1]+1);ctx.globalAlpha=1;
  const mk=(A.mk&&(A.mkAl==null||A.mkAl>.5))?A.mk:null;
  const charge=()=>{if(mk!=='+'&&mk!=='−')return;const cx=p[0]+rs*1.05,cy=p[1]-rs*1.05,rr=Math.max(6.5,fs*.3);ctx.strokeStyle=mk==='+'?'#dc2626':'#2563eb';ctx.lineWidth=1.6;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,rr,0,2*Math.PI);ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(cx-rr*.55,cy);ctx.lineTo(cx+rr*.55,cy);if(mk==='+'){ctx.moveTo(cx,cy-rr*.55);ctx.lineTo(cx,cy+rr*.55)}ctx.stroke()};
  if(A.e==='H'||A.e==='R'){charge();return}
  let ne=LW.val[A.e]-bo[i]+(mk==='−'?1:0)-(mk==='+'?1:0);ne=Math.max(0,ne);
  const rad=mk==='•'?1:0,pairs=Math.max(0,Math.floor((ne-rad)/2));
  // Elektronen in die freien Richtungen um das Atom setzen
  const taken=bondAng[i].slice(),want=[];for(let k=0;k<pairs;k++)want.push('p');if(rad)want.push('r');
  want.forEach(kind=>{
   let best=0,bs=-1;for(let k=0;k<12;k++){const a=k*Math.PI/6;const dmin=taken.length?Math.min(...taken.map(t=>{let d=Math.abs(a-t)%(2*Math.PI);return d>Math.PI?2*Math.PI-d:d})):Math.PI;if(dmin>bs+1e-6){bs=dmin;best=a}}
   taken.push(best);const ex=Math.cos(best),ey=Math.sin(best),cx=p[0]+ex*rs*1.05,cy=p[1]+ey*rs*1.05;
   if(kind==='p'){const l=fs*.3;ctx.strokeStyle=LW.col[A.e];ctx.lineWidth=lineW;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-ey*l,cy+ex*l);ctx.lineTo(cx+ey*l,cy-ex*l);ctx.stroke()}
   else{const g=ctx.createRadialGradient(cx,cy,0,cx,cy,fs*.55);g.addColorStop(0,'rgba(250,204,21,.75)');g.addColorStop(1,'rgba(250,204,21,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,fs*.55,0,2*Math.PI);ctx.fill();ctx.fillStyle='#111827';ctx.beginPath();ctx.arc(cx,cy,Math.max(2.6,fs*.12),0,2*Math.PI);ctx.fill()}
  });
  charge();
 });
 // Rückmeldung beim Antippen
 m.atoms.forEach((A,i)=>{const p=P[i];if(!p||!A.e||!A.ring)return;ctx.lineWidth=3;ctx.strokeStyle={ok:'#16a34a',bad:'#dc2626',sel:'#d97706'}[A.ring]||'#111';ctx.setLineDash(A.ring==='sel'?[5,4]:[]);ctx.beginPath();ctx.arc(p[0],p[1],rs*1.25,0,2*Math.PI);ctx.stroke();ctx.setLineDash([])});
};

/* Umschalten: gilt für alle Modelle der Seite und bleibt gespeichert */
MolView.all=[];
MolView.setMode=function(md){MolView.mode=md;try{localStorage.setItem(LW.key,md)}catch(_){}
 MolView.all.forEach(v=>{v.lwPrev=null;v.draw()});
 document.querySelectorAll('[data-vmode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vmode===md)));
 document.querySelectorAll('.space').forEach(s=>s.classList.toggle('lewis',md==='lewis'));
};
