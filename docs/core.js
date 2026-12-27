// Base común de las apps de Facuedu.uy: inicio de sesión (Firebase), datos por persona (Firestore) y verificación en 2 pasos.
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,sendSignInLinkToEmail,isSignInWithEmailLink,signInWithEmailLink,onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {initializeFirestore,collection,doc,addDoc,updateDoc,deleteDoc,onSnapshot,query,where} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const fb=initializeApp({apiKey:"AIzaSyAgvjexi9aGWuelBY21pSSvX-IqbRaR1sA",authDomain:"facueducorporation.firebaseapp.com",projectId:"facueducorporation",storageBucket:"facueducorporation.firebasestorage.app",messagingSenderId:"413505768292",appId:"1:413505768292:web:177055456a55c50d988871"});
window.__fcore=1;
export const auth=getAuth(fb),db=initializeFirestore(fb,{experimentalAutoDetectLongPolling:true});
export const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const CSS=`:root{--bg:#f3f6f4;--card:#fff;--ink:#13222c;--mut:#5b6b74;--ac:#1d6b57;--line:#dbe3df;--sun:#f0b429;--bad:#b3261e}
@media(prefers-color-scheme:dark){:root{--bg:#0d171c;--card:#16252d;--ink:#e8f0ed;--mut:#9bb0a9;--ac:#4fc4a0;--line:#25373f;--bad:#f2867d}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Segoe UI",system-ui,sans-serif}
.bar{display:flex;align-items:center;gap:10px;padding:10px 16px;background:var(--card);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}.sp{flex:1}.who{font-size:13px}
.wrap{max-width:900px;margin:0 auto;padding:20px 16px 60px}.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px #13222c14}
.btn{font:inherit;font-weight:600;background:var(--ac);color:#fff;border:0;border-radius:9px;padding:9px 14px;cursor:pointer}@media(prefers-color-scheme:dark){.btn{color:#0d171c}}
.btn.sec{background:transparent;color:var(--ink);border:1px solid var(--line)}.btn.sec.on{background:var(--ac);color:#fff;border-color:var(--ac)}.btn.danger{background:var(--bad);color:#fff}
input,select,textarea{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:9px 11px;max-width:100%}textarea{width:100%;resize:vertical}
.btn:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,.item:focus-visible{outline:2px solid var(--sun);outline-offset:2px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.mut{color:var(--mut)}.err{color:var(--bad);font-size:14px}.chip{font-size:12px;font-weight:600;border-radius:99px;padding:2px 9px;background:var(--bg);color:var(--mut)}
.login{max-width:380px;margin:9vh auto;padding:0 16px;text-align:center}.login .card{text-align:left}.login input,.login .btn{width:100%;margin:6px 0}
.split{display:grid;grid-template-columns:280px 1fr;gap:14px}@media(max-width:720px){.split{grid-template-columns:1fr}}
.item{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:9px 6px;color:inherit;font:inherit;cursor:pointer}.item small{display:block;color:var(--mut);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.item.on{background:#1d6b5718}
.bar2{height:10px;border-radius:5px;background:var(--ac)}@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;
const load=src=>new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=r;document.head.appendChild(s)});
async function gate(){ // verificación en 2 pasos: solo si ya configuraste el servidor en docs/config.js
  await load('../config.js');const b=(window.FACUEDU||{}).backend;if(!b||/PEGAR_AQUI/.test(b))return;
  await load('../mfa-gate.js');window.FacueduMFA&&window.FacueduMFA.firebase(auth,onAuthStateChanged);
}
export function start({id,title,boot}){
  document.title=title+' · Facuedu.uy';const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const root=document.getElementById('root');let off=null,note='';
  const login=()=>{root.innerHTML=`<div class="login"><img src="../logo.png" alt="" width="72" height="72"><h1>${esc(title)}</h1><p class="mut">Entrá con tu cuenta de Facuedu.uy</p><div class="card"><button class="btn" id="g">Continuar con Google</button><p class="mut" style="text-align:center;margin:4px 0">o</p><input id="em" type="email" placeholder="tu@correo.com" autocomplete="email" aria-label="Correo"><button class="btn sec" id="ml">Enviarme un enlace mágico</button><p id="msg" class="err" role="status">${esc(note)}</p></div></div>`;
    const say=t=>root.querySelector('#msg').textContent=t;
    root.querySelector('#g').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>say('No se pudo iniciar con Google ('+e.code+').'));
    root.querySelector('#ml').onclick=async()=>{const e=root.querySelector('#em').value.trim();if(!e)return say('Escribí tu correo.');
      try{await sendSignInLinkToEmail(auth,e,{url:location.origin+location.pathname,handleCodeInApp:true});localStorage.fceEmail=e;say('Te enviamos un enlace. Abrilo en este mismo navegador.')}catch(x){say('No se pudo enviar el enlace ('+x.code+').')}};};
  const shell=u=>{
    root.innerHTML=`<header class="bar"><img src="../logo.png" alt="" width="32" height="32"><b>${esc(title)}</b><span class="sp"></span><span class="mut who">${esc(u.email||'')}</span><button class="btn sec" id="out">Salir</button></header><main class="wrap" id="app"></main>`;
    root.querySelector('#out').onclick=()=>signOut(auth);
    const main=root.querySelector('#app'),col=collection(db,'users',u.uid,'items');
    const banner=m=>{let b=main.querySelector('#bn');if(!b){b=document.createElement('p');b.id='bn';b.className='err';main.prepend(b)}b.textContent=m;b.hidden=!m};
    const w=p=>p.catch(e=>banner('No se pudo guardar ('+e.code+'). Revisá las reglas de Firestore.'));
    boot(main,{user:u,
      add:d=>w(addDoc(col,{...d,app:id,at:Date.now()})),update:(i,d)=>w(updateDoc(doc(col,i),d)),remove:i=>w(deleteDoc(doc(col,i))),
      watch:cb=>{off=onSnapshot(query(col,where('app','==',id)),s=>{banner('');cb(s.docs.map(x=>({id:x.id,...x.data()})))},e=>banner('No se pudieron leer tus datos ('+e.code+'). Revisá que las reglas de Firestore estén publicadas.'))}});
  };
  if(isSignInWithEmailLink(auth,location.href)){const e=localStorage.fceEmail||prompt('Confirmá tu correo');
    if(e)signInWithEmailLink(auth,e,location.href).then(()=>history.replaceState({},'',location.pathname)).catch(x=>{note='Enlace inválido o vencido ('+x.code+').';const m=root.querySelector('#msg');if(m)m.textContent=note})}
  onAuthStateChanged(auth,u=>{off&&off();off=null;u?shell(u):login()});
  gate();
}
