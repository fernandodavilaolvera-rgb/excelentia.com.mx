/* Barra de la plataforma Pharmacur: un solo menú arriba en todas las páginas (misma cuenta y misma sesión). */
(function () {
  const MODS = [
    { id: 'inicio', t: 'Inicio', url: '/pharmacur/' },
    { id: 'acervo', t: 'Acervo documental', url: '/licitaciones/acervo.html' },
    { id: 'resumen', t: 'Resumen de convocatoria', url: '/licitaciones/resumen-convocatoria-v2.html' },
    { id: 'convocatorias', t: 'Convocatorias del giro', url: '/licitaciones/convocatorias-giro.html' },
    { id: 'tablero', t: 'Tablero de Dirección', url: '/licitaciones/tablero.html' }
  ];
  const ruta = location.pathname.replace(/index\.html$/, '');
  const actual = (MODS.find(m => m.id !== 'inicio' && ruta.endsWith(m.url.split('/').pop())) || MODS[0]).id;
  const css = `.pm-barra{position:sticky;top:0;z-index:50;background:#0d1b3e;border-bottom:2px solid #4a9fd4;font-family:'Manrope',sans-serif}
.pm-in{max-width:1100px;margin:0 auto;display:flex;align-items:center;gap:.2rem;padding:0 .8rem;overflow-x:auto;white-space:nowrap}
.pm-marca{color:#fff;font-weight:800;font-size:13px;text-decoration:none;padding:.55rem .7rem .55rem 0;margin-right:.3rem;border-right:1px solid rgba(255,255,255,.2)}
.pm-marca span{color:#4a9fd4}
.pm-tab{color:#cfe0f5;font-size:12.5px;font-weight:600;text-decoration:none;padding:.55rem .65rem;border-bottom:3px solid transparent}
.pm-tab:hover{color:#fff;background:rgba(255,255,255,.06)}
.pm-tab.on{color:#fff;border-bottom-color:#4a9fd4}
@media print{.pm-barra{display:none}}`;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  const b = document.createElement('nav'); b.className = 'pm-barra'; b.setAttribute('aria-label', 'Plataforma Pharmacur');
  b.innerHTML = `<div class="pm-in"><a class="pm-marca" href="/pharmacur/">Plataforma <span>Pharmacur</span></a>${MODS.slice(1).map(m => `<a class="pm-tab${m.id === actual ? ' on' : ''}" href="${m.url}">${m.t}</a>`).join('')}</div>`;
  document.body.insertBefore(b, document.body.firstChild);
})();
