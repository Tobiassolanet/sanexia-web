(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var IND = '#2B205B', SOFT = '#5A5480', MINT = '#E1F7EB', ORANGE = '#F47230';
  var PERSON = '<circle cx="11" cy="7" r="4"/><path d="M3.5 20c.9-4 3.8-6 7.5-6s6.6 2 7.5 6z"/>';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svgEl(tag, attrs, html) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    return e;
  }

  /* ---------- Cabecera ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Revelado al hacer scroll ---------- */
  var rv = document.querySelectorAll('.rv:not(.in)');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 01 · Salas ---------- */
  var salas = document.getElementById('salas');
  if (salas) {
    var CAPS = [
      'Entre semana, su equipo trabaja a pleno. Aun así, la lista sigue creciendo.',
      'Llega el sábado y las salas se quedan vacías.',
      'Nuestro equipo atiende a pacientes de su lista, en sus salas y con su historia clínica.'
    ];
    var WIDE = {
      vb: '0 0 1000 400', pScale: 1.7,
      labels: [[30, 44, 'LISTA DE ESPERA'], [300, 44, 'SU HOSPITAL'], [745, 44, 'ATENDIDOS']], lsize: 17,
      hosp: [300, 66, 410, 314], room: [182, 137], RP: [[316, 82], [512, 82], [316, 229], [512, 229]],
      nsize: 18, tsize: 15, sScale: 1.5, sGap: 40,
      q: function (k) { return [30 + (5 - Math.floor(k / 3)) * 42, 120 + (k % 3) * 70]; },
      a: function (k) { return [745 + (k % 5) * 46, 150 + Math.floor(k / 5) * 80]; }
    };
    var NARROW = {
      vb: '0 0 400 760', pScale: 1.9,
      labels: [[20, 28, 'LISTA DE ESPERA'], [20, 236, 'SU HOSPITAL'], [20, 612, 'ATENDIDOS']], lsize: 16,
      hosp: [10, 252, 380, 326], room: [172, 146], RP: [[24, 266], [204, 266], [24, 420], [204, 420]],
      nsize: 17, tsize: 14, sScale: 1.4, sGap: 34,
      q: function (k) { return [26 + (k % 6) * 60, 150 - Math.floor(k / 6) * 50]; },
      a: function (k) { return [26 + (k % 5) * 70, 632 + Math.floor(k / 5) * 56]; }
    };
    var L, svg, rooms, pts;
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
    var ind = document.querySelector('.tab-ind');
    var cap = document.getElementById('caption');
    var stage = 0, auto = !reduce;
    var mq = window.matchMedia('(max-width: 640px)');

    function build() {
      L = mq.matches ? NARROW : WIDE;
      salas.innerHTML = '';
      svg = svgEl('svg', { viewBox: L.vb, role: 'img', 'aria-label': 'Pacientes de la lista de espera pasan por las salas del hospital y salen atendidos', style: 'font-family: Instrument Sans, Inter, sans-serif' });
      L.labels.forEach(function (l) { var e = svgEl('text', { x: l[0], y: l[1], 'font-size': L.lsize, 'font-weight': 600, 'letter-spacing': 2, fill: SOFT }); e.textContent = l[2]; svg.appendChild(e); });
      svg.appendChild(svgEl('rect', { x: L.hosp[0], y: L.hosp[1], width: L.hosp[2], height: L.hosp[3], rx: 18, fill: 'none', stroke: IND, 'stroke-width': 2 }));
      rooms = ['Consulta 1', 'Consulta 2', 'Sala de pruebas', 'Quirófano'].map(function (n, i) {
        var x = L.RP[i][0], y = L.RP[i][1], w = L.room[0], h = L.room[1];
        var r = svgEl('rect', { x: x, y: y, width: w, height: h, rx: 12, 'stroke-width': 2, style: 'transition: fill .6s ease, stroke .6s ease' });
        var name = svgEl('text', { x: x + 16, y: y + 32, 'font-size': L.nsize, 'font-weight': 600, style: 'transition: fill .6s ease' }); name.textContent = n;
        var tag = svgEl('text', { x: x + 16, y: y + h - 17, 'font-size': L.tsize, 'font-weight': 600, style: 'transition: fill .6s ease' });
        svg.appendChild(r); svg.appendChild(name);
        var staff = [0, 1, 2].map(function (j) {
          var g = svgEl('g', {}, PERSON);
          g.style.transform = 'translate(' + (x + 16 + j * L.sGap) + 'px,' + (y + 46) + 'px) scale(' + L.sScale + ')';
          g.style.transition = 'opacity .6s ease ' + (j * 0.08) + 's, fill .6s ease';
          svg.appendChild(g); return g;
        });
        svg.appendChild(tag);
        return { r: r, name: name, tag: tag, staff: staff };
      });
      pts = [];
      for (var k = 0; k < 18; k++) { var g = svgEl('g', {}, PERSON); svg.appendChild(g); pts.push(g); }
      salas.appendChild(svg);
      render(true);
    }

    function render(silent) {
      tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === stage ? 'true' : 'false'); });
      if (ind) ind.style.transform = 'translateX(calc(' + stage + ' * (100% + 4px)))';
      if (!silent || !cap.textContent) {
        cap.textContent = CAPS[stage];
        cap.classList.remove('fade'); void cap.offsetWidth; cap.classList.add('fade');
      }
      var go = stage === 2;
      pts.forEach(function (p, k) {
        var leaves = go && k < 10;
        var pos = leaves ? L.a(k) : L.q(k);
        p.style.transition = go && !reduce && !silent ? 'transform 1.3s cubic-bezier(.65,0,.35,1) ' + (k * 0.2).toFixed(2) + 's, fill .35s ease ' + (k * 0.2 + 0.65).toFixed(2) + 's' : 'none';
        p.style.transform = 'translate(' + pos[0] + 'px,' + pos[1] + 'px) scale(' + L.pScale + ')';
        p.style.fill = leaves ? ORANGE : IND;
      });
      var nStaff = stage === 0 ? 2 : stage === 1 ? 0 : 3;
      var ink = go ? '#FFFFFF' : IND;
      rooms.forEach(function (o) {
        o.r.setAttribute('fill', go ? IND : '#FFFFFF');
        o.r.setAttribute('stroke', stage === 1 ? 'rgba(43,32,91,0.35)' : IND);
        o.r.setAttribute('stroke-dasharray', stage === 1 ? '7 6' : 'none');
        o.name.setAttribute('fill', ink);
        o.tag.setAttribute('fill', go ? MINT : SOFT);
        o.tag.textContent = stage === 0 ? 'Su equipo' : stage === 1 ? 'Libre' : 'Equipo Sanexia';
        o.staff.forEach(function (s, j) { s.style.fill = ink; s.style.opacity = j < nStaff ? 1 : 0; });
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { auto = false; stage = i; render(); });
    });
    // Solo avanza solo cuando el bloque está a la vista
    var visible = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.3 }).observe(salas);
    } else { visible = true; }
    setInterval(function () { if (auto && visible) { stage = (stage + 1) % 3; render(); } }, 5200);
    if (mq.addEventListener) mq.addEventListener('change', build); else if (mq.addListener) mq.addListener(build);
    build();
    cap.textContent = CAPS[0];
  }

  /* ---------- 02 · Gráfica ---------- */
  var chartBox = document.getElementById('chart');
  if (chartBox) {
    var SHAPE = [0.88, 0.87, 0.86, 0.86, 0.89, 0.94, 0.93, 0.89, 0.88, 0.82];
    var VIS = [0.31, 0.46, 0.40, 0.43, 0.18, 0.19, 0.37, 0.39, 0.44, 0.38];
    var PROJ = [0.74, 0.66, 0.58, 0.50, 0.42, 0.34];
    var X = function (i) { return 64 + i * 49; };
    var Y = function (f) { return 330 - f * 280; };
    var pathOf = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };
    var c = svgEl('svg', { viewBox: '0 0 860 560', role: 'img', 'aria-label': 'Esquema ilustrativo: la lista de espera se mantiene alta mientras solo trabaja el servicio; con las jornadas de Sanexia, baja de forma sostenida.', style: 'font-family: Instrument Sans, Inter, sans-serif' });
    chartBox.appendChild(c);
    var tick = -1, timer = null;

    function txt(x, y, t, a) { var e = svgEl('text', Object.assign({ x: x, y: y, 'font-size': 15, 'font-weight': 600, fill: IND }, a || {})); e.textContent = t; return e; }

    function draw() {
      c.innerHTML = '';
      var t = tick;
      c.appendChild(txt(40, 22, 'Pacientes en lista de espera'));
      if (t >= 10) {
        c.appendChild(svgEl('rect', { x: X(9), y: 34, width: 860 - X(9), height: 500, rx: 10, fill: '#F5F4FA' }));
        c.appendChild(txt(X(9) + 12, 56, 'Con Sanexia', { 'font-size': 13, fill: SOFT }));
      }
      [0.25, 0.5, 0.75, 1].forEach(function (f) { c.appendChild(svgEl('line', { x1: 40, y1: Y(f), x2: 820, y2: Y(f), stroke: 'rgba(43,32,91,0.07)' })); });
      var realN = t < 0 ? 0 : Math.min(t + 1, 10);
      var real = SHAPE.slice(0, realN).map(function (f, i) { return [X(i), Y(f)]; });
      if (real.length > 1) c.appendChild(svgEl('path', { d: pathOf(real), fill: 'none', stroke: IND, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      real.forEach(function (p) { c.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: 5, fill: IND, stroke: '#fff', 'stroke-width': 2 })); });
      var pn = Math.max(0, Math.min(t - 11, 6));
      if (pn > 0) {
        var pp = [[X(9), Y(SHAPE[9])]].concat(PROJ.slice(0, pn).map(function (f, i) { return [X(10 + i), Y(f)]; }));
        c.appendChild(svgEl('path', { d: pathOf(pp), fill: 'none', stroke: ORANGE, 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        var last = pp[pp.length - 1];
        c.appendChild(svgEl('circle', { cx: last[0], cy: last[1], r: 6, fill: ORANGE, stroke: '#fff', 'stroke-width': 2 }));
      }
      c.appendChild(svgEl('line', { x1: 40, y1: 340, x2: 820, y2: 340, stroke: 'rgba(43,32,91,0.25)' }));
      c.appendChild(txt(820, 362, 'Tiempo', { 'text-anchor': 'end', 'font-size': 13, fill: SOFT }));
      c.appendChild(txt(40, 400, 'Primeras visitas realizadas al mes'));
      var BH = function (f) { return f * 110; };
      for (var b = 0; b < realN; b++) { var h = BH(VIS[b]); c.appendChild(svgEl('rect', { x: X(b) - 14, y: 534 - h, width: 28, height: h, rx: 4, fill: IND })); }
      for (var q = 0; q < pn; q++) {
        var h1 = BH(0.40), h2 = BH(0.55);
        c.appendChild(svgEl('rect', { x: X(10 + q) - 14, y: 534 - h1, width: 28, height: h1, rx: 4, fill: '#C9C6E0' }));
        c.appendChild(svgEl('rect', { x: X(10 + q) - 14, y: 534 - h1 - h2, width: 28, height: h2, rx: 4, fill: ORANGE }));
      }
      c.appendChild(svgEl('line', { x1: 40, y1: 534, x2: 820, y2: 534, stroke: 'rgba(43,32,91,0.25)' }));
      if (t >= 12) {
        c.appendChild(svgEl('rect', { x: 520, y: 388, width: 12, height: 12, rx: 3, fill: '#C9C6E0' }));
        c.appendChild(txt(538, 399, 'Su servicio', { 'font-size': 13, 'font-weight': 500, fill: SOFT }));
        c.appendChild(svgEl('rect', { x: 640, y: 388, width: 12, height: 12, rx: 3, fill: ORANGE }));
        c.appendChild(txt(658, 399, 'Jornadas Sanexia', { 'font-size': 13, 'font-weight': 500, fill: SOFT }));
      }
    }
    function start() {
      clearInterval(timer);
      if (reduce) { tick = 20; draw(); return; }
      tick = 0; draw();
      timer = setInterval(function () { tick++; draw(); if (tick >= 20) clearInterval(timer); }, 150);
    }
    function reset() { clearInterval(timer); tick = -1; draw(); }
    draw();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else reset(); }); }, { threshold: 0.35 }).observe(chartBox);
    } else { start(); }
  }

  /* ---------- Contacto ---------- */
  var form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = form.nombre.value.trim(), h = form.centro.value.trim(), m = form.email.value.trim();
      if (!n || !h || !m || !form.email.checkValidity()) { form.reportValidity(); return; }
      var body = 'Nombre y cargo: ' + n + '\nHospital o servicio de salud: ' + h + '\nEmail: ' + m + '\n';
      window.location.href = 'mailto:contacto@sanexiasalud.com?subject=' + encodeURIComponent('Solicitud de reunión · ' + h) + '&body=' + encodeURIComponent(body);
      form.hidden = true;
      document.getElementById('thanks').hidden = false;
    });
  }
})();
