const show = m => { const r = document.getElementById('root'); r.innerHTML = '<pre style="padding:20px;white-space:pre-wrap;font:14px monospace;color:#b3261e"></pre>'; r.firstChild.textContent = m; };
addEventListener('error', e => show('Error: ' + e.message));
addEventListener('unhandledrejection', e => show('Error: ' + (e.reason?.stack || e.reason)));
const V = 'https://www.gstatic.com/firebasejs/10.14.1/';
let initializeApp, initializeFirestore, doc, onSnapshot, deleteDoc, db;
try {
  ({ initializeApp } = await import(V + 'firebase-app.js'));
  ({ initializeFirestore, doc, onSnapshot, deleteDoc } = await import(V + 'firebase-firestore.js'));
  db = initializeFirestore(initializeApp({
    apiKey: "AIzaSyAgvjexi9aGWuelBY21pSSvX-IqbRaR1sA", authDomain: "facueducorporation.firebaseapp.com",
    projectId: "facueducorporation", storageBucket: "facueducorporation.firebasestorage.app",
    messagingSenderId: "413505768292", appId: "1:413505768292:web:177055456a55c50d988871" }), { experimentalAutoDetectLongPolling: true });
} catch (e) { show('No se pudo cargar Firebase. Revisá tu conexión a internet.\n\n' + e); throw e; }
const APPS = [
  { id: 'search', name: 'Facuedu.uy Search', url: 'https://facuedusearch.netlify.app/' },
  { id: 'colab', name: 'Colaboraciones Facuedu', url: 'https://colaboracionesfacuedu.netlify.app/' }];
const DONATE = 'https://colaboracionesfacuedu.netlify.app/';
const $ = s => document.querySelector(s), esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = JSON.parse(localStorage.fce || '{}');
S.settings ||= { theme: 'light', twoStep: false, disabled: [], newsletter: true, first: '', last: '', photo: '', extra: { redes: '', paginas: '', sobrenombres: '' } };
S.sessions ||= []; S.used ||= {}; S.chat ||= [];
const save = () => localStorage.fce = JSON.stringify(S);
const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() { const a = crypto.getRandomValues(new Uint8Array(10)); return 'FCE-pR5:' + [...a].map(n => alphabet[n % 31]).join(''); }
let cfg = {}, tab = 'inicio', unsub;
const dn = () => (S.settings.first || S.settings.last) ? `${S.settings.first} ${S.settings.last}`.trim() : S.profile?.displayName || 'Cuenta';

function listen() {
  unsub?.(); if (S.profile) return;
  S.code ||= newCode(); save();
  unsub = onSnapshot(doc(db, 'links', S.code), snap => {
    if (!snap.exists()) return; const d = snap.data();
    S.profile = { uid: d.uid, email: d.email, displayName: d.displayName, photoURL: d.photoURL };
    S.settings.first ||= (d.displayName || '').split(' ')[0]; S.settings.last ||= (d.displayName || '').split(' ').slice(1).join(' ');
    S.sessions.unshift({ at: Date.now(), method: d.method || 'web', note: 'Vinculación de la app' });
    delete S.code; save(); deleteDoc(snap.ref).catch(() => {}); unsub(); render();
  }, err => document.querySelector('.code')?.insertAdjacentHTML('afterend', '<p style="color:#b3261e">Sin conexión con Firestore: ' + esc(err.code) + '</p>'));
}
function openApp(a) { S.used[a.id] = Date.now(); save(); if (S.settings.disabled.includes(a.id)) return alert('Esa app está desactivada en Configuración.'); window.api.openApp(a.url, S.profile); }

