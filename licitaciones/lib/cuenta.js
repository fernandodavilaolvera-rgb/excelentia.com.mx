/* Cuentas de la plataforma Pharmacur: usuario y contraseña por persona, una sola sesión para el acervo,
   el resumen de convocatoria y las convocatorias del giro. Sin datos del cliente en este archivo. */
(function () {
  const API = 'https://n8n.excelentia.com.mx/webhook/acervo-api';
  const K_TOKEN = 'pharmacur_token', K_USR = 'pharmacur_usuario', K_CLAVE = 'pharmacur_clave_temporal';
  const PERFILES = { administrador: 'Administrador', documentacion: 'Documentación Pharmacur', licitaciones: 'Licitaciones', consulta: 'Consulta' };
  const leer = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const guardar = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let usuario = null; try { usuario = JSON.parse(leer(K_USR) || 'null'); } catch (e) {}
  const css = `.cta-fondo{position:fixed;inset:0;background:rgba(13,27,62,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:1rem;font-family:'Manrope',sans-serif}
.cta-caja{background:#fff;border-radius:14px;max-width:380px;width:100%;overflow:hidden;box-shadow:0 10px 40px rgba(13,27,62,.3)}
.cta-cab{background:linear-gradient(135deg,#0d1b3e 0%,#1a3a6b 60%,#1e5096 100%);border-bottom:3px solid #4a9fd4;color:#fff;padding:.9rem 1.1rem;font-weight:800;font-size:16px}
.cta-cab small{display:block;font-weight:500;font-size:12px;color:#cfe0f5;margin-top:.15rem}
.cta-cuerpo{padding:1rem 1.1rem}
.cta-cuerpo label{display:block;font-size:12px;font-weight:700;color:#4a5068;margin:.55rem 0 .2rem}
.cta-cuerpo input{width:100%;box-sizing:border-box;font-family:inherit;font-size:14px;padding:.55rem .65rem;border:1px solid #dde1e9;border-radius:8px}
.cta-cuerpo button{margin-top:.9rem;width:100%;font-family:inherit;font-size:14px;font-weight:700;border-radius:8px;border:1px solid #1a3a6b;background:#1a3a6b;color:#fff;padding:.6rem;cursor:pointer}
.cta-cuerpo button.cta-sec{background:#fff;color:#1a3a6b;margin-top:.45rem}
.cta-msg{font-size:12.5px;color:#b3261e;min-height:1.1em;margin-top:.5rem}
.cta-nota{font-size:12.5px;color:#4a5068;background:#eef4fc;border-left:4px solid #1a3a6b;border-radius:8px;padding:.5rem .7rem}
.cta-barra{display:flex;flex-wrap:wrap;gap:.3rem .9rem;align-items:center;font-size:12.5px}
.cta-barra a{color:#fff;text-decoration:underline;cursor:pointer}`;
  function estilos() { if (document.getElementById('cta-css')) return; const s = document.createElement('style'); s.id = 'cta-css'; s.textContent = css; document.head.appendChild(s); }

  // Credencial para las llamadas: el token de la cuenta o, mientras se entregan las cuentas, la clave compartida con el nombre
  function cred() { const t = leer(K_TOKEN); if (t) return { token: t }; const c = leer(K_CLAVE); return c ? { clave: c, usuario: (usuario && usuario.nombre) || '' } : {}; }
  async function api(body) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign(cred(), body)) });
    const j = await r.json().catch(() => ({ ok: false, error: 'Respuesta no válida del servidor' }));
    if (j.sesion === false) { limpiar(); const e = new Error(j.error || 'Tu sesión terminó'); e.sinSesion = true; throw e; }
    if (!j.ok) throw new Error(j.error || 'No se pudo completar');
    return j;
  }
  function limpiar() { guardar(K_TOKEN, ''); guardar(K_USR, ''); guardar(K_CLAVE, ''); usuario = null; }
  function modal(html) {
    estilos();
    const f = document.createElement('div'); f.className = 'cta-fondo'; f.innerHTML = `<div class="cta-caja">${html}</div>`;
    document.body.appendChild(f); return f;
  }
  // Pide usuario y contraseña; resuelve con el usuario cuando entra
  function pedirEntrada(aviso) {
    return new Promise(ok => {
      const f = modal(`<div class="cta-cab">Plataforma Pharmacur<small>Entra con tu usuario y contraseña</small></div>
        <div class="cta-cuerpo">${aviso ? `<div class="cta-nota">${esc(aviso)}</div>` : ''}
        <label>Usuario</label><input id="cta-u" autocomplete="username" autocapitalize="none">
        <label>Contraseña</label><input id="cta-p" type="password" autocomplete="current-password">
        <button id="cta-b">Entrar</button><div class="cta-msg" id="cta-m"></div>
        <div style="font-size:11.5px;color:#8a90a0;margin-top:.4rem">¿Olvidaste tu contraseña? Pídele al administrador de la plataforma que la restablezca.</div>
        <div style="font-size:12px;margin-top:.7rem;border-top:1px solid #eef1f6;padding-top:.6rem">¿Todavía no tienes usuario? <a id="cta-l" style="color:#1e5096;text-decoration:underline;cursor:pointer">Entra con la clave de Pharmacur</a></div>
        <div id="cta-leg" style="display:none"><label>Clave de Pharmacur</label><input id="cta-c" type="password"><label>Tu nombre</label><input id="cta-n"><button id="cta-bl" class="cta-sec">Entrar con la clave</button></div></div>`);
      const u = f.querySelector('#cta-u'), p = f.querySelector('#cta-p'), b = f.querySelector('#cta-b'), m = f.querySelector('#cta-m');
      const ir = async () => {
        if (!u.value.trim() || !p.value) { m.textContent = 'Escribe tu usuario y tu contraseña.'; return; }
        b.disabled = true; m.textContent = '';
        try {
          const j = await api({ accion: 'login', usuario: u.value.trim(), contrasena: p.value, token: '' });
          guardar(K_TOKEN, j.token); usuario = j.usuario; guardar(K_USR, JSON.stringify(usuario));
          f.remove();
          if (usuario.debe_cambiar) await cambiar(true);
          ok(usuario);
        } catch (e) { m.textContent = e.message; b.disabled = false; }
      };
      b.onclick = ir; [u, p].forEach(x => x.onkeydown = e => { if (e.key === 'Enter') ir(); });
      f.querySelector('#cta-l').onclick = () => { f.querySelector('#cta-leg').style.display = ''; f.querySelector('#cta-c').focus(); };
      f.querySelector('#cta-bl').onclick = async () => {
        const c = f.querySelector('#cta-c').value.trim(), n = f.querySelector('#cta-n').value.trim();
        if (!c || !n) { m.textContent = 'Escribe la clave y tu nombre.'; return; }
        try {
          guardar(K_TOKEN, ''); guardar(K_CLAVE, c); usuario = { nombre: n };
          const j = await api({ accion: 'yo', clave: c, usuario: n });
          usuario = Object.assign({}, j.usuario, { nombre: n, legado: true }); guardar(K_USR, JSON.stringify(usuario));
          f.remove(); ok(usuario);
        } catch (e) { guardar(K_CLAVE, ''); m.textContent = 'La clave no es correcta.'; }
      };
      setTimeout(() => u.focus(), 50);
    });
  }
  // Cambio de contraseña (obligatorio la primera vez)
  function cambiar(obligatorio) {
    return new Promise(ok => {
      const f = modal(`<div class="cta-cab">Cambiar contraseña<small>${obligatorio ? 'Es tu primera entrada: elige una contraseña propia' : 'Al menos 8 caracteres'}</small></div>
        <div class="cta-cuerpo"><label>Contraseña actual</label><input id="cta-a" type="password" autocomplete="current-password">
        <label>Contraseña nueva (mínimo 8 caracteres)</label><input id="cta-n" type="password" autocomplete="new-password">
        <label>Repite la contraseña nueva</label><input id="cta-r" type="password" autocomplete="new-password">
        <button id="cta-b">Guardar contraseña</button>${obligatorio ? '' : '<button class="cta-sec" id="cta-c">Cancelar</button>'}<div class="cta-msg" id="cta-m"></div></div>`);
      const g = id => f.querySelector(id), m = g('#cta-m');
      if (!obligatorio) g('#cta-c').onclick = () => { f.remove(); ok(false); };
      g('#cta-b').onclick = async () => {
        const a = g('#cta-a').value, n = g('#cta-n').value, r = g('#cta-r').value;
        if (n.length < 8) { m.textContent = 'La contraseña nueva debe tener al menos 8 caracteres.'; return; }
        if (n !== r) { m.textContent = 'Las dos contraseñas nuevas no coinciden.'; return; }
        if (n === a) { m.textContent = 'La nueva debe ser distinta a la actual.'; return; }
        g('#cta-b').disabled = true;
        try { await api({ accion: 'cambiar_contrasena', datos: { actual: a, nueva: n } }); if (usuario) { usuario.debe_cambiar = false; guardar(K_USR, JSON.stringify(usuario)); } f.remove(); ok(true); }
        catch (e) { m.textContent = e.message; g('#cta-b').disabled = false; }
      };
    });
  }
  // Devuelve el usuario con sesión válida; si no hay, pide entrar
  async function asegurar() {
    if (leer(K_TOKEN) || leer(K_CLAVE)) {
      try { const j = await api({ accion: 'yo' }); usuario = leer(K_TOKEN) ? j.usuario : Object.assign({}, j.usuario, { nombre: (usuario && usuario.nombre) || j.usuario.nombre, legado: true }); guardar(K_USR, JSON.stringify(usuario)); if (usuario.debe_cambiar) await cambiar(true); return usuario; }
      catch (e) { if (!e.sinSesion) throw e; }
    }
    return pedirEntrada();
  }
  async function salir() { try { await api({ accion: 'salir' }); } catch (e) {} limpiar(); location.reload(); }
  // Barra con el nombre, el perfil y las ligas para cambiar contraseña y salir
  function barra(el) {
    if (!el || !usuario) return;
    estilos();
    el.innerHTML = `<span class="cta-barra"><span>Usuario: <b>${esc(usuario.nombre)}</b> · ${usuario.legado ? 'clave temporal de Pharmacur' : esc(PERFILES[usuario.perfil] || usuario.perfil)}</span>${usuario.legado ? '' : '<a data-c="1">Cambiar contraseña</a>'}<a data-s="1">Salir</a></span>`;
    if (!usuario.legado) el.querySelector('[data-c]').onclick = () => cambiar(false);
    el.querySelector('[data-s]').onclick = salir;
  }
  const puede = (...perfiles) => !!usuario && perfiles.includes(usuario.perfil);
  window.CUENTA = { api, cred, asegurar, salir, barra, cambiar, puede, pedirEntrada, PERFILES, get token() { return leer(K_TOKEN) || leer(K_CLAVE); }, get usuario() { return usuario; } };
})();
