(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var IND = '#2B205B', SOFT = '#4D4670', MINT = '#E1F7EB', ORANGE = '#F47230';
  var PERSON = '<circle cx="11" cy="7" r="4"/><path d="M3.5 20c.9-4 3.8-6 7.5-6s6.6 2 7.5 6z"/>';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svgEl(tag, attrs, html) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html) e.innerHTML = html;
    return e;
  }

  /* ---------- 01 · Salas ---------- */
  var salas = document.getElementById('salas');
  if (salas) {
    var CAPS = [
      'Entre semana, su equipo trabaja a pleno. Aun así, la lista sigue creciendo.',
      'Llega el sábado y las salas se quedan vacías.',
      'Nuestro equipo atiende a pacientes de su lista, en sus salas y con su historia clínica.'
    ];
    var svg = svgEl('svg', { viewBox: '0 0 1000 400', role: 'img', 'aria-label': 'Pacientes de la lista de espera pasan por las salas del hospital y salen atendidos' });
    function label(x, t) { var e = svgEl('text', { x: x, y: 44, 'font-size': 17, 'font-weight': 600, 'letter-spacing': 2, fill: SOFT }); e.textContent = t; svg.appendChild(e); }
    label(30, 'LISTA DE ESPERA'); label(300, 'SU HOSPITAL'); label(745, 'ATENDIDOS');
    svg.appendChild(svgEl('rect', { x: 300, y: 66, width: 410, height: 314, rx: 16, fill: 'none', stroke: IND, 'stroke-width': 2 }));
    var RP = [[316, 82], [512, 82], [316, 229], [512, 229]];
    var rooms = ['Consulta 1', 'Consulta 2', 'Sala de pruebas', 'Quirófano'].map(function (n, i) {
      var x = RP[i][0], y = RP[i][1];
      var r = svgEl('rect', { x: x, y: y, width: 182, height: 137, rx: 10, 'stroke-width': 2, style: 'transition: fill .5s ease' });
      var name = svgEl('text', { x: x + 16, y: y + 32, 'font-size': 18, 'font-weight': 600, style: 'transition: fill .5s ease' }); name.textContent = n;
      var tag = svgEl('text', { x: x + 16, y: y + 120, 'font-size': 15, 'font-weight': 600, style: 'transition: fill .5s ease' });
      svg.appendChild(r); svg.appendChild(name);
      var staff = [0, 1, 2].map(function (j) {
        var g = svgEl('g', {}, PERSON);
        g.style.transform = 'translate(' + (x + 16 + j * 40) + 'px,' + (y + 48) + 'px) scale(1.5)';
        g.style.transition = 'opacity .5s ease, fill .5s ease';
        svg.appendChild(g); return g;
      });
      svg.appendChild(tag);
      return { r: r, name: name, tag: tag, staff: staff };
    });
    var pts = [];
    for (var k = 0; k < 18; k++) { var g = svgEl('g', {}, PERSON); svg.appendChild(g); pts.push(g); }
    salas.appendChild(svg);

    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
    var cap = document.getElementById('caption');
    var stage = 0, auto = !reduce;

    function render() {
      tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === stage ? 'true' : 'false'); });
      cap.textContent = CAPS[stage];
      cap.classList.remove('fade'); void cap.offsetWidth; cap.classList.add('fade');
      var go = stage === 2;
      pts.forEach(function (p, k) {
        var leaves = go && k < 10;
        var x = leaves ? 745 + (k % 5) * 46 : 30 + (5 - Math.floor(k / 3)) * 42;
        var y = leaves ? 150 + Math.floor(k / 5) * 80 : 120 + (k % 3) * 70;
        p.style.transition = go && !reduce ? 'transform 1.2s cubic-bezier(.45,0,.25,1) ' + (k * 0.22).toFixed(2) + 's, fill .3s ease ' + (k * 0.22 + 0.6).toFixed(2) + 's' : 'none';
        p.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(1.7)';
        p.style.fill = leaves ? ORANGE : IND;
      });
      var nStaff = stage === 0 ? 2 : stage === 1 ? 0 : 3;
      var ink = go ? '#FFFFFF' : IND;
      rooms.forEach(function (o) {
        o.r.setAttribute('fill', go ? IND : '#FFFFFF');
        o.r.setAttribute('stroke', stage === 1 ? 'rgba(43,32,91,0.4)' : IND);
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
    setInterval(function () { if (auto) { stage = (stage + 1) % 3; render(); } }, 5000);
    render();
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
    var c = svgEl('svg', { viewBox: '0 0 860 560', role: 'img', 'aria-label': 'Esquema ilustrativo: la lista de espera se mantiene alta mientras solo trabaja el servicio; con las jornadas de Sanexia, baja de forma sostenida.' });
    chartBox.appendChild(c);
    var tick = -1, timer = null;

    function txt(x, y, t, a) { var e = svgEl('text', Object.assign({ x: x, y: y, 'font-size': 14, 'font-weight': 700, fill: IND }, a || {})); e.textContent = t; return e; }

    function draw() {
      c.innerHTML = '';
      var t = tick;
      c.appendChild(txt(40, 22, 'Pacientes en lista de espera'));
      if (t >= 10) {
        c.appendChild(svgEl('rect', { x: X(9), y: 34, width: 860 - X(9), height: 500, fill: '#F4F3FA' }));
        c.appendChild(txt(X(9) + 12, 54, 'Con Sanexia', { 'font-size': 12, 'font-weight': 600, fill: SOFT }));
      }
      [0.25, 0.5, 0.75, 1].forEach(function (f) { c.appendChild(svgEl('line', { x1: 40, y1: Y(f), x2: 820, y2: Y(f), stroke: 'rgba(43,32,91,0.08)' })); });
      var realN = t < 0 ? 0 : Math.min(t + 1, 10);
      var real = SHAPE.slice(0, realN).map(function (f, i) { return [X(i), Y(f)]; });
      if (real.length > 1) c.appendChild(svgEl('path', { d: pathOf(real), fill: 'none', stroke: IND, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      real.forEach(function (p) { c.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: 5, fill: IND, stroke: '#fff', 'stroke-width': 2 })); });
      var pn = Math.max(0, Math.min(t - 11, 6));
      if (pn > 0) {
        var pp = [[X(9), Y(SHAPE[9])]].concat(PROJ.slice(0, pn).map(function (f, i) { return [X(10 + i), Y(f)]; }));
        c.appendChild(svgEl('path', { d: pathOf(pp), fill: 'none', stroke: ORANGE, 'stroke-width': 4, 'stroke-dasharray': '10 7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        var last = pp[pp.length - 1];
        c.appendChild(svgEl('circle', { cx: last[0], cy: last[1], r: 5, fill: ORANGE, stroke: '#fff', 'stroke-width': 2 }));
      }
      c.appendChild(svgEl('line', { x1: 40, y1: 340, x2: 820, y2: 340, stroke: 'rgba(43,32,91,0.3)' }));
      c.appendChild(txt(820, 362, 'Tiempo', { 'text-anchor': 'end', 'font-size': 12, 'font-weight': 600, fill: SOFT }));
      c.appendChild(txt(40, 400, 'Primeras visitas realizadas al mes'));
      var BH = function (f) { return f * 110; };
      for (var b = 0; b < realN; b++) { var h = BH(VIS[b]); c.appendChild(svgEl('rect', { x: X(b) - 14, y: 534 - h, width: 28, height: h, rx: 3, fill: IND })); }
      for (var q = 0; q < pn; q++) {
        var h1 = BH(0.40), h2 = BH(0.55);
        c.appendChild(svgEl('rect', { x: X(10 + q) - 14, y: 534 - h1, width: 28, height: h1, rx: 3, fill: '#C9C6E0' }));
        c.appendChild(svgEl('rect', { x: X(10 + q) - 14, y: 534 - h1 - h2, width: 28, height: h2, rx: 3, fill: ORANGE }));
      }
      c.appendChild(svgEl('line', { x1: 40, y1: 534, x2: 820, y2: 534, stroke: 'rgba(43,32,91,0.3)' }));
      if (t >= 12) {
        c.appendChild(svgEl('rect', { x: 520, y: 388, width: 12, height: 12, rx: 2, fill: '#C9C6E0' }));
        c.appendChild(txt(538, 399, 'Su servicio', { 'font-size': 12, 'font-weight': 400, fill: SOFT }));
        c.appendChild(svgEl('rect', { x: 640, y: 388, width: 12, height: 12, rx: 2, fill: ORANGE }));
        c.appendChild(txt(658, 399, 'Jornadas Sanexia', { 'font-size': 12, 'font-weight': 400, fill: SOFT }));
      }
    }
    function start() {
      clearInterval(timer);
      if (reduce) { tick = 20; draw(); return; }
      tick = 0; draw();
      timer = setInterval(function () { tick++; draw(); if (tick >= 20) clearInterval(timer); }, 170);
    }
    function reset() { clearInterval(timer); tick = -1; draw(); }
    draw();
    var sec = document.getElementById('evolucion');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else reset(); }); }, { threshold: 0.35 }).observe(sec);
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
