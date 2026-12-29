/* Tutorial animado "Cómo instalar SHIX en Mac", dentro de la pregunta "¿Anda en Mac?".
 * Es un dibujo hecho con código (SVG + CSS, css/tutorial-mac.css): no hay video ni imágenes que descargar.
 * Anda solo mientras la pregunta está abierta y a la vista; se puede pausar y tocar cada paso.
 * Con "reducir movimiento" activado no avanza solo y cada paso se ve ya terminado. */
(function () {
  'use strict';
  var casa = document.querySelector('#aviso-mac .fa-b > div');
  if (!casa) return;
  var item = document.getElementById('aviso-mac');

  var PASOS = [
    ['Abrí lo que bajaste', 'Doble clic en el archivo .tar.gz.'],
    ['Pasala a Aplicaciones', 'Arrastrá SHIX hasta la carpeta.'],
    ['Abrila y tocá Listo', 'La Mac avisa que no la conoce. Es normal.'],
    ['Andá a Privacidad y seguridad', 'Está en Configuración del Sistema.'],
    ['Tocá Abrir de todos modos', 'Está al final de esa pantalla.'],
    ['Confirmá que sos vos', 'Con tu contraseña o Touch ID. No te lo pide más.']
  ];
  var DURA = 4200;

  function app(x, y, t) {
    return '<image href="icon.png" x="' + x + '" y="' + y + '" width="' + t + '" height="' + t + '"/>';
  }
  function txt(x, y, s, c, m) {
    return '<text x="' + x + '" y="' + y + '" class="' + (c || '') + '" text-anchor="' + (m || 'middle') + '">' + s + '</text>';
  }
  function ventana(x, y, w, h, titulo) {
    return '<rect class="v" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14"/>' +
      '<circle cx="' + (x + 20) + '" cy="' + (y + 20) + '" r="5" class="p"/><circle cx="' + (x + 36) + '" cy="' + (y + 20) + '" r="5" class="p"/><circle cx="' + (x + 52) + '" cy="' + (y + 20) + '" r="5" class="p"/>' +
      (titulo ? txt(x + w / 2, y + 26, titulo, 't') : '');
  }
  function carpeta(x, y) {
    return '<path class="carp" d="M' + x + ' ' + (y + 12) + 'q0-10 10-10h20l9 9h31q10 0 10 10v41q0 10-10 10h-60q-10 0-10-10z"/>' +
      '<path class="carp-a" d="M' + (x + 28) + ' ' + (y + 56) + 'l12-24 12 24M' + (x + 32) + ' ' + (y + 48) + 'h16"/>';
  }
  function barra(x, y, w, c) { return '<rect class="b ' + (c || '') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="9" rx="4.5"/>'; }

  var ESCENAS = [
    // 1. doble clic en el archivo descargado
    '<g class="late">' +
      '<path class="hoja" d="M200 82h58l26 26v84q0 8-8 8h-76q-8 0-8-8V90q0-8 8-8z"/>' + app(214, 122, 48) +
    '</g>' + txt(238, 230, 'SHIX-Mac.tar.gz'),
    // 2. arrastrar a Aplicaciones
    ventana(50, 50, 380, 220, 'Descargas') +
      '<path class="flecha" d="M206 152h58m-12-11l12 11-12 11"/>' +
      '<g class="destino">' + carpeta(302, 116) + '</g>' + txt(342, 218, 'Aplicaciones') +
      '<g class="sombra">' + app(96, 112, 80) + '</g><g class="arrastra">' + app(96, 112, 80) + '</g>' + txt(136, 218, 'SHIX'),
    // 3. el aviso y Listo
    '<rect class="v" x="110" y="42" width="260" height="236" rx="20"/>' + app(214, 62, 52) +
      txt(240, 144, 'No se abrió SHIX', 'n') + barra(150, 162, 180) + barra(172, 180, 136) +
      '<g class="toca"><rect class="ac" x="134" y="206" width="212" height="34" rx="10"/>' + txt(240, 229, 'Listo', 'enac') + '</g>' +
      '<rect class="b" x="134" y="248" width="212" height="14" rx="7"/>',
    // 4. Configuración del Sistema > Privacidad y seguridad
    ventana(30, 30, 420, 260, 'Configuración del Sistema') +
      '<path class="l" d="M30 62h420"/>' +
      '<circle class="b" cx="62" cy="92" r="9"/>' + barra(82, 88, 96) + '<circle class="b" cx="62" cy="126" r="9"/>' + barra(82, 122, 124) +
      '<g class="toca"><rect class="ac" x="44" y="148" width="392" height="44" rx="11"/>' +
      '<path class="mano" d="M66 168v-3a6 6 0 0 1 12 0v3m-14 0h16v11h-16z"/>' + txt(96, 176, 'Privacidad y seguridad', 'enac', 'start') + '</g>' +
      '<circle class="b" cx="62" cy="216" r="9"/>' + barra(82, 212, 110) + '<circle class="b" cx="62" cy="250" r="9"/>' + barra(82, 246, 80),
    // 5. hasta el final y Abrir de todos modos
    '<clipPath id="tmc"><rect x="30" y="63" width="420" height="226"/></clipPath>' +
      ventana(30, 30, 420, 260, 'Privacidad y seguridad') + '<path class="l" d="M30 62h420"/>' +
      '<g clip-path="url(#tmc)"><g class="corre">' +
        [84, 124, 164, 204, 244].map(function (y, i) { return '<rect class="f" x="50" y="' + y + '" width="380" height="32" rx="9"/>' + barra(66, y + 12, 90 + (i * 37) % 80); }).join('') +
        '<rect class="f" x="50" y="300" width="380" height="126" rx="14"/>' + app(68, 318, 36) +
        txt(118, 342, 'Se bloqueó SHIX', 'n', 'start') +
        '<g class="toca"><rect class="ac" x="68" y="370" width="344" height="40" rx="11"/>' + txt(240, 396, 'Abrir de todos modos', 'enac') + '</g>' +
      '</g></g>',
    // 6. contraseña o huella, y SHIX abierta
    '<g class="sevale"><rect class="v" x="120" y="50" width="240" height="220" rx="20"/>' +
      '<g class="huella"><path d="M212 152v-10a28 28 0 0 1 56 0v14M222 164v-22a18 18 0 0 1 36 0v24M232 170v-28a8 8 0 0 1 16 0v30"/></g>' +
      txt(240, 208, 'Touch ID', 'n') + txt(240, 234, 'o tu contraseña', 't') + '</g>' +
    '<g class="llega">' + app(180, 76, 120) + txt(240, 234, 'SHIX está lista', 'g') + '</g>'
  ];

  var caja = document.createElement('div');
  caja.className = 'tutmac';
  caja.setAttribute('role', 'group');
  caja.setAttribute('aria-label', 'Cómo instalar SHIX en Mac, paso a paso');
  caja.innerHTML =
    '<div class="tutmac-e"><svg viewBox="0 0 480 352" aria-hidden="true">' +
      ESCENAS.map(function (e, i) { return '<g class="tutmac-s tutmac-s' + (i + 1) + '">' + e + '</g>'; }).join('') +
      '<g class="tutmac-cur"><path d="M0 0v23l6-5 4 9 5-2-4-9h8z"/></g></svg>' +
      '<button type="button" class="tutmac-p"></button></div>' +
    '<ol class="tutmac-l">' + PASOS.map(function (p, i) {
      return '<li><button type="button"><span class="tutmac-n">' + (i + 1) + '</span><span><b>' + p[0] + '</b><small>' + p[1] + '</small></span></button></li>';
    }).join('') + '</ol>';
  casa.appendChild(caja);

  var lista = caja.querySelectorAll('.tutmac-l button');
  var boton = caja.querySelector('.tutmac-p');
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paso = 0, pausado = quieto, aLaVista = !('IntersectionObserver' in window), reloj = null;
  caja.style.setProperty('--dura', DURA + 'ms');

  function andando() { return !pausado && aLaVista && item.classList.contains('open'); }
  function mostrar(n) {
    paso = n;
    caja.setAttribute('data-paso', n + 1);
    Array.prototype.forEach.call(lista, function (b, i) {
      if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    ritmo();
  }
  function ritmo() {
    clearTimeout(reloj);
    var si = andando();
    caja.classList.toggle('anda', si);
    boton.textContent = pausado ? 'Reproducir' : 'Pausar';
    if (si) reloj = setTimeout(function () { mostrar((paso + 1) % PASOS.length); }, DURA);
  }
  Array.prototype.forEach.call(lista, function (b, i) {
    b.addEventListener('click', function () { pausado = true; mostrar(i); });
  });
  boton.addEventListener('click', function () {
    pausado = !pausado;
    if (pausado) ritmo(); else mostrar(paso);
  });
  // al abrir la pregunta arranca del primer paso
  item.querySelector('button').addEventListener('click', function () {
    if (item.classList.contains('open')) { pausado = quieto; mostrar(0); } else ritmo();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { aLaVista = e[e.length - 1].isIntersecting; ritmo(); }, { threshold: 0.35 }).observe(caja);
  }
  mostrar(0);
})();
