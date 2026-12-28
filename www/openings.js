import {Chess} from './chess.js';
const $=id=>document.getElementById(id);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const LEVELS=['New','Learning','Familiar','Good','Strong','Mastered'];
// Progress is keyed by the move list, so it survives updates to openings.json.
const prog=read('ocp-openings',{});
const entry=id=>prog[id]??={l:0,n:0};
const save=()=>write('ocp-openings',prog);
// The Vienna Gambit is listed separately in the data but belongs to the Vienna Game.
const family=r=>r[1].split(/[:,]/)[0].replace(/^Vienna Gambit$/,'Vienna Game');
const stars=l=>'●'.repeat(l)+'○'.repeat(5-l);
let all=[],fam={},shown={},mine=false,cur,game,i=0,mode='learn',black=false,sel,miss=false,busy=false,run=0;

$('openings').innerHTML=`<div id="olist">
  <div class="card"><p id="ototal"></p><button id="ocont" class="go" hidden></button>
    <input id="oq" type="search" placeholder="Search name or ECO code">
    <div class="row"><button id="oall">All openings</button><button id="omine">My openings</button></div></div>
  <div id="oitems"><p>Loading openings…</p></div></div>
<div id="otrain" hidden>
  <div class="card"><h2 id="oname"></h2><p id="olevel"></p></div>
  <div id="oboard"></div>
  <div class="card"><p id="omsg" aria-live="polite"></p><p id="omoves"></p>
    <div class="row"><button id="olearn">Learn</button><button id="oprac">Practise</button></div>
    <div class="row"><button id="oshow">Show move</button><button id="oside"></button></div>
    <div class="row"><button id="ostar"></button><button id="onext">Next line</button></div>
    <button id="oback">All openings</button></div></div>`;

const line=r=>{const p=prog[r[2]]||{l:0};return `<button class="oline" data-id="${esc(r[2])}"><span>${p.s?'★ ':''}${esc(r[1])} <small>${r[0]}</small></span><span title="${LEVELS[p.l]}">${stars(p.l)}</span></button>`};

