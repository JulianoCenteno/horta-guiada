/* Player de VSL no estilo VTurb, sem dependências.
   Uso: <div class="vplayer" data-src="video/vsl.mp4" data-poster="video/vsl-capa.jpg" data-id="vsl"></div>
        <script src="video/player.js" defer></script>
   - Começa sozinho sem som, com o aviso "Seu vídeo já começou / Clique para ouvir".
   - Barra de progresso embaixo que anda mais rápido no começo (não mostra o tempo real).
   - Sem controles de avanço; tocar pausa e mostra "Continuar / Assistir do início".
   - Lembra onde a pessoa parou (localStorage) e oferece continuar quando ela volta. */
(function () {
  "use strict";
  var CSS = [
    ".vplayer{position:relative;width:min(100%,calc(72vh*9/16));aspect-ratio:9/16;margin:0 auto;border-radius:18px;overflow:hidden;background:#000;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.18);-webkit-tap-highlight-color:transparent}",
    ".vplayer video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;display:block}",
    ".vp-barra{position:absolute;left:0;right:0;bottom:0;height:9px;background:rgba(255,255,255,.25);z-index:3}",
    ".vp-barra span{display:block;height:100%;width:0;background:#F4C542;transition:width .25s linear}",
    ".vp-capa{position:absolute;inset:0;z-index:4;display:none;align-items:center;justify-content:center;padding:1rem;background:rgba(0,0,0,.35)}",
    ".vp-capa.on{display:flex}",
    ".vp-caixa{background:rgba(31,107,58,.94);color:#fff;border:3px solid #F4C542;border-radius:18px;padding:1.1rem 1.2rem;text-align:center;max-width:290px;display:flex;flex-direction:column;align-items:center;gap:.55rem;font-family:inherit;box-shadow:0 8px 24px rgba(0,0,0,.35)}",
    ".vp-caixa strong{font-size:1.12rem;line-height:1.25}",
    ".vp-caixa small{font-size:.95rem;opacity:.95}",
    ".vp-som{width:74px;height:74px;border-radius:50%;background:#F4C542;display:flex;align-items:center;justify-content:center;animation:vpPulsa 1.4s ease-in-out infinite}",
    ".vp-som svg{width:38px;height:38px}",
    "@keyframes vpPulsa{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}",
    ".vp-botoes{display:flex;flex-direction:column;gap:.5rem;width:100%;margin-top:.2rem}",
    ".vp-botoes button{min-height:52px;border-radius:12px;border:0;font:inherit;font-weight:700;font-size:1rem;cursor:pointer;padding:.5rem .8rem}",
    ".vp-botoes .vp-sim{background:#F4C542;color:#16231A}",
    ".vp-botoes .vp-nao{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.7)}",
    "@media (prefers-reduced-motion:reduce){.vp-som{animation:none}.vp-barra span{transition:none}}"
  ].join("");
  var SOM = '<svg viewBox="0 0 24 24" fill="#16231A" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.8 5.7a9 9 0 0 1 0 12.6" fill="none" stroke="#16231A" stroke-width="2.2" stroke-linecap="round"/></svg>';

  function iniciar(el) {
    var id = "vp-" + (el.getAttribute("data-id") || "vsl");
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", el.getAttribute("data-label") || "Vídeo");
    el.innerHTML = '<video playsinline webkit-playsinline muted preload="metadata" disablepictureinpicture></video>' +
      '<div class="vp-barra" aria-hidden="true"><span></span></div>' +
      '<div class="vp-capa" data-c="som"><div class="vp-caixa"><strong>Seu vídeo já começou</strong><div class="vp-som">' + SOM + '</div><small>Toque para ouvir</small></div></div>' +
      '<div class="vp-capa" data-c="pausa"><div class="vp-caixa"><strong>Você já começou a assistir este vídeo</strong><div class="vp-botoes"><button type="button" class="vp-sim" data-a="continuar">Continuar assistindo</button><button type="button" class="vp-nao" data-a="inicio">Assistir do início</button></div></div></div>' +
      '<div class="vp-capa" data-c="fim"><div class="vp-caixa"><strong>Assistir de novo?</strong><div class="vp-botoes"><button type="button" class="vp-sim" data-a="inicio">Assistir do início</button></div></div></div>';
    var v = el.querySelector("video"), barra = el.querySelector(".vp-barra span");
    v.src = el.getAttribute("data-src");
    if (el.getAttribute("data-poster")) v.poster = el.getAttribute("data-poster");
    v.muted = true; v.defaultMuted = true;
    var comSom = false, visivel = false, marcos = {};
    // Rastreio do painel /admin: quem viu o vídeo, quem ligou o som e até onde assistiu (com som).
    function marcar(nome, valor) { if (marcos[nome + valor]) return; marcos[nome + valor] = true; if (window.hgEv) window.hgEv(nome, valor == null ? null : valor, { v: id }); }

    function capa(nome) { el.querySelectorAll(".vp-capa").forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-c") === nome); }); }
    function tocar() { var p = v.play(); if (p && p.catch) p.catch(function () { capa(comSom ? "pausa" : "som"); }); }
    function salvo() { try { return Number(localStorage.getItem(id)) || 0; } catch (e) { return 0; } }
    function guardar() { try { localStorage.setItem(id, String(Math.floor(v.currentTime))); } catch (e) {} }

    capa("som");

    v.addEventListener("timeupdate", function () {
      if (!v.duration) return;
      var x = Math.min(1, v.currentTime / v.duration);
      // Anda rápido no começo e devagar no final, como no VTurb.
      barra.style.width = (100 * (1 - Math.pow(1 - x, 2.4))) + "%";
      if (comSom && Math.floor(v.currentTime) % 3 === 0) guardar();
      if (comSom) [10, 25, 50, 75, 90].forEach(function (m) { if (x * 100 >= m) marcar("vsl_pct", m); });
    });
    v.addEventListener("ended", function () {
      if (!comSom) { v.currentTime = 0; tocar(); return; } // prévia sem som fica em repetição
      try { localStorage.removeItem(id); } catch (e) {}
      marcar("vsl_pct", 100);
      capa("fim");
    });

    el.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-a]");
      if (b) {
        ev.stopPropagation();
        if (b.getAttribute("data-a") === "inicio") v.currentTime = 0;
        capa(""); tocar(); return;
      }
      if (!comSom) {
        comSom = true; v.muted = false; marcar("vsl_som");
        var t = salvo();
        if (t > 8 && t < (v.duration || 1e9) - 5) { v.currentTime = t; v.pause(); capa("pausa"); return; }
        v.currentTime = 0; capa(""); tocar(); return;
      }
      if (v.paused) { capa(""); tocar(); }
      else { v.pause(); guardar(); capa("pausa"); }
    });

    // Prévia sem som só toca quando o player está na tela.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visivel = es[0].isIntersecting;
        if (visivel) marcar("vsl_visto");
        if (comSom) return;
        if (visivel) tocar(); else v.pause();
      }, { threshold: 0.35 }).observe(el);
    } else tocar();
  }

  function rodar() {
    if (!document.getElementById("vp-css")) {
      var s = document.createElement("style"); s.id = "vp-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    document.querySelectorAll(".vplayer").forEach(iniciar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rodar); else rodar();
})();
