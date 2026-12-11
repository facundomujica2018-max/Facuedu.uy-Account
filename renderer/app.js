const show = m => { const r = document.getElementById('root'); r.innerHTML = '<pre style="padding:20px;white-space:pre-wrap;font:14px monospace;color:#b3261e"></pre>'; r.firstChild.textContent = m; };
addEventListener('error', e => show('Error: ' + e.message));
addEventListener('unhandledrejection', e => show('Error: ' + (e.reason?.stack || e.reason)));
const V = 'https://www.gstatic.com/firebasejs/10.14.1/';
let A, F, auth, db;
try {
  const { initializeApp } = await import(V + 'firebase-app.js');
  A = await import(V + 'firebase-auth.js');
  F = await import(V + 'firebase-firestore.js');
  const app = initializeApp({
    apiKey: "AIzaSyAgvjexi9aGWuelBY21pSSvX-IqbRaR1sA", authDomain: "facueducorporation.firebaseapp.com",
    projectId: "facueducorporation", storageBucket: "facueducorporation.firebasestorage.app",
    messagingSenderId: "413505768292", appId: "1:413505768292:web:177055456a55c50d988871" });
  auth = A.getAuth(app);
  db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
} catch (e) { show('No se pudo cargar Firebase. Revisá tu conexión a internet.\n\n' + e); throw e; }
const APPS = [
  { id: 'search', name: 'Facuedu.uy Search', desc: 'El buscador de Facuedu.uy.', color: '#1d6b57', url: 'https://facuedusearch.netlify.app/' },
  { id: 'colab', name: 'Colaboraciones Facuedu', desc: 'Apoyá el proyecto con una colaboración.', color: '#b7791f', url: 'https://colaboracionesfacuedu.netlify.app/' }];
const ICONS = {
  inicio: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  apps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  fan: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  config: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  heart: '<path d="M12 21s-7-4.5-9.3-9A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 6c-2.3 4.5-9.3 9-9.3 9z"/>',
  arrow: '<path d="M7 17L17 7M8 7h9v9"/>' };
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const DONATE = 'https://colaboracionesfacuedu.netlify.app/';
const $ = s => document.querySelector(s), esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = JSON.parse(localStorage.fce || '{}');
S.settings ||= { theme: 'light', twoStep: false, disabled: [], newsletter: true, first: '', last: '', photo: '', extra: { redes: '', paginas: '', sobrenombres: '' } };
S.sessions ||= []; S.used ||= {}; S.chat ||= [];
const local = () => localStorage.fce = JSON.stringify(S);
let pushT;
function push() { const u = auth?.currentUser; if (!u) return; clearTimeout(pushT); pushT = setTimeout(() => F.updateDoc(F.doc(db, 'users', u.uid), { settings: S.settings }).catch(e => console.warn('sync', e.code)), 700); }
const save = () => { local(); push(); };
const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() { const a = crypto.getRandomValues(new Uint8Array(10)); return 'FCE-pR5:' + [...a].map(n => alphabet[n % 31]).join(''); }
let cfg = {}, tab = 'inicio', unsub, askDel = false;
const av = (cls = '') => { const u = S.settings.photo || S.profile?.photoURL, n = (S.settings.first || S.profile?.displayName || '?')[0].toUpperCase(); return u ? `<img class="av ${cls}" src="${esc(u)}" alt="">` : `<span class="av ini ${cls}">${esc(n)}</span>`; };
const dn = () => (S.settings.first || S.settings.last) ? `${S.settings.first} ${S.settings.last}`.trim() : S.profile?.displayName || 'Cuenta';