function list(){
  const q=$('oq').value.trim().toLowerCase();
  const done=Object.values(prog);
  $('ototal').textContent=`${done.filter(p=>p.n).length} of ${all.length} lines practised, ${done.filter(p=>p.l===5).length} mastered`;
  $('oall').classList.toggle('go',!mine);$('omine').classList.toggle('go',mine);
  const last=read('ocp-olast'),r=last&&all.find(x=>x[2]===last.id);
  $('ocont').hidden=!r;if(r)$('ocont').textContent=`Continue: ${r[1]}`;
  shown={};
  for(const x of all)if((!mine||prog[x[2]]?.s)&&(x[1]+' '+x[0]).toLowerCase().includes(q))(shown[family(x)]??=[]).push(x);
  // Openings whose own name matches come before ones that only have a matching line.
  const named=f=>f.toLowerCase().includes(q);
  $('oitems').innerHTML=Object.keys(shown).sort((a,b)=>named(b)-named(a)||a.localeCompare(b)).map(f=>{
    const m=shown[f].filter(x=>prog[x[2]]?.l===5).length,n=shown[f].length;
    return `<details data-f="${esc(f)}"><summary>${esc(f)} <small>${n} ${n===1?'line':'lines'}, ${m} mastered</small></summary></details>`;
  }).join('')||`<p>${mine&&!q?'Open a line and tap “Add to my openings”.':'No opening matches.'}</p>`;
}
const moves=()=>cur[2].split(' ');
const keep=()=>write('ocp-olast',{id:cur[2],mode,i,miss});
const myTurn=()=>(game.turn()==='b')===black;
function draw(){
  const want=i<moves().length&&mode==='learn'&&myTurn()?new Chess(game.fen()).move(moves()[i]):null;
  const hist=game.history({verbose:true}).at(-1);
  const targets=sel?game.moves({square:sel,verbose:true}).map(m=>m.to):[];
  const set=read('ocp-s',{}).pieces||'cburnett';
  let h='';
  for(let n=0;n<64;n++){
    const k=black?63-n:n,f=k%8,r=8-Math.floor(k/8),sq='abcdefgh'[f]+r,p=game.get(sq);
    const c=['sq',(f+r)%2?'d':'',hist&&(hist.from===sq||hist.to===sq)?'last':'',sel===sq?'sel':'',want&&(want.from===sq||want.to===sq)?'hint':'',targets.includes(sq)?'to':''].join(' ');
    h+=`<button class="${c}" data-sq="${sq}" aria-label="${sq}">${p?`<img src="pieces/${set}/${p.color}${p.type.toUpperCase()}.svg" alt="${p.color}${p.type}">`:''}</button>`;
  }
  $('oboard').innerHTML=h;
  const p=prog[cur[2]]||{l:0};
  $('oname').textContent=cur[1];
  $('olevel').textContent=`${cur[0]}  ${stars(p.l)} ${LEVELS[p.l]}`;
  // In practice mode only the moves already played are shown.
  const seen=mode==='learn'?moves():moves().slice(0,i);
  $('omoves').textContent=seen.map((m,k)=>(k%2?'':`${k/2+1}. `)+m).join(' ');
  $('olearn').classList.toggle('go',mode==='learn');$('oprac').classList.toggle('go',mode==='practise');
  $('oshow').disabled=mode==='learn'||i>=moves().length;
  $('oside').textContent=`You play ${black?'Black':'White'}`;
  $('ostar').textContent=p.s?'★ In my openings':'☆ Add to my openings';
}
const say=t=>$('omsg').textContent=t;
function step(){
  const r=run;sel=null;
  if(i>=moves().length)return end();
  keep();
  if(myTurn()){busy=false;say(mode==='learn'?`Play the highlighted move: ${moves()[i]}`:'Your move. Repeat the line from memory.');draw();return}
  busy=true;draw();
  setTimeout(()=>{if(r!==run)return;game.move(moves()[i++]);step()},600);
}
function end(){
  busy=true;
  if(mode==='learn')say('That is the whole line. Tap Practise and repeat it from memory.');
  else{
    const p=entry(cur[2]);p.n++;
    p.l=miss?Math.max(1,p.l-1):Math.min(5,p.l+1);
    save();say(miss?'Finished with mistakes. Tap Practise to try again.':'Perfect! You remembered every move.');
  }
  keep();draw();
}
function start(m,from=0,missed=false){
  run++;mode=m;miss=missed;game=new Chess();
  for(i=0;i<from&&i<moves().length;i++)game.move(moves()[i]);
  step();
}
function open(id,last){
  cur=all.find(x=>x[2]===id);if(!cur)return;
  // Default to the side that makes the last move of the line.
  black=prog[id]?.b??moves().length%2===0;
  $('olist').hidden=true;$('otrain').hidden=false;scrollTo(0,0);
  if(last&&last.i<moves().length)start(last.mode,last.i,last.miss);else start('learn');
}
$('oitems').addEventListener('toggle',e=>{
  const d=e.target;if(d.open&&d.children.length===1)d.insertAdjacentHTML('beforeend',shown[d.dataset.f].map(line).join(''));
},true);
$('oitems').onclick=e=>{const b=e.target.closest('[data-id]');if(b)open(b.dataset.id)};
$('oboard').onclick=e=>{
  const sq=e.target.dataset.sq;if(!sq||busy)return;
  if(game.get(sq)?.color===game.turn()){sel=sel===sq?null:sq;draw();return}
  if(!sel)return;
  const tried=game.moves({square:sel,verbose:true}).filter(m=>m.to===sq);
  if(!tried.length){sel=null;draw();return}
  const want=new Chess(game.fen()).move(moves()[i]);
  if(want.from!==sel||want.to!==sq){miss=true;keep();sel=null;say('Not the move in this line. Try again.');draw();return}
  game.move(moves()[i++]);step();
};
$('oshow').onclick=()=>{if(busy)return;miss=true;keep();say(`The move is ${moves()[i]}.`)};
$('olearn').onclick=()=>start('learn');
$('oprac').onclick=()=>start('practise');
$('oside').onclick=()=>{black=!black;entry(cur[2]).b=black;save();start(mode)};
$('ostar').onclick=()=>{const p=entry(cur[2]);p.s=!p.s;save();draw()};
$('onext').onclick=()=>{const f=fam[family(cur)];open(f[(f.indexOf(cur)+1)%f.length][2])};
$('oback').onclick=()=>{run++;$('otrain').hidden=true;$('olist').hidden=false;list()};
$('oall').onclick=()=>{mine=false;list()};
$('omine').onclick=()=>{mine=true;list()};
$('oq').oninput=list;
$('ocont').onclick=()=>{const l=read('ocp-olast');open(l.id,l)};
fetch('openings.json').then(r=>r.json()).then(d=>{
  all=d;for(const r of d)(fam[family(r)]??=[]).push(r);list();
}).catch(()=>$('oitems').innerHTML='<p>Openings did not load. Reload while online.</p>');