(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };

  // ===== checkouts no Digital Hub =====
  var CHECKOUT = {
    completo: "https://appdigitalhub.com.br/c/450F801A", // Completo R$ 29,90
    desconto: "https://appdigitalhub.com.br/c/7B88A9E0", // Completo na oferta do pop-up R$ 14,90
    basico: "https://appdigitalhub.com.br/c/1C69528F"    // Básico R$ 4,99
  };
  function evento(nome, dados) { if (window.hgEv) window.hgEv(nome, null, dados); }
  function irCheckout(chave) {
    var destino = CHECKOUT[chave] + "?sck=site" + (location.search ? "&" + location.search.slice(1) : "");
    evento("checkout", { plano: chave, v: 2 });
    try { if (window.fbq) fbq("trackCustom", "CheckoutSite", { pagina: "site", plano: chave }); } catch (e) {}
    setTimeout(function () { location.href = destino; }, 300);
  }
  document.querySelectorAll("[data-plano]").forEach(function (b) {
    b.href = CHECKOUT[b.dataset.plano];
    b.addEventListener("click", function (e) { e.preventDefault(); fechar(); irCheckout(b.dataset.plano); });
  });

  // ===== pop-up do Básico (e ao tentar sair, no computador) =====
  var pop = $("pop"), visto = false, foco = null;
  function abrir(origem) {
    foco = document.activeElement; visto = true;
    pop.classList.add("on"); document.body.style.overflow = "hidden";
    pop.querySelector(".cta").focus({ preventScroll: true });
    evento("popup", { origem: origem });
  }
  function fechar() {
    if (!pop.classList.contains("on")) return;
    pop.classList.remove("on"); document.body.style.overflow = "";
    if (foco) foco.focus({ preventScroll: true });
  }
  $("btn-basico").onclick = function () { abrir("basico"); };
  pop.addEventListener("click", function (e) { if (e.target === pop || e.target.hasAttribute("data-fecha")) fechar(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
  document.addEventListener("mouseout", function (e) { if (!visto && !e.relatedTarget && e.clientY < 5 && scrollY > 900) abrir("saida"); });

  // ===== barra de baixo: aparece depois do topo, some nos planos e no vídeo da Helena =====
  var barra = $("rodape"), planos = $("planos"), vsl = document.querySelector(".vplayer");
  function naTela(el) { var r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }
  addEventListener("scroll", function () { barra.classList.toggle("on", scrollY > 700 && !naTela(planos) && !naTela(vsl)); }, { passive: true });

  // ===== até onde a pessoa chegou (painel /admin) =====
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (v) {
      v.forEach(function (x) { if (x.isIntersecting) { evento("secao", { s: x.target.dataset.s, v: 2 }); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -35% 0px" });
    document.querySelectorAll("[data-s]").forEach(function (s) { io.observe(s); });
  }

  // ===== os 10 projetos (mesmos dados do app) =====
  var P = {
    pote: ["Pote Kratky", "1 planta", "R$ 30 a R$ 60", "Não usa", 40, "Janela ou mesa", 1],
    caixa: ["Caixa Kratky", "4 plantas", "R$ 60 a R$ 120", "Não usa", 40, "Janela ou bancada", 1],
    temperos: ["Janela de Temperos", "6 plantas", "R$ 50 a R$ 100", "Não usa", 40, "Parapeito ou bancada", 1],
    flutuante: ["Caixa Flutuante", "6 plantas", "R$ 120 a R$ 200", "De aquário", 35, "Área de serviço"],
    nft6: ["Canos, o primeiro", "6 plantas", "R$ 150 a R$ 250", "Pequena", 35, "Varanda pequena"],
    nft12: ["Bancada de 12", "12 plantas", "R$ 250 a R$ 400", "Pequena", 35, "Varanda ou quintal"],
    torre: ["Torre Vertical", "28 plantas", "R$ 350 a R$ 550", "Média", 35, "Cantinho da varanda"],
    tomate: ["Baldes de Tomate", "2 pés de tomate", "R$ 150 a R$ 250", "Pequena", 70, "Varanda com sol"],
    nft24: ["Bancada Familiar", "24 plantas", "R$ 400 a R$ 650", "Média", 35, "Quintal"],
    nft48: ["Bancada de 48", "48 plantas", "A partir de R$ 900", "Forte", 35, "Quintal"]
  };
  $("gal").innerHTML = Object.keys(P).map(function (k) {
    return '<figure><img src="img/p/' + k + '.webp" alt="" loading="lazy" width="640" height="480"><figcaption>' + P[k][0] + "<span>" + P[k][5] + "<br>" + P[k][1] + "</span></figcaption></figure>";
  }).join("");

  // ===== qual horta cabe na sua casa =====
  var onde = "janela", quer = "folhas";
  function escolha() {
    if (quer === "temperos") return "temperos";
    if (quer === "tomate") return "tomate";
    if (quer === "tudo" && (onde === "varanda" || onde === "quintal")) return "torre";
    return { janela: "caixa", servico: "flutuante", varanda: "nft12", quintal: "nft24" }[onde];
  }
  function marca(caixa, valor) { caixa.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === valor); }); }
  function mostraHorta() {
    var k = escolha(), p = P[k];
    var aviso = quer === "tomate" && (onde === "janela" || onde === "servico") ? "<p>O tomate pede bastante sol. Se aí bate pouco, comece pela alface.</p>" : "";
    marca($("onde"), onde); marca($("quer"), quer);
    $("horta").innerHTML = '<img src="img/p/' + k + '.webp" alt="' + p[0] + '" width="640" height="480"><div><span class="selo">' + (p[6] ? "Vem nos dois planos" : "Vem no Completo") + "</span><h4>" + p[0] + "</h4>" + aviso +
      '<table class="tab"><tbody><tr><td>Você colhe</td><td>' + p[1] + "</td></tr><tr><td>Primeira colheita</td><td>uns&nbsp;" + p[4] + "&nbsp;dias</td></tr><tr><td>Bomba</td><td>" + p[3] + "</td></tr><tr><td>Material</td><td>" + p[2].replace(/ /g, "&nbsp;") + "</td></tr></tbody></table></div>";
  }
  $("onde").onclick = function (e) { var b = e.target.closest("button"); if (b) { onde = b.dataset.v; mostraHorta(); evento("qual_horta", { onde: onde, quer: quer }); } };
  $("quer").onclick = function (e) { var b = e.target.closest("button"); if (b) { quer = b.dataset.v; mostraHorta(); evento("qual_horta", { onde: onde, quer: quer }); } };
  mostraHorta();

  // ===== adubo em colheres (mesma conta do app: 6 g de A, 6 g de B e 0,5 g de C a cada 10 litros) =====
  function colheres(g) {
    var c = g / 5, n = Math.floor(c), r = c - n, t;
    if (r < 0.25) { if (!n) return "1 pitada"; t = String(n); } else if (r < 0.75) t = n ? n + " e meia" : "meia"; else t = String(n + 1);
    return (t + (c >= 1.25 ? " colheres" : " colher")).replace(/ /g, "&nbsp;");
  }
  function adubo(l) {
    marca($("litros"), String(l));
    $("dose").innerHTML = [["Parte A", 6], ["Parte B (cálcio)", 6], ["Parte C (micronutrientes)", 0.5]].map(function (d) { return "<tr><td>" + d[0] + "</td><td>" + colheres(d[1] * l / 10) + "</td></tr>"; }).join("");
  }
  $("litros").onclick = function (e) { var b = e.target.closest("button"); if (b) adubo(+b.dataset.v); };
  adubo(20);

  // ===== Doutor da Planta (mesmo texto do app e do PDF) =====
  var D = {
    amarela: ["Folha amarela", "Folhas amareladas por igual", "O adubo da água ficou fraco ou a água já está velha.", ["Meça a acidez com a fitinha.", "Se a água tem mais de 2 semanas, troque toda.", "Coloque adubo novo, na dose da calculadora."]],
    queimada: ["Ponta queimada", "Pontas marrons ou queimadas", "Adubo forte demais ou calor demais.", ["Complete só com água pura, sem adubo.", "Proteja a horta do sol forte do meio-dia.", "Olhe de novo daqui a 3 dias."]],
    raiz: ["Raiz marrom", "Raiz marrom com cheiro ruim", "Água parada ou quente, com pouco ar para a raiz.", ["Veja se a bomba está ligando.", "Troque toda a água.", "Cubra o reservatório para não pegar sol."]],
    murcha: ["Planta murcha", "Planta murcha mesmo com água", "A água não chega na planta ou faz muito calor.", ["Veja se a água corre em todos os canos.", "Procure mangueira dobrada ou entupida.", "Nos dias quentes, deixe na sombra à tarde."]],
    pulgao: ["Bichinhos", "Bichinhos nas folhas", "Provavelmente pulgão, comum em horta caseira.", ["Tire com a mão ou com um pano úmido.", "Lave as folhas com um jato fraco de água.", "Repita a cada 2 dias por uma semana."]],
    limo: ["Limo verde", "Limo verde na água ou nos canos", "Está entrando luz na água.", ["Cubra o reservatório e os canos transparentes.", "Tampe os furos que estão sem planta.", "Na próxima troca, lave com escova e água."]]
  };
  $("dr").innerHTML = Object.keys(D).map(function (k) { return '<button type="button" data-v="' + k + '"><img src="img/dr/' + k + '.webp" alt="" loading="lazy" width="640" height="480"><span>' + D[k][0] + "</span></button>"; }).join("");
  function doutor(k) {
    marca($("dr"), k);
    $("dr-r").innerHTML = "<div><h4>" + D[k][1] + '</h4><p class="causa"><b>Causa provável:</b> ' + D[k][2] + "</p><b>O que fazer agora</b><ol>" + D[k][3].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol></div>";
  }
  $("dr").onclick = function (e) { var b = e.target.closest("button"); if (b) { doutor(b.dataset.v); evento("doutor", { s: b.dataset.v }); } };
  doutor("amarela");

  // ===== carrosséis =====
  var PAG = [["guia_0", "Guia Completo: a capa"], ["guia_2", "Qual projeto cabe na sua casa"], ["guia_3", "A lista de compras de cada um"], ["doutor_3", "Doutor da Planta: folha amarela"], ["guia_8", "Montagem, uma etapa por vez"], ["guia_13", "O adubo medido em colheres"], ["guia_14", "Como ler a fitinha de acidez"], ["doutor_2", "Raiz boa e raiz doente"], ["b3_7", "Bônus 3: lista para mostrar na loja"], ["guia_15", "Seus 2 minutos por dia"], ["b1_2", "Bônus 1: Horta Sem Abaixar"], ["b4_4", "Bônus 4: receitas com a colheita"], ["b2_2", "Bônus 2: a primeira semana"], ["doutor_5", "Doutor da Planta: raiz marrom"]];
  $("paginas").innerHTML = PAG.map(function (p) { return '<figure><img src="img/pdf/' + p[0] + '.webp" alt="" loading="lazy" width="600" height="849"><figcaption>' + p[1] + "</figcaption></figure>"; }).join("");
  var FOTOS = ["Alface no pote, na janela", "Caixa com 4 pés na varanda", "Bancada de canos, sem abaixar", "Colhida na hora de comer", "Torre num cantinho", "Da horta para a salada", "Raiz limpa, sem terra", "Tomate no balde", "Wrap com a sua alface", "Temperos na cozinha"];
  $("fotos").innerHTML = FOTOS.map(function (t, i) { return '<figure><img src="img/u/' + (i + 1) + '.webp" alt="" loading="lazy" width="480" height="640"><figcaption>' + t + "</figcaption></figure>"; }).join("");
  window.trilhos();
})();