async function loadRemote(method) {
  const u = auth.currentUser; if (!u) return;
  try {
    const ref = F.doc(db, 'users', u.uid), snap = await F.getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      S.profile = { uid: u.uid, email: d.email || u.email || '', displayName: d.displayName || '', photoURL: d.photoURL || '' };
      if (d.settings) S.settings = { ...S.settings, ...d.settings, extra: { ...S.settings.extra, ...(d.settings.extra || {}) } };
    } else {
      S.profile = { uid: u.uid, email: u.email || '', displayName: u.displayName || '', photoURL: u.photoURL || '' };
      S.settings.first ||= S.profile.displayName.split(' ')[0]; S.settings.last ||= S.profile.displayName.split(' ').slice(1).join(' ');
      await F.setDoc(ref, { email: S.profile.email, displayName: S.profile.displayName, photoURL: S.profile.photoURL, settings: S.settings });
    }
    if (method) await F.addDoc(F.collection(db, 'users', u.uid, 'sessions'), { at: F.serverTimestamp(), method, device: String(navigator.platform || '').slice(0, 40) });
    const q = await F.getDocs(F.query(F.collection(db, 'users', u.uid, 'sessions'), F.orderBy('at', 'desc'), F.limit(6)));
    S.sessions = q.docs.map(x => { const s = x.data(); return { at: s.at?.toMillis?.() || Date.now(), method: s.method || 'web', note: s.device ? 'App en ' + s.device : 'Vinculación de la app' }; });
    local();
  } catch (e) { console.warn('loadRemote', e); }
}
function listen() {
  unsub?.(); if (S.profile) return;
  S.code ||= newCode(); local();
  const err = m => { const el = $('#linkerr'); if (el) el.textContent = m; };
  unsub = F.onSnapshot(F.doc(db, 'links', S.code), async snap => {
    if (!snap.exists()) return; const d = snap.data(); unsub();
    try {
      if (d.type === 'google') await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(d.idToken || null, d.accessToken || null));
      else await A.signInWithEmailLink(auth, d.email, d.link);
      F.deleteDoc(snap.ref).catch(() => {});
      delete S.code; await loadRemote(d.type); local(); render();
    } catch (e) { delete S.code; local(); render(); setTimeout(() => err('No se pudo iniciar sesión con el código (' + (e.code || e.message) + '). Probá de nuevo.'), 50); }
  }, e => err('Sin conexión con Firestore: ' + e.code));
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
  apps: () => `<h2>Apps</h2><p class="sub">Elegí a dónde querés entrar. Se abren con tu cuenta, sin iniciar sesión a mano.</p><div class="grid">${APPS.map(a => { const off = S.settings.disabled.includes(a.id), used = S.used[a.id]; return `<article class="appcard${off ? ' off' : ''}"><div class="tile" style="--c:${a.color}">${esc(a.name[0])}</div><div class="meta"><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div><div class="foot"><span class="badge ${off ? 'bad' : used ? 'ok' : 'new'}">${off ? 'Desactivada' : used ? 'Usada el ' + new Date(used).toLocaleDateString('es-UY') : 'Sin usar'}</span><button class="btn" data-open="${a.id}" ${off ? 'disabled' : ''}>Abrir ${ic('arrow', 16)}</button></div></article>`; }).join('')}</div>`,
  fan: () => `<h2>FAN</h2><div class="chat">${S.chat.map(m => `<div class="m ${m.r}">${esc(m.t)}${m.img ? `<img src="${esc(m.img)}" alt="Imagen generada por FAN">` : ''}</div>`).join('') || '<p class="mut">Conversá, pedile una imagen o decile "Abrir Search con mi cuenta".</p>'}</div><div class="row"><input id="q" placeholder="Escribile a FAN" style="flex:1;margin:0"><button class="btn" id="ask">Enviar</button></div>`,
  config: () => { const s = S.settings; return `<h2>Configuración</h2>
  <div class="card"><h3>Perfil</h3><div class="row">${av()}<input type="file" id="ph" accept="image/*"></div>
  <label>Nombre</label><input id="f1" value="${esc(s.first)}"><label>Apellido</label><input id="f2" value="${esc(s.last)}"></div>
  <div class="card"><h3>Datos personales</h3><label>Redes</label><input id="x1" value="${esc(s.extra.redes)}"><label>Páginas personales</label><input id="x2" value="${esc(s.extra.paginas)}"><label>Sobrenombres</label><input id="x3" value="${esc(s.extra.sobrenombres)}"><button class="btn" id="sv">Guardar cambios</button></div>
  <div class="card"><h3>Apariencia</h3><button class="btn sec" id="th">Cambiar a modo ${s.theme === 'dark' ? 'claro' : 'oscuro'}</button></div>
  <div class="card"><h3>Seguridad</h3><label><input type="checkbox" id="ts" ${s.twoStep ? 'checked' : ''} style="width:auto"> Verificación en 2 pasos</label><p class="mut" style="font-size:13px;margin:8px 0 0">Se guarda tu preferencia en tu cuenta. Para proteger el acceso con Google, activá la verificación en 2 pasos en tu cuenta de Google.</p></div>
  <div class="card"><h3>Apps de Facuedu.uy</h3>${APPS.map(a => `<label><input type="checkbox" data-dis="${a.id}" ${s.disabled.includes(a.id) ? '' : 'checked'} style="width:auto"> ${esc(a.name)} activada</label><br>`).join('')}</div>
  <div class="card"><h3>Newsletter</h3><button class="btn sec" id="nl">${s.newsletter ? 'Eliminar newsletter de Facuedu.uy' : 'Volver a suscribirme'}</button></div>
  <div class="card"><h3>Zona de riesgo</h3>${askDel ? `<p class="mut">Se borrarán tu cuenta y tus datos de Facuedu.uy. No se puede deshacer. Escribí <b>ELIMINAR</b> para confirmar.</p><input id="delc" autocomplete="off"><div class="row"><button class="btn danger" id="delgo">Eliminar definitivamente</button><button class="btn sec" id="delno">Cancelar</button></div><p id="delmsg" style="color:#b3261e;font-size:13px"></p>` : `<button class="btn danger" id="del">Eliminar cuenta de Facuedu.uy</button> <button class="btn sec" id="out">Cerrar sesión en esta app</button>`}</div>`; }
};
function link() { return `<div class="app" style="display:block;max-width:560px;margin:8vh auto;padding:20px"><img src="logo.png" alt="Facuedu.uy Account" style="width:96px;display:block;margin:0 auto 12px"><h2 style="text-align:center">Vincular tu cuenta</h2>
<div class="card"><p>1. Abrí la página de inicio de sesión e ingresá con Google o con enlace mágico.</p><button class="btn" id="web">Abrir página de inicio de sesión</button>
<p>2. Pegá este código en la página:</p><div class="code">${esc(S.code)}</div><p class="mut">3. Esperá: esta pantalla se actualiza sola cuando se vincule.</p><p id="linkerr" style="color:#b3261e;font-size:13px"></p></div></div>`; }

