// carrosséis e vídeo do app, usados em todas as páginas
window.trilhos = function () {
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.loja').forEach(function (l, n) {
    var tr = l.querySelector('.trilho'), fila = document.createElement('div'), orig = [].slice.call(tr.children);
    fila.className = 'corrente'; orig.forEach(function (f) { fila.appendChild(f); }); tr.appendChild(fila);
    function copia() { orig.forEach(function (f) { var c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); fila.appendChild(c); }); }
    copia();
    var sentido = n % 2 ? 1 : -1, x = 0, volta = 0, passo = 0, extra = 0, antes = 0, dedo = null, visivel = false;
    function mede() {
      volta = fila.children[orig.length].offsetLeft - fila.children[0].offsetLeft;
      passo = fila.children[1].offsetLeft - fila.children[0].offsetLeft;
      while (passo && fila.children.length * passo < volta + innerWidth) copia();
    }
    mede(); addEventListener('resize', mede);
    function quadro(t) {
      var dt = Math.min(50, t - antes) / 1000; antes = t;
      if (visivel && volta) {
        if (!dedo && !parado) x += sentido * (innerWidth < 700 ? 28 : 42) * dt;
        var e = extra * Math.min(1, dt * 7); extra -= e; x += e;
        x = ((x % volta) - volta) % volta;
        fila.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      }
      requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
    l.querySelector('.esq').onclick = function () { extra += passo; };
    l.querySelector('.dir').onclick = function () { extra -= passo; };
    tr.addEventListener('pointerdown', function (e) { dedo = { x: e.clientX, v: 0, t: e.timeStamp }; extra = 0; });
    addEventListener('pointermove', function (e) {
      if (!dedo) return;
      var d = e.clientX - dedo.x, dt = Math.max(1, e.timeStamp - dedo.t);
      x += d; dedo.v = d / dt; dedo.x = e.clientX; dedo.t = e.timeStamp;
    }, { passive: true });
    function solta(e) { if (!dedo) return; if (e.timeStamp - dedo.t < 80) extra = Math.max(-500, Math.min(500, dedo.v * 220)); dedo = null; }
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    new IntersectionObserver(function (v) {
      visivel = v[v.length - 1].isIntersecting;
      if (visivel) fila.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; });
    }, { rootMargin: '300px 0px' }).observe(l);
  });

  // ===== vídeo do app só carrega perto da tela =====
  var v = document.getElementById('vapp');
  if (v) new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { var p = v.play(); if (p) p.catch(function () { v.controls = true; }); } else v.pause(); }, { rootMargin: '200px 0px' }).observe(v);
};
