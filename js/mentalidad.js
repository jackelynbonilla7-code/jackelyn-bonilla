/* =====================================================================
   mentalidad.js · ventana “Mentalidad” (inspirada en las ideas de Hábitos atómicos y
   Trading en la zona). Todo es educativo y simulado; los datos se guardan solo en tu navegador.
   ===================================================================== */
(function () {
  'use strict';
  const { $, $$, store } = window.JB;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p && p.appendChild(e); return e; };
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fmt = (v, dec) => v.toLocaleString('es', { maximumFractionDigits: dec == null ? 2 : dec });
  const RING = 2 * Math.PI * 32;
  function ring(id, pct) { const c = $('#' + id); c.style.strokeDasharray = RING; c.style.strokeDashoffset = RING * (1 - pct); }

  /* ---------- Pestañas ---------- */
  const tabs = $$('#mindTabs button');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => { let n = null; if (e.key === 'ArrowRight') n = (i + 1) % tabs.length; if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length; if (n !== null) { e.preventDefault(); select(n); tabs[n].focus(); } });
  });
  function select(i) {
    tabs.forEach((x, k) => { const on = k === i; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.dataset.p).hidden = !on; });
    const p = $('#' + tabs[i].dataset.p); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
    const id = tabs[i].dataset.p; if (id === 'mdP1') drawEff();
  }

  /* ---------- 1) Efecto 1 % ---------- */
  const eff = $('#effChart'), days = $('#effDays');
  function drawEff() {
    const d = +days.value, up = Math.pow(1.01, d), dn = Math.pow(0.99, d);
    $('#effDaysOut').textContent = d; $('#effUp').textContent = '×' + fmt(up, up < 10 ? 2 : 1); $('#effDn').textContent = '×' + fmt(dn, 3);
    eff.replaceChildren(); const L = 44, R = 14, T = 16, B = 30, W = 520, H = 320, half = (H - T - B) / 2, mid = T + half, sc = half / 3.75;
    const X = i => L + (W - L - R) * i / 365, Y = v => mid - Math.log(v) * sc;
    [-3, -2, -1, 0, 1, 2, 3].forEach(k => { const y = mid - k * sc; el('line', { x1: L, x2: W - R, y1: y, y2: y, stroke: k === 0 ? 'rgba(196,181,253,.5)' : 'rgba(167,139,250,.12)', 'stroke-dasharray': k === 0 ? '4 4' : '' }, eff); const v = Math.exp(k); el('text', { x: L - 6, y: y + 4, fill: '#8f82b3', 'font-size': 10.5, 'text-anchor': 'end' }, eff, '×' + (v >= 1 ? fmt(v, v < 10 ? 1 : 0) : fmt(v, 2))); });
    [0, 90, 180, 270, 365].forEach(i => el('text', { x: X(i), y: H - 8, fill: '#8f82b3', 'font-size': 10.5, 'text-anchor': 'middle' }, eff, i === 0 ? 'Día 0' : i));
    const path = f => { let s = ''; for (let i = 0; i <= 365; i += 5) s += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(f(i)).toFixed(1); return s; };
    const area = el('path', { d: path(i => Math.pow(1.01, i)) + 'L' + X(365) + ' ' + mid + 'L' + X(0) + ' ' + mid + 'Z', fill: 'rgba(168,85,247,.14)' }, eff);
    el('path', { d: path(i => Math.pow(0.99, i)), fill: 'none', stroke: '#fb7185', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, eff);
    el('path', { d: path(i => Math.pow(1.01, i)), fill: 'none', stroke: '#c4b5fd', 'stroke-width': 3, 'stroke-linecap': 'round', filter: 'url(#glowF)' }, eff);
    el('line', { x1: X(d), x2: X(d), y1: T, y2: H - B, stroke: '#fff', 'stroke-dasharray': '3 4', opacity: .5 }, eff);
    el('circle', { cx: X(d), cy: Y(up), r: 6, fill: '#fff', filter: 'url(#glowF)' }, eff); el('circle', { cx: X(d), cy: Y(dn), r: 5, fill: '#fb7185' }, eff);
  }
  days.addEventListener('input', drawEff); drawEff();

  /* ---------- 2) Hábitos ---------- */
  const HK = 'jb-habits';
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() - (6 - i)); return d; });
  const DN = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  let hs = store.get(HK, null) || { identity: '', list: [
    { id: 'h1', name: 'Leer 2 páginas', two: 'Abrir el libro', done: {}, example: true },
    { id: 'h2', name: 'Estudiar 25 minutos', two: 'Abrir mi cuaderno y leer una página', done: {}, example: true },
    { id: 'h3', name: 'Moverme 10 minutos', two: 'Ponerme la ropa deportiva', done: {}, example: true }] };
  const saveH = () => store.set(HK, hs);
  function streak(h) { let s = 0, d = new Date(today); if (!h.done[dk(d)]) d.setDate(d.getDate() - 1); while (h.done[dk(d)]) { s++; d.setDate(d.getDate() - 1); } return s; }
  function renderHabits() {
    const box = $('#habList'); box.replaceChildren();
    const head = document.createElement('div'); head.className = 'hab-row hab-hd'; head.setAttribute('role', 'row');
    head.innerHTML = '<span role="columnheader">Hábito</span>' + last7.map(d => '<span role="columnheader" class="' + (dk(d) === dk(today) ? 'tod' : '') + '">' + DN[d.getDay()] + '<small>' + d.getDate() + '</small></span>').join('') + '<span role="columnheader">Racha</span><span></span>';
    box.appendChild(head); let done = 0, tot = 0;
    hs.list.forEach(h => {
      const row = document.createElement('div'); row.className = 'hab-row'; row.setAttribute('role', 'row');
      const nm = document.createElement('div'); nm.className = 'hab-name'; nm.setAttribute('role', 'cell'); nm.innerHTML = '<b></b><small></small>'; nm.firstChild.textContent = h.name + (h.example ? ' (ejemplo)' : ''); nm.lastChild.textContent = '2 min: ' + (h.two || '—'); row.appendChild(nm);
      last7.forEach(d => {
        const k = dk(d), b = document.createElement('button'); b.type = 'button'; b.className = 'hab-cell' + (h.done[k] ? ' on' : ''); b.setAttribute('role', 'cell'); b.setAttribute('aria-pressed', !!h.done[k]);
        b.setAttribute('aria-label', h.name + ', ' + d.toLocaleDateString('es', { weekday: 'long', day: 'numeric' }) + (h.done[k] ? ', hecho' : ', pendiente')); b.textContent = h.done[k] ? '✓' : '';
        b.addEventListener('click', () => { if (h.done[k]) delete h.done[k]; else h.done[k] = 1; saveH(); renderHabits(); }); row.appendChild(b); tot++; if (h.done[k]) done++;
      });
      const s = streak(h), st = document.createElement('div'); st.className = 'hab-streak'; st.setAttribute('role', 'cell'); st.textContent = s ? '🔥 ' + s : '—'; row.appendChild(st);
      const del = document.createElement('button'); del.type = 'button'; del.className = 'hab-del'; del.setAttribute('aria-label', 'Eliminar hábito ' + h.name); del.textContent = '✕'; del.addEventListener('click', () => { hs.list = hs.list.filter(x => x !== h); saveH(); renderHabits(); }); row.appendChild(del);
      box.appendChild(row);
    });
    if (!hs.list.length) { const e = document.createElement('p'); e.className = 'hint'; e.textContent = 'No tienes hábitos todavía. Añade uno pequeño: la versión de 2 minutos es la clave.'; box.appendChild(e); }
    const pct = tot ? done / tot : 0; $('#habPct').textContent = Math.round(pct * 100) + '%'; ring('habRing', pct);
  }
  const idn = $('#identity'); idn.value = hs.identity || ''; idn.addEventListener('input', () => { hs.identity = idn.value; saveH(); });
  $('#habForm').addEventListener('submit', e => {
    e.preventDefault(); const n = $('#habName').value.trim(); if (!n) { window.JB.toast('Escribe el nombre del hábito'); $('#habName').focus(); return; }
    hs.list.push({ id: 'h' + Date.now(), name: n, two: $('#habTwo').value.trim(), done: {} }); saveH(); $('#habName').value = ''; $('#habTwo').value = ''; renderHabits(); window.JB.toast('Hábito añadido ✨');
  });
  renderHabits();

  /* ---------- 4) Rutina ---------- */
  const RK = 'jb-routine', DEF = ['Análisis del mercado (en demo)', 'Practicar entrada (en demo)', 'Estudiar / tomar clase', 'Planificar mi día', 'Visualizar mis metas', 'Tomar notas', 'Crear contenido', 'Hacer ejercicio', 'Leer', 'Meditar'];
  let rt = store.get(RK, null); if (!rt || rt.date !== dk(today)) rt = { date: dk(today), items: (rt && rt.items ? rt.items.map(i => ({ t: i.t, d: false })) : DEF.map(t => ({ t, d: false }))) };
  const saveR = () => store.set(RK, rt);
  function renderRut() {
    const box = $('#rutList'); box.replaceChildren();
    rt.items.forEach((it, i) => {
      const lb = document.createElement('label'); lb.className = it.d ? 'on' : ''; const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = it.d;
      cb.addEventListener('change', () => { it.d = cb.checked; saveR(); renderRut(); });
      const sp = document.createElement('span'); sp.style.flex = '1'; sp.textContent = it.t;
      const del = document.createElement('button'); del.type = 'button'; del.className = 'hab-del'; del.setAttribute('aria-label', 'Quitar ' + it.t); del.textContent = '✕'; del.addEventListener('click', e => { e.preventDefault(); rt.items.splice(i, 1); saveR(); renderRut(); });
      lb.append(cb, sp, del); box.appendChild(lb);
    });
    const n = rt.items.filter(i => i.d).length, pct = rt.items.length ? n / rt.items.length : 0; $('#rutPct').textContent = Math.round(pct * 100) + '%'; ring('rutRing', pct);
  }
  $('#rutForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#rutName').value.trim(); if (!v) return; rt.items.push({ t: v, d: false }); $('#rutName').value = ''; saveR(); renderRut(); });
  $('#rutReset').addEventListener('click', () => { rt.items.forEach(i => i.d = false); saveR(); renderRut(); window.JB.toast('Día reiniciado'); });
  renderRut();

  /* ---------- Pensar en ti y ejercicios ---------- */
  const GK = 'jb-grow', grow = store.get(GK, null) || {}, fields = $$('#mentalidad [data-save]');
  function growMsg() {
    const v = i => $('#' + i).value.trim() || '(falta responder)';
    $('#rfPlan').textContent = 'Quiero lograr: ' + v('rf1') + '\nVoy a cambiar esto que me frena: ' + v('rf2') + '\nMe apoyaré en: ' + v('rf3') + '\nHoy empiezo con: ' + v('rf4');
    const w = fields.filter(f => f.dataset.area), low = w.reduce((m, f) => (+f.value < +m.value ? f : m), w[0]);
    w.forEach(f => { $('#' + f.id + 'Out').textContent = f.value; });
    $('#whMsg').textContent = w.every(f => f.value === w[0].value) ? 'Mueve los controles para descubrir qué área necesita más atención.' : 'Empieza por aquí: ' + low.dataset.area + '. ¿Qué paso pequeño puedes dar esta semana?';
    const a = $('#stA').value.trim(), b = $('#stB').value.trim();
    $('#stMsg').textContent = a && b ? 'Mi plan: después de ' + a + ', voy a ' + b + '.' : 'Completa las dos casillas para ver tu plan.';
    const n = fields.filter(f => f.type === 'checkbox' && f.checked).length;
    $('#chMsg').textContent = n === 7 ? '🎉 ¡Completaste los 7 días!' : 'Llevas ' + n + ' de 7 días.';
  }
  fields.forEach(f => {
    const box = f.type === 'checkbox';
    if (grow[f.id] !== undefined) { if (box) f.checked = grow[f.id]; else f.value = grow[f.id]; }
    f.addEventListener('input', () => { grow[f.id] = box ? f.checked : f.value; store.set(GK, grow); growMsg(); });
  });
  growMsg();

  /* ---------- Temporizador de concentración ---------- */
  let left = 1500, tick = null, end = 0;
  const showT = () => { $('#tmOut').textContent = pad(Math.floor(left / 60)) + ':' + pad(left % 60); };
  const stopT = label => { clearInterval(tick); tick = null; $('#tmGo').textContent = label; };
  $('#tmGo').addEventListener('click', () => {
    if (tick) { stopT('▶ Continuar'); return; }
    if (!left) left = 1500;
    end = Date.now() + left * 1000; $('#tmGo').textContent = '⏸ Pausar';
    tick = setInterval(() => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); showT(); if (!left) { stopT('▶ Empezar'); window.JB.toast('¡Lo lograste! Descansa 5 minutos ✨'); } }, 500);
  });
  $('#tmReset').addEventListener('click', () => { left = 1500; stopT('▶ Empezar'); showT(); });

  // Animar el anillo al abrir la ventana
  window.addEventListener('jb:view', e => { if (e.detail.id === 'mentalidad') { drawEff(); renderHabits(); renderRut(); } });
})();