async function fan(text) {
  S.chat.push({ r: 'u', t: text });
  const m = text.match(/abr(?:ir|e)\s+(?:facuedu\.uy\s+)?(\w+)/i), hit = m && APPS.find(a => a.id === m[1].toLowerCase() || a.name.toLowerCase().includes(m[1].toLowerCase()));
  if (hit) { openApp(hit); S.chat.push({ r: 'f', t: `Listo, abrí ${hit.name} con tu cuenta.` }); }
  else if (!cfg.fanEndpoint) S.chat.push({ r: 'f', t: 'Todavía no tengo un modelo conectado. Poné la URL de tu backend de IA en config.json (fanEndpoint). Mientras tanto puedo abrir apps: "FAN, abrir Search".' });
  else try {
    const wantImg = /gener(?:a|á)\s+(?:una\s+)?imagen/i.test(text);
    const r = await (await fetch(cfg.fanEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: wantImg ? 'image' : 'chat', text, history: S.chat.slice(-12) }) })).json();
    S.chat.push({ r: 'f', t: r.text || '', img: r.image });
  } catch { S.chat.push({ r: 'f', t: 'No pude conectar con FAN. Revisá fanEndpoint.' }); }
  save(); render();
}

const views = {
  inicio: () => `<h2>Inicio</h2>
  <div class="card"><h3>Newsletter</h3><p class="mut">${S.settings.newsletter ? 'Estás suscripto al newsletter de Facuedu.uy.' : 'No estás suscripto.'}</p></div>
  <div class="card"><h3>Inicios de sesión recientes</h3>${S.sessions.length ? S.sessions.slice(0, 6).map(s => `<div class="row"><span>${new Date(s.at).toLocaleString('es-UY')}</span><span class="mut">${esc(s.note)} · ${esc(s.method)}</span></div>`).join('') : '<p class="mut">Todavía no hay inicios de sesión.</p>'}</div>
  <div class="card"><h3>Apps que todavía no usaste</h3><div class="row">${APPS.filter(a => !S.used[a.id]).map(a => `<button class="btn sec" data-open="${a.id}">${esc(a.name)}</button>`).join('') || '<span class="mut">Usaste todas.</span>'}</div></div>
  <div class="card"><h3>Preguntale a FAN</h3><div class="row"><input id="q" placeholder="¿Qué querés hacer?" style="flex:1;margin:0"><button class="btn" id="ask">Preguntar</button></div></div>`,
  apps: () => `<h2>Apps</h2><p class="mut">Se abren con tu cuenta, sin iniciar sesión a mano.</p><div class="grid">${APPS.map(a => `<div class="card"><h3>${esc(a.name)}</h3><p class="mut">${S.settings.disabled.includes(a.id) ? 'Desactivada' : 'Disponible'}</p><button class="btn" data-open="${a.id}">Abrir</button></div>`).join('')}</div>`,
  fan: () => `<h2>FAN</h2><div class="chat">${S.chat.map(m => `<div class="m ${m.r}">${esc(m.t)}${m.img ? `<img src="${esc(m.img)}" alt="Imagen generada por FAN">` : ''}</div>`).join('') || '<p class="mut">Conversá, pedile una imagen o decile "Abrir Search con mi cuenta".</p>'}</div><div class="row"><input id="q" placeholder="Escribile a FAN" style="flex:1;margin:0"><button class="btn" id="ask">Enviar</button></div>`,
  config: () => { const s = S.settings; return `<h2>Configuración</h2>
  <div class="card"><h3>Perfil</h3><div class="row"><img class="av" src="${esc(s.photo || S.profile?.photoURL)}" alt=""><input type="file" id="ph" accept="image/*"></div>
  <label>Nombre</label><input id="f1" value="${esc(s.first)}"><label>Apellido</label><input id="f2" value="${esc(s.last)}"></div>
  <div class="card"><h3>Datos personales</h3><label>Redes</label><input id="x1" value="${esc(s.extra.redes)}"><label>Páginas personales</label><input id="x2" value="${esc(s.extra.paginas)}"><label>Sobrenombres</label><input id="x3" value="${esc(s.extra.sobrenombres)}"><button class="btn" id="sv">Guardar cambios</button></div>
  <div class="card"><h3>Apariencia</h3><button class="btn sec" id="th">Cambiar a modo ${s.theme === 'dark' ? 'claro' : 'oscuro'}</button></div>
  <div class="card"><h3>Seguridad</h3><label><input type="checkbox" id="ts" ${s.twoStep ? 'checked' : ''} style="width:auto"> Verificación en 2 pasos</label></div>
  <div class="card"><h3>Apps de Facuedu.uy</h3>${APPS.map(a => `<label><input type="checkbox" data-dis="${a.id}" ${s.disabled.includes(a.id) ? '' : 'checked'} style="width:auto"> ${esc(a.name)} activada</label><br>`).join('')}</div>
  <div class="card"><h3>Newsletter</h3><button class="btn sec" id="nl">${s.newsletter ? 'Eliminar newsletter de Facuedu.uy' : 'Volver a suscribirme'}</button></div>
  <div class="card"><h3>Zona de riesgo</h3><button class="btn danger" id="del">Eliminar cuenta de Facuedu.uy</button> <button class="btn sec" id="out">Cerrar sesión en esta app</button></div>`; }
};
function link() { return `<div class="app" style="display:block;max-width:560px;margin:8vh auto;padding:20px"><img src="logo.png" alt="Facuedu.uy Account" style="width:96px;display:block;margin:0 auto 12px"><h2 style="text-align:center">Vincular tu cuenta</h2>
<div class="card"><p>1. Abrí la página de inicio de sesión e ingresá con Google o con enlace mágico.</p><button class="btn" id="web">Abrir página de inicio de sesión</button>
<p>2. Pegá este código en la página:</p><div class="code">${esc(S.code)}</div><p class="mut">3. Esperá: esta pantalla se actualiza sola cuando se vincule.</p></div></div>`; }

