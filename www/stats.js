const read=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const MIN=5; // attempts needed before a theme is judged
const SKIP='short long veryLong oneMove master masterVsMaster superGM middlegame opening crushing advantage equality mate'.split(' ');
export const missed=()=>read('ocp-missed');
export const solvedMissed=id=>write('ocp-missed',missed().filter(x=>x!==id));
export function record(p,win,rating){
  write('ocp-history',[...read('ocp-history'),[p[3],win,rating]].slice(-3000));
  if(!win)write('ocp-missed',[...missed().filter(x=>x!==p[4]),p[4]]);
}
export const clear=()=>{write('ocp-history',[]);write('ocp-missed',[])};
const name=t=>t.replace(/([A-Z]|\d+)/g,' $1').toLowerCase().replace(/^./,c=>c.toUpperCase());
export function render(el){
  const h=read('ocp-history'),by={};
  for(const [themes,win] of h)for(const t of themes.split(' ')){
    if(SKIP.includes(t))continue;
    by[t]??=[0,0];by[t][0]+=win;by[t][1]++;
  }
  const rows=Object.entries(by).map(([t,[w,n]])=>({t,n,pct:Math.round(100*w/n)}))
    .sort((a,b)=>(b.n>=MIN)-(a.n>=MIN)||a.pct-b.pct);
  const bars=rows.map(r=>{
    const [word,col]=r.n<MIN?['too few to judge','#888']:r.pct>75?['strong','#3a9d5d']:r.pct<50?['needs practice','#d9534f']:['improving','#e2a52b'];
    return `<div><p>${name(r.t)}: ${r.pct}% of ${r.n}, ${word}</p><div style="height:10px;width:${Math.max(r.pct,2)}%;background:${col};border-radius:5px"></div></div>`;
  }).join('');
  const pts=h.slice(-100).map(x=>x[2]);
  let line='<p>Solve a few puzzles to see your rating graph.</p>';
  if(pts.length>1){
    const lo=Math.min(...pts),hi=Math.max(...pts),d=pts.map((v,k)=>`${(k/(pts.length-1)*300).toFixed(1)},${(95-(v-lo)/(hi-lo||1)*90).toFixed(1)}`).join(' ');
    line=`<svg viewBox="0 0 300 100" style="width:100%"><polyline points="${d}" fill="none" stroke="#e2a52b" stroke-width="2"/></svg><p>Last ${pts.length} puzzles. Low ${lo}, high ${hi}.</p>`;
  }
  el.innerHTML=`<div class="card"><h2>Rating</h2>${line}</div><div class="card"><h2>Puzzle types</h2>${bars||'<p>No attempts yet.</p>'}</div>`;
}
