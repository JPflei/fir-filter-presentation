'use strict';
// All frequencies are fractions of Nyquist: omega = Math.PI * f.
const basis=f=>Array.from({length:11},(_,k)=>Math.cos(k*Math.PI*f));
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function solve(matrix,rhs){
  const a=matrix.map((row,i)=>[...row,rhs[i]]),n=rhs.length;
  for(let k=0;k<n;k++){
    let p=k;for(let i=k+1;i<n;i++)if(Math.abs(a[i][k])>Math.abs(a[p][k]))p=i;
    if(Math.abs(a[p][k])<1e-10)throw Error('Choose two distinct stopband frequencies.');
    [a[k],a[p]]=[a[p],a[k]];
    const v=a[k][k];for(let j=k;j<=n;j++)a[k][j]/=v;
    for(let i=0;i<n;i++)if(i!==k){const t=a[i][k];for(let j=k;j<=n;j++)a[i][j]-=t*a[k][j];}
  }return a.map(row=>row[n]);
}
const grid=Array.from({length:1001},(_,i)=>i/1000).filter(f=>f<=.20||f>=.30);
const B=grid.map(basis),d=grid.map(f=>f<=.20?1:0);
const Q=Array.from({length:11},(_,i)=>Array.from({length:11},(_,j)=>B.reduce((s,r)=>s+r[i]*r[j],0)));
const b=Array.from({length:11},(_,i)=>B.reduce((s,r,k)=>s+r[i]*d[k],0));
const free=solve(Q,b);
const objective=a=>.5*B.reduce((s,r,i)=>s+(dot(r,a)-d[i])**2,0);
function design(f1,f2){
 const C=[basis(0),basis(f1),basis(f2)],g=[1,0,0];
 const K=Q.map((r,i)=>[...r,...C.map(c=>c[i])]);
 C.forEach(c=>K.push([...c,0,0,0]));
 const solution=solve(K,[...b,...g]);
 return {a:solution.slice(0,11),lambda:solution.slice(11),C,g};
}

function errorStats(co){
 const errors=B.map((r,i)=>dot(r,co)-d[i]);
 return {objective:.5*errors.reduce((s,e)=>s+e*e,0),rms:Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/errors.length),peak:Math.max(...errors.map(Math.abs))};
}
function renderErrors(a){
 const u=errorStats(free),c=errorStats(a),limit=.4;
 const x=f=>55+810*f,y=e=>130-100*e/limit;
 let svg='<defs><clipPath id="errorclip"><rect x="55" y="30" width="810" height="200"/></clipPath></defs>';
 for(const v of [-limit,-limit/2,0,limit/2,limit])svg+=`<line x1="55" x2="865" y1="${y(v)}" y2="${y(v)}" stroke="${v===0?'#a6b5ca':'#2b394c'}"/><text x="45" y="${y(v)+5}" text-anchor="end" fill="#a6b5ca" font-size="13">${v.toFixed(3)}</text>`;
 svg+=`<rect x="${x(.20)}" y="25" width="${x(.30)-x(.20)}" height="210" fill="#fff" opacity=".04"/>`;
 for(const f of Array.from({length:11},(_,i)=>i/10))svg+=`<text x="${x(f)}" y="265" text-anchor="middle" fill="#a6b5ca" font-size="14">${f}</text>`;
 for(const [co,color]of [[free,'#82aaff'],[a,'#71e5d0']]){
  for(const [lo,hi,target]of [[0,200,1],[300,1000,0]]){
   const path=Array.from({length:hi-lo+1},(_,i)=>{const f=(lo+i)/1000;return `${i?'L':'M'}${x(f).toFixed(2)},${y(dot(basis(f),co)-target).toFixed(2)}`;}).join(' ');
   svg+=`<path class="${co===a?'constrained-overlay':''}" clip-path="url(#errorclip)" d="${path}" fill="none" stroke="${color}" stroke-width="2.5"/>`;
  }
 }
 document.getElementById('error-response').innerHTML=svg;
 document.getElementById('live-errors').innerHTML=`<table class="error-table"><caption><span class="unconstrained-only">Unconstrained error</span><span class="constrained-only">Live errors</span></caption><thead><tr><th scope="col">Measure</th><th scope="col" class="free">Unconstr.</th><th scope="col" class="fixed constrained-only">Constr.</th></tr></thead><tbody>${[['Total J','objective'],['RMS','rms'],['Max |e|','peak']].map(([label,key])=>`<tr><th scope="row">${label}</th><td>${u[key].toFixed(5)}</td><td class="constrained-only">${c[key].toFixed(5)}</td></tr>`).join('')}</tbody></table><p class="error-note"><span class="constrained-only">Added cost ΔJ: <strong>+${(c.objective-u.objective).toFixed(5)}</strong><br></span>J = ½Σe² · RMS = √mean(e²)<br>Measured on the passband and stopband grid.</p>`;
}

