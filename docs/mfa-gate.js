/*
 * Facuedu.uy — Verificación en 2 pasos para cualquier página.
 * Uso (Supabase):  FacueduMFA.supabase(sb, "https://TU-PROYECTO.supabase.co");
 * Uso (Firebase):  FacueduMFA.firebase(auth, onAuthStateChanged);
 * La dirección del servidor se lee de config.js (mismo lugar que este archivo).
 */
(function () {
  var me = document.currentScript, BASE = me ? me.src.replace(/[^/]*$/, '') : '';
  var HOURS = 12, running = null;
  var ERR = {
    bad_code: 'Código incorrecto.', too_many_attempts: 'Demasiados intentos. Esperá 10 minutos.',
    unauthenticated: 'Tu sesión venció. Cerrá sesión y volvé a entrar.',
    email_not_verified: 'Confirmá tu correo electrónico para poder usar tu cuenta.',
    email_required: 'Tu cuenta no tiene un correo asociado.'
  };

  function cfg() {
    return new Promise(function (ok) {
      if (window.FACUEDU && window.FACUEDU.backend) return ok();
      var s = document.createElement('script'); s.src = BASE + 'config.js'; s.onload = s.onerror = function () { ok(); }; document.head.appendChild(s);
    });
  }
  function call(action, data) {
    return cfg().then(function () {
      var url = (window.FACUEDU || {}).backend;
      if (!url || /PEGAR_AQUI/.test(url)) throw new Error('Falta la dirección del servidor en config.js');
      return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action }, data)) }).then(function (r) { return r.json(); });
    });
  }
  function until() { try { return JSON.parse(localStorage.fce_mfa_ok || '{}'); } catch (e) { return {}; } }
  function passed(uid) { return (until()[uid] || 0) > Date.now(); }
  function remember(uid) { var m = until(); m[uid] = Date.now() + HOURS * 3600 * 1000; try { localStorage.fce_mfa_ok = JSON.stringify(m); } catch (e) {} }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function screen(html) {
    var w = document.getElementById('fcemfa') || document.createElement('div');
    w.id = 'fcemfa';
    w.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:#0d171cf5;font:16px/1.5 "Segoe UI",system-ui,sans-serif;color:#13222c';
    w.innerHTML = '<div role="dialog" aria-modal="true" style="background:#fff;border-radius:14px;padding:24px;width:min(380px,100%);box-shadow:0 20px 60px #0008"><img src="' + BASE + 'logo.png" alt="" width="56" height="56" style="display:block;margin:0 auto 10px">' + html + '</div>';
    document.body.appendChild(w);
    return w;
  }
  function close() { var w = document.getElementById('fcemfa'); if (w) w.remove(); }
  var btn = 'font:inherit;font-weight:600;border:0;border-radius:9px;padding:10px 14px;cursor:pointer;width:100%;margin-top:8px;';

  function data(o) {
    return Promise.resolve(o.getToken()).then(function (t) {
      return o.provider === 'supabase' ? { provider: 'supabase', supabaseUrl: o.supabaseUrl, accessToken: t } : { provider: 'firebase', idToken: t };
    });
  }
  function fatal(o, msg) {
    var w = screen('<h2 style="margin:0 0 6px;font-size:20px;text-align:center">No se pudo verificar tu cuenta</h2><p style="margin:0 0 6px;color:#5b6b74;text-align:center">' + esc(msg) + '</p><button id="fr" style="' + btn + 'background:#1d6b57;color:#fff">Reintentar</button><button id="fo" style="' + btn + 'background:#fff;color:#13222c;border:1px solid #d8e0dc">Cerrar sesión</button>');
    w.querySelector('#fr').onclick = function () { running = null; check(o); };
    w.querySelector('#fo').onclick = function () { Promise.resolve(o.signOut()).then(close, close); };
  }
  function ask(o) {
    var w = screen('<h2 style="margin:0 0 6px;font-size:20px;text-align:center">Verificación en 2 pasos</h2><p style="margin:0 0 10px;color:#5b6b74;text-align:center">Ingresá el código de 6 dígitos de tu app autenticadora.</p><input id="fc" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Código de 6 dígitos" style="font:inherit;width:100%;padding:10px;border:1px solid #d8e0dc;border-radius:9px;text-align:center;letter-spacing:4px"><p id="fe" style="color:#b3261e;font-size:13px;min-height:20px;margin:6px 0 0;text-align:center"></p><button id="fg" style="' + btn + 'background:#1d6b57;color:#fff">Entrar</button><button id="fo" style="' + btn + 'background:#fff;color:#13222c;border:1px solid #d8e0dc">Cerrar sesión</button>');
    var inp = w.querySelector('#fc'), e = w.querySelector('#fe'), g = w.querySelector('#fg'); inp.focus();
    function go() {
      g.disabled = true; e.textContent = '';
      data(o).then(function (d) { d.totp = inp.value.trim(); return call('mfaVerify', d); }).then(function (r) {
        if (r.error) { e.textContent = ERR[r.error] || r.error; g.disabled = false; return; }
        remember(o.uid); close();
      }).catch(function () { e.textContent = 'No hay conexión con el servidor.'; g.disabled = false; });
    }
    g.onclick = go; inp.onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
    w.querySelector('#fo').onclick = function () { Promise.resolve(o.signOut()).then(close, close); };
  }
  function check(o) {
    if (!o || !o.uid || passed(o.uid)) return Promise.resolve();
    if (running) return running;
    screen('<p style="margin:0;text-align:center;color:#5b6b74">Verificando tu cuenta…</p>');
    running = data(o).then(function (d) { return call('mfaStatus', d); }).then(function (s) {
      if (s.error) return fatal(o, ERR[s.error] || s.error);
      if (!s.enabled) return close();
      ask(o);
    }).catch(function (err) { fatal(o, 'No hay conexión con el servidor (' + (err.message || err) + ').'); }).then(function () { running = null; });
    return running;
  }

  window.FacueduMFA = {
    check: check,
    supabase: function (sb, url) {
      function run(s) {
        if (!s || !s.user) return;
        setTimeout(function () {
          check({ provider: 'supabase', supabaseUrl: url, uid: 'sb:' + s.user.id,
            getToken: function () { return sb.auth.getSession().then(function (r) { return r.data.session && r.data.session.access_token; }); },
            signOut: function () { return sb.auth.signOut(); } });
        }, 0);
      }
      sb.auth.onAuthStateChange(function (ev, s) { run(s); });
      sb.auth.getSession().then(function (r) { run(r.data.session); });
    },
    firebase: function (auth, onAuthStateChanged) {
      onAuthStateChanged(auth, function (u) {
        if (!u) return;
        check({ provider: 'firebase', uid: 'fb:' + u.uid, getToken: function () { return u.getIdToken(true); }, signOut: function () { return auth.signOut(); } });
      });
    }
  };
})();
