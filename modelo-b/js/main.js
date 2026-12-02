/* JS comum aos dois modelos. Sem dependências. */
(function () {
  "use strict";
  var doc = document;
  var body = doc.body;
  var cabecalho = doc.querySelector(".cabecalho");
  var botaoMenu = doc.querySelector(".menu-botao");
  var menu = doc.getElementById("menu-principal");
  var flutuante = doc.querySelector(".flutuante");
  var topo = doc.getElementById("inicio");
  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Cabeçalho ganha fundo e sombra ao rolar */
  function aoRolar() {
    if (cabecalho) cabecalho.classList.toggle("rolou", window.scrollY > 10);
  }
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  /* 2. Menu de celular: abre em tela cheia, fecha no link, fora dele ou no Esc, trava o fundo */
  function abrirMenu(abrir) {
    if (!menu || !botaoMenu) return;
    body.classList.toggle("menu-aberto", abrir);
    botaoMenu.setAttribute("aria-expanded", abrir ? "true" : "false");
    botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  }
  if (botaoMenu) {
    botaoMenu.addEventListener("click", function (e) {
      e.stopPropagation();
      abrirMenu(!body.classList.contains("menu-aberto"));
    });
  }
  if (menu) {
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) abrirMenu(false);          // tocou num link
      else if (e.target === menu) abrirMenu(false);          // tocou no fundo do menu (fora da lista)
    });
  }
  doc.addEventListener("click", function (e) {
    if (body.classList.contains("menu-aberto") && !e.target.closest("#menu-principal, .menu-botao")) abrirMenu(false);
  });
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") abrirMenu(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 992) abrirMenu(false);
  });

  if (!("IntersectionObserver" in window)) {
    doc.querySelectorAll(".revelar").forEach(function (el) { el.classList.add("visivel"); });
    if (flutuante) flutuante.classList.add("mostrar");
    return;
  }

  /* 3. Link do menu marcado conforme a seção visível */
  var links = {};
  doc.querySelectorAll('#menu-principal a[href^="#"]').forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  var observadorSecao = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (!en.isIntersecting) return;
      Object.keys(links).forEach(function (id) {
        links[id].classList.toggle("ativo", id === en.target.id);
        if (id === en.target.id) links[id].setAttribute("aria-current", "true");
        else links[id].removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  doc.querySelectorAll("main section[id]").forEach(function (s) { observadorSecao.observe(s); });

  /* 5. Botão flutuante aparece só depois de passar do topo */
  if (flutuante && topo) {
    new IntersectionObserver(function (entradas) {
      flutuante.classList.toggle("mostrar", !entradas[0].isIntersecting);
    }, { threshold: 0.12 }).observe(topo);
  }

  /* 6. Animação de aparecer ao rolar */
  var revelar = doc.querySelectorAll(".revelar");
  if (semMovimento) {
    revelar.forEach(function (el) { el.classList.add("visivel"); });
  } else {
    var observadorRevelar = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("visivel");
          obs.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revelar.forEach(function (el) { observadorRevelar.observe(el); });
  }
})();

/* Abas (cardápio do modelo B). Teclado: setas esquerda/direita. */
(function () {
  document.querySelectorAll("[data-abas]").forEach(function (grupo) {
    var botoes = Array.prototype.slice.call(grupo.querySelectorAll('[role="tab"]'));
    function ativar(btn, focar) {
      botoes.forEach(function (b) {
        var sel = b === btn;
        b.setAttribute("aria-selected", sel ? "true" : "false");
        b.tabIndex = sel ? 0 : -1;
        var painel = document.getElementById(b.getAttribute("aria-controls"));
        if (painel) painel.hidden = !sel;
      });
      if (focar) btn.focus();
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    botoes.forEach(function (b, i) {
      b.addEventListener("click", function () { ativar(b, false); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") ativar(botoes[(i + 1) % botoes.length], true);
        if (e.key === "ArrowLeft") ativar(botoes[(i - 1 + botoes.length) % botoes.length], true);
      });
    });
  });
})();