function render(){
 const f1=+document.getElementById('f1').value,f2=+document.getElementById('f2').value;
 document.getElementById('v1').textContent=f1.toFixed(2);document.getElementById('v2').textContent=f2.toFixed(2);
 try{
 const {a,lambda,C,g}=design(f1,f2);document.getElementById('status').textContent='';
 const x=f=>55+810*f,y=v=>330-250*v;
 const path=co=>Array.from({length:1001},(_,i)=>`${i?'L':'M'}${x(i/1000).toFixed(2)},${y(dot(basis(i/1000),co)).toFixed(2)}`).join(' ');
 let svg='<defs><clipPath id="plotclip"><rect x="55" y="25" width="810" height="345"/></clipPath></defs>';
 for(const v of [0,.25,.5,.75,1])svg+=`<line x1="55" x2="865" y1="${y(v)}" y2="${y(v)}" stroke="#2b394c"/><text x="44" y="${y(v)+5}" text-anchor="end" fill="#a6b5ca" font-size="14">${v}</text>`;
 for(const f of Array.from({length:11},(_,i)=>i/10))svg+=`<text x="${x(f)}" y="395" text-anchor="middle" fill="#a6b5ca" font-size="14">${f}</text>`;
 svg+=`<g clip-path="url(#plotclip)"><rect x="${x(.20)}" y="25" width="${x(.30)-x(.20)}" height="345" fill="#ffffff" opacity=".04"/><path d="M55 ${y(1)}H${x(.20)} M${x(.30)} ${y(0)}H865" fill="none" stroke="#a6b5ca" stroke-dasharray="6 5"/><path d="${path(free)}" fill="none" stroke="#82aaff" stroke-width="2.5"/><path class="constrained-overlay" d="${path(a)}" fill="none" stroke="#71e5d0" stroke-width="2.5"/></g>`;
 for(const [f,v]of [[0,1],[f1,0],[f2,0]])svg+=`<circle class="constrained-overlay" cx="${x(f)}" cy="${y(v)}" r="5" fill="#0b101a" stroke="#71e5d0" stroke-width="2"/>`;
 document.getElementById('response').innerHTML=svg;
 renderErrors(a);
 const residual=Math.max(...C.map((c,i)=>Math.abs(dot(c,a)-g[i])));
 document.getElementById('metrics').innerHTML=`<article><h3>Unconstrained error</h3><div class="number">${objective(free).toFixed(5)}</div><p>Best least-squares fit without equality constraints.</p></article><article class="constrained-only"><h3>Constrained error</h3><div class="number">${objective(a).toFixed(5)}</div><p>Maximum equality residual: ${residual.toExponential(1)}</p></article><article class="constrained-only"><h3>Lagrange multipliers</h3><div class="equation">${lambda.map((v,i)=>`λ${i+1} = ${v.toFixed(6)}`).join('<br>')}</div><p>In order: DC, first zero, second zero.</p></article>`;
 const h=Array.from({length:21},(_,n)=>n===10?a[0]:a[Math.abs(n-10)]/2);
 document.getElementById('coefficients').textContent=h.map((v,i)=>`h[${String(i).padStart(2)}] = ${v.toFixed(10)}`).join('\n');
 }catch(error){document.getElementById('status').textContent=error.message;document.getElementById('response').innerHTML='';document.getElementById('error-response').innerHTML='';document.getElementById('live-errors').textContent='Choose distinct frequencies to show live errors.';document.getElementById('metrics').textContent='Select distinct frequencies to calculate a design.';document.getElementById('coefficients').textContent='';}
}
let showConstrained=false;
document.getElementById('toggle-constrained').addEventListener('click',()=>{
 showConstrained=!showConstrained;
 document.getElementById('explore').classList.toggle('hide-constrained',!showConstrained);
 document.body.classList.toggle('hide-constrained',!showConstrained);
 const button=document.getElementById('toggle-constrained');
 button.setAttribute('aria-pressed',String(showConstrained));
 button.textContent='Constrained overlay: '+(showConstrained?'On':'Off');
});
// Skip the other slider's occupied tick, following the active slider's direction.
function skipOccupiedFrequency(candidate,stationary,previous,min=.31,max=.98){
 const tick=Math.round(candidate*100),occupied=Math.round(stationary*100);
 if(tick!==occupied)return candidate;
 const direction=candidate>=previous?1:-1;
 const next=tick+direction;
 return (next>=Math.round(min*100)&&next<=Math.round(max*100)?next:tick-direction)/100;
}
const previousFrequencies={f1:.50,f2:.75};
document.querySelectorAll('input').forEach(el=>el.addEventListener('input',()=>{
 const other=document.getElementById(el.id==='f1'?'f2':'f1');
 el.value=String(skipOccupiedFrequency(+el.value,+other.value,previousFrequencies[el.id],+el.min,+el.max));
 previousFrequencies[el.id]=+el.value;
 render();
}));
document.getElementById('reset').addEventListener('click',()=>{document.getElementById('f1').value='.50';document.getElementById('f2').value='.75';previousFrequencies.f1=.50;previousFrequencies.f2=.75;render();});
render();
