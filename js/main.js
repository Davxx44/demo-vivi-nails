/* Vivi Nails & Beauty (maqueta) — basado en la plantilla negocio local — JS mínimo (~2 KB). Todo funciona sin JS salvo «Abierto ahora» y el mapa. */
(function () {
  'use strict';
  var d = document;

  // 1. Menú móvil accesible
  var boton = d.querySelector('.menu-boton'), menu = d.getElementById('menu-principal');
  if (boton && menu) {
    boton.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); }
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) { menu.classList.remove('abierto'); boton.setAttribute('aria-expanded', 'false'); boton.focus(); }
    });
  }

  // 2. «Abierto ahora / Cerrado»: lee el horario del JSON-LD (una sola fuente de verdad)
  try {
    var datos = JSON.parse(d.getElementById('datos-negocio').textContent);
    var zona = d.documentElement.getAttribute('data-zona-horaria') || 'Europe/Madrid';
    var fr = (d.documentElement.lang || 'es').indexOf('fr') === 0;
    var partes = new Intl.DateTimeFormat('en-GB', { timeZone: zona, weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var dia = '', hm = '';
    partes.forEach(function (p) { if (p.type === 'weekday') dia = p.value; if (p.type === 'hour') hm = p.value; if (p.type === 'minute') hm += ':' + p.value; });
    var hoy = (datos.openingHoursSpecification || []).filter(function (h) { return [].concat(h.dayOfWeek).some(function (x) { return x.replace('https://schema.org/', '') === dia; }); });
    var abierto = hoy.some(function (h) { return hm >= h.opens && hm < h.closes; });
    var el = d.querySelector('[data-estado-apertura]');
    if (el) {
      var txt = hoy.length ? hoy.map(function (h) { return h.opens + '–' + h.closes; }).join(', ') : '';
      el.textContent = abierto ? (fr ? 'Ouvert · ' : 'Abierto ahora · ') + txt : (fr ? 'Fermé' : 'Cerrado ahora') + (txt ? ' · ' + (fr ? "aujourd'hui " : 'hoy ') + txt : '');
      el.classList.add(abierto ? 'abierto' : 'cerrado');
    }
  } catch (e) { /* sin datos: se queda el texto por defecto */ }

  // 3. Mapa con carga diferida y bajo demanda (no conecta con Google hasta que el usuario lo pide → sin banner de cookies)
  d.querySelectorAll('[data-cargar-mapa]').forEach(function (b) {
    b.addEventListener('click', function () {
      var cont = b.closest('[data-mapa-src]');
      var f = d.createElement('iframe');
      f.src = cont.getAttribute('data-mapa-src'); f.loading = 'lazy'; f.title = 'Mapa de ubicación'; f.referrerPolicy = 'no-referrer-when-downgrade';
      cont.innerHTML = ''; cont.appendChild(f);
    });
  });

  // 4. Cita → WhatsApp con mensaje prellenado (no se guarda nada en la web)
  var form = d.getElementById('form-cita');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form.elements[n] && form.elements[n].value || '').trim(); };
      var err = form.querySelector('.formulario__error');
      if (!v('nombre') || !v('fecha')) { err.hidden = false; return; }
      err.hidden = true;
      var fecha = new Date(v('fecha') + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
      var franja = v('franja') === 'Me da igual' ? ' (a cualquier hora)' : ' por la ' + v('franja').toLowerCase();
      var servicio = v('servicio') === 'Aún no lo sé' ? 'un servicio (quería consultar opciones)' : v('servicio').toLowerCase();
      var msg = 'Hola, soy ' + v('nombre') + '. Me gustaría pedir cita para ' + servicio + ' el ' + fecha.replace(',', '') + franja + '. ¿Tenéis hueco?';
      window.open('https://wa.me/' + form.getAttribute('data-whatsapp') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  // 5. Año del pie
  var anio = d.querySelector('[data-anio]'); if (anio) anio.textContent = new Date().getFullYear();
})();
