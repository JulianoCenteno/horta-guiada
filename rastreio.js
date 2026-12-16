/* Rastreio próprio da Horta Guiada (painel /admin).
   Uso: <script src="/rastreio.js" data-pagina="quiz|site|app|teste"></script>
   Expõe window.hgEv(evento, valor, dados) e window.hgSid. Grava a visita sozinho (menos no app). */
(function () {
  "use strict";
  var SB = "https://ugspxkamxdvqgmnjbmdb.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable_uXHklW9jalciqmZQBLfUdQ_2uNETJ7g";
  var me = document.currentScript;
  var pagina = (me && me.getAttribute("data-pagina")) || "site";
  var sid = "";
  try {
    sid = localStorage.getItem("hg_sid") || "";
    if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("hg_sid", sid); }
  } catch (e) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); }

  function rpc(nome, corpo) {
    try {
      return fetch(SB + nome, {
        method: "POST", keepalive: true,
        headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
        body: JSON.stringify(corpo)
      });
    } catch (e) { return Promise.reject(e); }
  }
  /* Robôs (revisão de anúncios do Meta, pré-visualização de links, navegador automático) não contam.
     Em 16/12/2026 o robô do Meta abriu 28 vezes a página em 31 s e clicou em todos os botões de compra. */
  var ua = navigator.userAgent || "";
  var robo = navigator.webdriver === true || /bot|crawl|spider|facebookexternalhit|facebookcatalog|meta-externalagent|HeadlessChrome|Lighthouse|preview/i.test(ua);
  var t0 = Date.now();
  function ev(evento, valor, dados, email) {
    if (robo) return;
    /* gente de verdade não clica em comprar no primeiro segundo e meio */
    if (evento === "checkout" && Date.now() - t0 < 1500) return;
    var r = rpc("hg_ev", { p_sid: sid, p_pagina: pagina, p_evento: evento, p_valor: valor == null ? null : valor, p_dados: dados || null, p_email: email || null });
    if (r && r.catch) r.catch(function () {});
  }
  window.hgSid = sid;
  window.hgEv = ev;
  window.hgRpc = rpc;

  if (pagina !== "app") {
    var q = new URLSearchParams(location.search), d = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "teste"].forEach(function (k) { if (q.get(k)) d[k] = q.get(k).slice(0, 120); });
    if (q.get("fbclid")) d.fbclid = 1;
    if (document.referrer && document.referrer.indexOf(location.host) < 0) d.ref = document.referrer.slice(0, 120);
    ev("visita", null, d);
  }
})();
