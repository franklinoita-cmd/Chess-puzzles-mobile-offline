const config={apiKey:"AIzaSyBcy2x7oec579ZnKh0iJVnCohsmVa4824M",authDomain:"chess-puzzles-27994.firebaseapp.com",projectId:"chess-puzzles-27994",storageBucket:"chess-puzzles-27994.firebasestorage.app",messagingSenderId:"318254471037",appId:"1:318254471037:web:43ce2ffc0e4ee356239e14"};
const CDN='https://www.gstatic.com/firebasejs/12.19.0/firebase-';
const KEYS=['ocp-stats','ocp-history','ocp-missed','ocp-openings','ocp-olast'];
const native=window.Capacitor?.isNativePlatform?.();
const $=id=>document.getElementById(id);
const say=t=>$('accmsg').textContent=t;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
const snapshot=()=>JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,get(k)])));
const size=d=>{try{return (JSON.parse(d['ocp-stats'])?.solved||0)+(JSON.parse(d['ocp-history'])?.length||0)+Object.values(JSON.parse(d['ocp-openings'])||{}).reduce((s,p)=>s+p.n,0)}catch{return 0}};
let A,F,auth,db,user=null,busy=false;

$('account').innerHTML=`<div class="card"><h2>Account</h2><p id="who">Sign in to keep your progress if you reinstall.</p>
<div id="out" style="display:grid;gap:8px"><button id="google" class="go">Continue with Google</button>
<input id="email" type="email" placeholder="Email" autocomplete="email" style="width:100%;height:auto;padding:9px">
<input id="pass" type="password" placeholder="Password (6+ characters)" autocomplete="current-password" style="width:100%;height:auto;padding:9px">
<div class="row"><button id="signin">Sign in</button><button id="signup">Create account</button></div><button id="forgot">Forgot password</button></div>
<button id="signout" hidden>Sign out</button><p id="accmsg" aria-live="polite"></p></div>`;

const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
async function sync(){
  if(!user||busy)return;
  busy=true;
  try{
    const ref=F.doc(db,'users',user.uid);
    const snap=await F.getDocFromServer(ref),data=snap.exists()?snap.data():null;
    const cloud=data?JSON.parse(data.progress):null,stamp=data?String(data.updated):'';
    const local=snapshot(),owner=get('ocp-owner'),last=get('ocp-synced');
    const other=owner&&owner!==user.uid;
    // another device saved since we last looked: take its copy unless ours has newer, bigger work
    const keep=cloud&&(last===null||local!==last)&&(last===null?size(JSON.parse(local))>size(cloud):size(JSON.parse(local))>=size(cloud));
    put('ocp-owner',user.uid);
    if(other||(cloud&&stamp!==get('ocp-seen')&&!keep)){
      for(const k of KEYS)cloud?.[k]!=null?put(k,cloud[k]):localStorage.removeItem(k);
      put('ocp-seen',stamp);put('ocp-synced',snapshot());
      location.reload();return;
    }
    if(!cloud||local!==data.progress){
      const updated=Date.now();
      await F.setDoc(ref,{progress:local,updated});put('ocp-seen',String(updated));
    }else put('ocp-seen',stamp);
    put('ocp-synced',local);
    say('Progress saved online.');
  }catch(e){say('Not synced yet. Will retry when online.')}
  finally{busy=false}
}

async function start(){
  if(auth)return true;
  try{
    const [app,a,f]=await Promise.all(['app','auth','firestore'].map(n=>import(CDN+n+'.js')));
    A=a;F=f;const fb=app.initializeApp(config);
    auth=native?A.initializeAuth(fb,{persistence:A.indexedDBLocalPersistence}):A.getAuth(fb);
    db=F.getFirestore(fb);
    A.onAuthStateChanged(auth,u=>{
      user=u;
      $('out').hidden=!!u;$('signout').hidden=!u;
      $('who').textContent=u?`Signed in as ${u.email}`:'Sign in to keep your progress if you reinstall.';
      say('');sync();
    });
    return true;
  }catch(e){say('You need internet to sign in.');return false}
}

const run=fn=>async()=>{
  if(!await start())return;
  say('Please wait…');
  try{await fn()}catch(e){say('Could not do that: '+(e.code||e.message))}
};
const creds=()=>[auth,$('email').value.trim(),$('pass').value];
$('signin').onclick=run(()=>A.signInWithEmailAndPassword(...creds()));
$('signup').onclick=run(()=>A.createUserWithEmailAndPassword(...creds()));
$('forgot').onclick=run(async()=>{await A.sendPasswordResetEmail(auth,$('email').value.trim());say('If that account exists, a reset email is on its way.')});
$('google').onclick=run(async()=>{
  if(!native)return A.signInWithPopup(auth,new A.GoogleAuthProvider());
  const r=await window.Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle();
  await A.signInWithCredential(auth,A.GoogleAuthProvider.credential(r.credential.idToken));
});
$('signout').onclick=run(async()=>{
  await sync();
  if(native)await window.Capacitor.Plugins.FirebaseAuthentication.signOut();
  await A.signOut(auth);say('Signed out.');
});
start();
setInterval(()=>auth?document.hidden||sync():start(),10000);
document.addEventListener('visibilitychange',()=>sync());