function render() {
  document.documentElement.dataset.theme = S.settings.theme;
  const root = $('#root');
  if (!S.profile) { listen(); root.innerHTML = link(); $('#web').onclick = () => window.api.openExternal(cfg.loginUrl); return; }
  root.innerHTML = `<div class="app"><nav><h1 class="brand"><img src="logo.png" alt="">Facuedu.uy Account</h1>${[['inicio', 'Inicio'], ['apps', 'Apps'], ['fan', 'FAN'], ['config', 'Configuración']].map(([k, l]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}<span class="gap"></span><button class="don" id="don">Donar</button>
  <div class="row" style="padding:10px 6px"><img class="av" style="width:34px;height:34px" src="${esc(S.settings.photo || S.profile.photoURL)}" alt=""><div style="font-size:12px">${esc(dn())}<br>${esc(S.profile.email)}</div></div></nav><main>${views[tab]()}</main></div>`;
  root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
  $('#don').onclick = () => window.api.openExternal(DONATE);
  root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { openApp(APPS.find(a => a.id === b.dataset.open)); render(); });
  const ask = $('#ask'); if (ask) { const go = () => { const v = $('#q').value.trim(); if (!v) return; tab = 'fan'; fan(v); }; ask.onclick = go; $('#q').onkeydown = e => e.key === 'Enter' && go(); }
  if (tab === 'config') bindConfig();
}
function bindConfig() {
  const s = S.settings;
  $('#ph').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { s.photo = r.result; save(); render(); }; r.readAsDataURL(f); };
  $('#sv').onclick = () => { s.first = $('#f1').value; s.last = $('#f2').value; s.extra = { redes: $('#x1').value, paginas: $('#x2').value, sobrenombres: $('#x3').value }; save(); render(); };
  $('#th').onclick = () => { s.theme = s.theme === 'dark' ? 'light' : 'dark'; save(); render(); };
  $('#ts').onchange = e => { s.twoStep = e.target.checked; save(); };
  document.querySelectorAll('[data-dis]').forEach(c => c.onchange = () => { s.disabled = s.disabled.filter(i => i !== c.dataset.dis); if (!c.checked) s.disabled.push(c.dataset.dis); save(); });
  $('#nl').onclick = () => { s.newsletter = !s.newsletter; save(); render(); };
  $('#out').onclick = () => { delete S.profile; save(); render(); };
  $('#del').onclick = () => { if (confirm('¿Eliminar tu cuenta de Facuedu.uy? Esta acción no se puede deshacer.')) { localStorage.removeItem('fce'); S = { settings: S.settings, sessions: [], used: {}, chat: [] }; save(); render(); alert('Pedido registrado en esta app. Falta conectar el backend para borrar la cuenta en el servidor.'); } };
}
cfg = await window.api.config(); render();