function render() {
  document.documentElement.dataset.theme = S.settings.theme;
  const root = $('#root');
  if (!S.profile) { listen(); root.innerHTML = link(); $('#web').onclick = () => window.api.openExternal(cfg.loginUrl); return; }
  const items = [['inicio', 'Inicio'], ['apps', 'Apps'], ['fan', 'FAN'], ['config', 'Configuración']];
  root.innerHTML = `<div class="app"><nav aria-label="Navegación principal"><div class="brand"><img src="logo.png" alt=""><div><strong>Facuedu.uy</strong><span>Account</span></div></div><p class="navlabel">Menú</p>${items.map(([k, l]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}"${tab === k ? ' aria-current="page"' : ''}>${ic(k)}<span>${l}</span></button>`).join('')}<span class="gap"></span><button class="don" id="don">${ic('heart')}<span>Donar</span></button><div class="usercard">${av('sm')}<div><b>${esc(dn())}</b><small>${esc(S.profile.email)}</small></div></div></nav><main>${views[tab]()}</main></div>`;
  root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; render(); });
  $('#don').onclick = () => window.api.openExternal(DONATE);
  root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { openApp(APPS.find(a => a.id === b.dataset.open)); render(); });
  const ask = $('#ask'); if (ask) { const go = () => { const v = $('#q').value.trim(); if (!v) return; tab = 'fan'; fan(v); }; ask.onclick = go; $('#q').onkeydown = e => e.key === 'Enter' && go(); }
  if (tab === 'config') bindConfig();
}
function bindConfig() {
  const s = S.settings;
  $('#ph').onchange = e => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 256 / Math.max(img.width, img.height)); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); s.photo = c.toDataURL('image/jpeg', 0.82); URL.revokeObjectURL(img.src); save(); render(); }; img.src = URL.createObjectURL(f); };
  $('#sv').onclick = () => { s.first = $('#f1').value; s.last = $('#f2').value; s.extra = { redes: $('#x1').value, paginas: $('#x2').value, sobrenombres: $('#x3').value }; save(); render(); };
  $('#th').onclick = () => { s.theme = s.theme === 'dark' ? 'light' : 'dark'; save(); render(); };
  $('#ts').onchange = e => { s.twoStep = e.target.checked; save(); };
  document.querySelectorAll('[data-dis]').forEach(c => c.onchange = () => { s.disabled = s.disabled.filter(i => i !== c.dataset.dis); if (!c.checked) s.disabled.push(c.dataset.dis); save(); });
  $('#nl').onclick = () => { s.newsletter = !s.newsletter; save(); render(); };
  if ($('#out')) $('#out').onclick = async () => { unsub?.(); await A.signOut(auth).catch(() => {}); delete S.profile; delete S.code; local(); render(); };
  if ($('#del')) $('#del').onclick = () => { askDel = true; render(); };
  if ($('#delno')) $('#delno').onclick = () => { askDel = false; render(); };
  if ($('#delgo')) $('#delgo').onclick = async () => {
    const msg = t => $('#delmsg').textContent = t;
    if ($('#delc').value.trim() !== 'ELIMINAR') return msg('Escribí ELIMINAR para confirmar.');
    msg('Eliminando…');
    try {
      const u = auth.currentUser;
      if (Date.now() - new Date(u.metadata.lastSignInTime).getTime() > 4 * 60 * 1000) return msg('Por seguridad: cerrá sesión en la app, volvé a vincular tu cuenta y eliminá la cuenta enseguida.');
      const ss = await F.getDocs(F.collection(db, 'users', u.uid, 'sessions')); await Promise.all(ss.docs.map(x => F.deleteDoc(x.ref)));
      await F.deleteDoc(F.doc(db, 'users', u.uid));
      await A.deleteUser(u); localStorage.removeItem('fce');
      S = { settings: { ...S.settings, first: '', last: '', photo: '', extra: { redes: '', paginas: '', sobrenombres: '' }, disabled: [], newsletter: true }, sessions: [], used: {}, chat: [] };
      askDel = false; local(); render();
    } catch (e) { msg(e.code === 'auth/requires-recent-login' ? 'Por seguridad: cerrá sesión en la app, volvé a vincular y eliminá la cuenta enseguida.' : 'No se pudo eliminar: ' + (e.message || e.code)); }
  };
}
await (async () => {
  cfg = await window.api.config();
  await new Promise(r => { const un = A.onAuthStateChanged(auth, () => { un(); r(); }); });
  if (auth.currentUser) await loadRemote(); else if (S.profile) { delete S.profile; local(); }
  render();
})();
