/* ============================================================================
   PÁGINA DA MARCA: /aprovacao/?c=CODIGO

   A marca abre o link, lê os roteiros, escolhe o gancho, toca em qualquer
   texto pra comentar e aprova no fim de cada roteiro. Não precisa de conta.

   Outros jeitos de abrir (nada é salvo nesses dois):
     ?demo=1    um exemplo pronto, pra ver como fica
     ?previa=1  a prévia que o painel montou antes de salvar
============================================================================ */
"use strict";

var TXT = {
  pt: {
    rotulo: "Aprovação de roteiro", roteirosPara: "Roteiros para", aprovados: "{n} de {t} aprovados",
    antes: "Pra ver antes de aprovar", podeFalar: "Pode falar", naoPodeFalar: "Não pode falar",
    roteiros: "Roteiros", obs: "Observação do briefing", escolhaGancho: "Escolha o gancho",
    escolher: "Escolher", escolhido: "Escolhido", oRoteiro: "O roteiro, depois do gancho", gancho: "Gancho",
    cena: "Cena", angulo: "Ângulo", tela: "Na tela", comentar: "Comentar", aprovar: "Aprovar roteiro",
    aprovadoPor: "Aprovado por {nome}", em: "em {data}", comGancho: "Gancho escolhido: {g}",
    esperando: "Esperando aprovação", aprovado: "Aprovado", toque: "Toque pra abrir",
    comentarios: "Comentários", respostaLuana: "Resposta da Luana",
    janelaComentar: "Deixe seu comentário", sobreTrecho: "Sobre este trecho", seuComentario: "Seu comentário ou sugestão",
    seuNome: "Seu nome", nomeEx: "Ex.: Ana, marketing", enviar: "Enviar", cancelar: "Cancelar",
    janelaAprovar: "Aprovar este roteiro?", confirmar: "Sim, aprovar", precisaGancho: "Escolha um gancho antes de aprovar.",
    precisaNome: "Escreva seu nome.", precisaTexto: "Escreva o comentário.",
    abTitulo: "Quer um segundo gancho pro teste A/B?", abTexto: "Gravo também uma segunda abertura pra vocês testarem qual funciona melhor.",
    abPreco: "Valor extra: {p}", abNao: "Não, só um", abEscolha: "Escolha o segundo gancho:",
    obrigada: "Obrigada! Recebi.", aprovadoOk: "Roteiro aprovado. Obrigada!", erro: "Não consegui enviar. Confira a internet e tente de novo.",
    jaAprovado: "Esse roteiro já foi aprovado. Pra trocar o gancho, deixe um comentário.",
    naoAchei: "Não encontrei essa página", naoAcheiTxt: "Confira se o link está completo. Se continuar, me chama que eu mando de novo.",
    previa: "Prévia: nada do que você fizer aqui é salvo.", demo: "Exemplo: nada do que você fizer aqui é salvo.",
    feito: "Roteiros por", geral: "Comentário geral", formato: "Formato", duracao: "Duração", onde: "Onde vai rodar",
    abrirLink: "Abrir"
  },
  en: {
    rotulo: "Script approval", roteirosPara: "Scripts for", aprovados: "{n} of {t} approved",
    antes: "Check before approving", podeFalar: "OK to say", naoPodeFalar: "Don't say",
    roteiros: "Scripts", obs: "Briefing note", escolhaGancho: "Pick the hook",
    escolher: "Choose", escolhido: "Chosen", oRoteiro: "The script, after the hook", gancho: "Hook",
    cena: "Scene", angulo: "Angle", tela: "On screen", comentar: "Comment", aprovar: "Approve script",
    aprovadoPor: "Approved by {nome}", em: "on {data}", comGancho: "Chosen hook: {g}",
    esperando: "Waiting for approval", aprovado: "Approved", toque: "Tap to open",
    comentarios: "Comments", respostaLuana: "Reply from Luana",
    janelaComentar: "Leave a comment", sobreTrecho: "About this part", seuComentario: "Your comment or suggestion",
    seuNome: "Your name", nomeEx: "e.g. Anna, marketing", enviar: "Send", cancelar: "Cancel",
    janelaAprovar: "Approve this script?", confirmar: "Yes, approve", precisaGancho: "Pick a hook before approving.",
    precisaNome: "Please write your name.", precisaTexto: "Please write your comment.",
    abTitulo: "Want a second hook for an A/B test?", abTexto: "I'll also record a second opening so you can test which one works best.",
    abPreco: "Extra: {p}", abNao: "No, just one", abEscolha: "Pick the second hook:",
    obrigada: "Thank you! Got it.", aprovadoOk: "Script approved. Thank you!", erro: "Couldn't send. Check your connection and try again.",
    jaAprovado: "This script is already approved. To change the hook, leave a comment.",
    naoAchei: "Page not found", naoAcheiTxt: "Please check the link is complete. If it keeps happening, let me know and I'll send it again.",
    previa: "Preview: nothing you do here is saved.", demo: "Example: nothing you do here is saved.",
    feito: "Scripts by", geral: "General comment", formato: "Format", duracao: "Length", onde: "Where it runs",
    abrirLink: "Open"
  },
  es: {
    rotulo: "Aprobación de guion", roteirosPara: "Guiones para", aprovados: "{n} de {t} aprobados",
    antes: "Para ver antes de aprobar", podeFalar: "Se puede decir", naoPodeFalar: "No se puede decir",
    roteiros: "Guiones", obs: "Nota del briefing", escolhaGancho: "Elige el gancho",
    escolher: "Elegir", escolhido: "Elegido", oRoteiro: "El guion, después del gancho", gancho: "Gancho",
    cena: "Escena", angulo: "Ángulo", tela: "En pantalla", comentar: "Comentar", aprovar: "Aprobar guion",
    aprovadoPor: "Aprobado por {nome}", em: "el {data}", comGancho: "Gancho elegido: {g}",
    esperando: "Esperando aprobación", aprovado: "Aprobado", toque: "Toca para abrir",
    comentarios: "Comentarios", respostaLuana: "Respuesta de Luana",
    janelaComentar: "Deja tu comentario", sobreTrecho: "Sobre esta parte", seuComentario: "Tu comentario o sugerencia",
    seuNome: "Tu nombre", nomeEx: "Ej.: Ana, marketing", enviar: "Enviar", cancelar: "Cancelar",
    janelaAprovar: "¿Aprobar este guion?", confirmar: "Sí, aprobar", precisaGancho: "Elige un gancho antes de aprobar.",
    precisaNome: "Escribe tu nombre.", precisaTexto: "Escribe el comentario.",
    abTitulo: "¿Quieres un segundo gancho para un test A/B?", abTexto: "Grabo también una segunda apertura para que prueben cuál funciona mejor.",
    abPreco: "Valor extra: {p}", abNao: "No, solo uno", abEscolha: "Elige el segundo gancho:",
    obrigada: "¡Gracias! Recibido.", aprovadoOk: "Guion aprobado. ¡Gracias!", erro: "No se pudo enviar. Revisa la conexión e intenta de nuevo.",
    jaAprovado: "Este guion ya fue aprobado. Para cambiar el gancho, deja un comentario.",
    naoAchei: "No encontré esta página", naoAcheiTxt: "Revisa que el enlace esté completo. Si sigue igual, avísame y te lo envío de nuevo.",
    previa: "Vista previa: nada de lo que hagas aquí se guarda.", demo: "Ejemplo: nada de lo que hagas aquí se guarda.",
    feito: "Guiones de", geral: "Comentario general", formato: "Formato", duracao: "Duración", onde: "Dónde se publica",
    abrirLink: "Abrir"
  }
};
var PARTES_TRAD = {
  "identificação": { en: "Hook in", es: "Identificación" },
  "solução": { en: "Solution", es: "Solución" },
  "prova": { en: "Proof", es: "Prueba" },
  "fechamento": { en: "Closing", es: "Cierre" },
  "cta": { en: "CTA", es: "CTA" }
};

var IC = {
  seta: '<svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  balao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  selo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
};

var params = new URLSearchParams(location.search);
var modo = params.get("demo") ? "demo" : params.get("previa") ? "previa" : "real";
var codigo = params.get("c") || "";
var pag = null;            // a página (marca, roteiros...)
var eventos = [];          // o que já aconteceu
var idioma = "pt";
var abertos = {};          // quais roteiros estão abertos
var raiz = document.getElementById("pagina");

function t(chave, vars){
  var s = (TXT[idioma] && TXT[idioma][chave]) || TXT.pt[chave] || chave;
  Object.keys(vars || {}).forEach(function(k){ s = s.replace("{" + k + "}", vars[k]); });
  return s;
}
function esc(s){
  if(s === null || s === undefined) return "";
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function linhas(s){ return String(s || "").split(/\n|;/).map(function(x){ return x.trim(); }).filter(Boolean); }
function urlSegura(u){
  u = String(u || "").trim();
  if(/^data:image\//i.test(u)) return u;
  if(/^https?:\/\//i.test(u)) return u;
  if(/^[\w-]+(\.[\w-]+)+/.test(u)) return "https://" + u;
  return "";
}
function nomeParte(nome){
  var k = String(nome || "").trim().toLowerCase();
  if(idioma !== "pt" && PARTES_TRAD[k]) return PARTES_TRAD[k][idioma];
  return nome;
}
function toast(msg){
  var v = document.querySelector(".aviso-toast");
  if(v) v.remove();
  var d = document.createElement("div");
  d.className = "aviso-toast";
  d.setAttribute("role", "status");
  d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(function(){ d.remove(); }, 3200);
}

/* ---------- carregar ---------- */
async function carregar(){
  try{
    var guardado = localStorage.getItem("aprov_idioma");
    if(guardado && TXT[guardado]) idioma = guardado;
  }catch(e){}

  if(modo === "demo"){
    pag = aprovExemplo();
    eventos = [];
  }else if(modo === "previa"){
    try{ pag = aprovNormalizar(JSON.parse(localStorage.getItem("aprov_previa") || "null")); }catch(e){ pag = null; }
    eventos = [];
  }else{
    if(!codigo || !window.banco){ return naoAchei(); }
    try{
      var r = await banco.rpc("aprov_publica", { p_codigo: codigo });
      if(r.error || !r.data) return naoAchei();
      pag = aprovNormalizar(r.data.pagina);
      eventos = r.data.eventos || [];
    }catch(e){
      console.error(e);
      return naoAchei();
    }
    // avisa a Luana que a marca abriu (no máximo uma vez a cada 30 min)
    banco.rpc("aprov_registrar", { p_codigo: codigo, p_tipo: "abriu" }).then(function(){}, function(){});
  }
  if(!pag) return naoAchei();

  if(!pag.idiomas) idioma = "pt";
  aplicarCores();
  document.title = (pag.marca ? pag.marca + " | " : "") + t("rotulo");

  // abre o primeiro roteiro que ainda não foi aprovado
  var primeiro = pag.roteiros.find(function(ro){ return !aprovEstado(eventos, ro.id).aprovado; });
  if(primeiro) abertos[primeiro.id] = true;
  desenhar();
}

function naoAchei(){
  raiz.innerHTML = '<div class="mensagem"><b>' + esc(t("naoAchei")) + '</b>' + esc(t("naoAcheiTxt")) + '</div>';
}

function aplicarCores(){
  var p = aprovPaleta(pag.cor);
  var r = document.documentElement.style;
  r.setProperty("--marca", p.cor);
  r.setProperty("--marca-sobre", p.sobre);
  r.setProperty("--marca-escura", p.escuro);
  r.setProperty("--marca-clara", p.claro);
  r.setProperty("--marca-media", p.medio);
}

/* ---------- desenhar a página ---------- */
function textoTraduzido(campo){
  if(idioma === "pt") return pag[campo];
  var tr = pag.traducoes[idioma] || {};
  return tr[campo] || pag[campo];
}

function desenhar(){
  document.documentElement.lang = idioma === "pt" ? "pt-BR" : idioma;
  if(modo !== "real"){
    var f = document.getElementById("faixaPrevia");
    f.textContent = t(modo === "demo" ? "demo" : "previa");
    f.hidden = false;
  }
  var total = pag.roteiros.length;
  var feitos = pag.roteiros.filter(function(ro){ return !!aprovEstado(eventos, ro.id).aprovado; }).length;

  var instrucao = idioma === "pt"
    ? (pag.instrucao || APROV_INSTRUCAO_PADRAO.pt)
    : ((pag.traducoes[idioma] || {}).instrucao || APROV_INSTRUCAO_PADRAO[idioma]);

  var logo = urlSegura(pag.logo)
    ? '<img class="logo" src="' + esc(urlSegura(pag.logo)) + '" alt="' + esc(pag.marca) + '">'
    : '<span class="logo-texto">' + esc(pag.marca) + '</span>';

  var html =
    '<header class="topo">' + logo +
      (pag.idiomas ? '<div class="idiomas" role="group" aria-label="Idioma">' +
        ["pt", "en", "es"].map(function(l){ return '<button type="button" data-idioma="' + l + '" aria-pressed="' + (l === idioma) + '">' + l.toUpperCase() + '</button>'; }).join("") +
      '</div>' : '') +
    '</header>' +
    '<section class="capa">' +
      '<span class="rotulo">' + esc(t("rotulo")) + '</span>' +
      '<h1>' + esc(t("roteirosPara")) + ' ' + esc(pag.produto || pag.marca) + '</h1>' +
      '<p class="instrucao">' + esc(instrucao) + '</p>' +
      (total ? '<div class="progresso"><div class="barra"><i style="width:' + Math.round(feitos / total * 100) + '%"></i></div><span>' + esc(t("aprovados", { n: feitos, t: total })) + '</span></div>' : '') +
    '</section>';

  html += desenharReferencias();

  html += '<h2 class="secao-titulo">' + esc(t("roteiros")) + '</h2>';
  pag.roteiros.forEach(function(ro, i){ html += desenharRoteiro(ro, i); });

  // comentários gerais (sem roteiro)
  var geral = aprovEstado(eventos, null);
  html += '<div class="geral">' +
    desenharComentarios(geral.comentarios) +
    '<div class="acoes"><button type="button" class="btn btn-sec" data-comentar-geral>' + IC.balao + esc(t("geral")) + '</button></div>' +
  '</div>';

  html += '<footer class="rodape"><span class="ass">Luana Coin</span>' + esc(t("feito")) + ' <a href="https://luanacoin.com" target="_blank" rel="noopener">luanacoin.com</a></footer>';

  raiz.innerHTML = html;
  ligarEventos();
}

function desenharReferencias(){
  var refs = pag.referencias.filter(function(r){ return urlSegura(r.url); });
  var pode = linhas(textoTraduzido("pode_falar"));
  var nao = linhas(textoTraduzido("nao_pode_falar"));
  if(!refs.length && !pode.length && !nao.length) return "";

  var html = '<h2 class="secao-titulo">' + esc(t("antes")) + '</h2>';
  if(refs.length){
    html += '<div class="refs">' + refs.map(function(r){
      var u = urlSegura(r.url);
      var titulo = r.titulo || u.replace(/^https?:\/\//, "").slice(0, 40);
      if(r.tipo === "imagem"){
        return '<div class="ref"><img src="' + esc(u) + '" alt="' + esc(r.titulo || "") + '" loading="lazy" data-zoom>' +
          (r.titulo ? '<span class="ref-txt">' + esc(r.titulo) + '</span>' : '') + '</div>';
      }
      if(r.tipo === "video"){
        var emb = aprovEmbedVideo(u);
        if(emb === "arquivo") return '<div class="ref"><video src="' + esc(u) + '" controls playsinline preload="metadata"></video><span class="ref-txt">' + esc(titulo) + '</span></div>';
        if(emb) return '<div class="ref"><iframe src="' + esc(emb) + '" allowfullscreen loading="lazy" title="' + esc(titulo) + '"></iframe><span class="ref-txt">' + esc(titulo) + '</span></div>';
        return '<div class="ref"><a class="ref-txt" href="' + esc(u) + '" target="_blank" rel="noopener">' + IC.play + esc(titulo) + '</a></div>';
      }
      return '<div class="ref"><a class="ref-txt" href="' + esc(u) + '" target="_blank" rel="noopener">' + IC.link + esc(titulo) + '</a></div>';
    }).join("") + '</div>';
  }
  if(pode.length || nao.length){
    html += '<div class="palavras">' +
      (pode.length ? '<div class="bloco pode"><h3><i>' + IC.check.replace('viewBox', 'width="14" height="14" viewBox') + '</i>' + esc(t("podeFalar")) + '</h3><div class="chips">' + pode.map(function(w){ return '<span>' + esc(w) + '</span>'; }).join("") + '</div></div>' : '') +
      (nao.length ? '<div class="bloco naopode"><h3><i>✕</i>' + esc(t("naoPodeFalar")) + '</h3><div class="chips">' + nao.map(function(w){ return '<span>' + esc(w) + '</span>'; }).join("") + '</div></div>' : '') +
    '</div>';
  }
  return html;
}

// texto em que a marca pode tocar pra comentar
function tocavel(texto, roteiroId, rotulo, comentados){
  var marcado = comentados.indexOf(texto) >= 0 ? " tem-comentario" : "";
  return '<span class="tocavel' + marcado + '" tabindex="0" role="button" data-trecho="' + esc(texto) + '" data-rotulo="' + esc(rotulo || "") + '" data-roteiro="' + esc(roteiroId) + '">' + esc(texto) + '</span>';
}

function desenharRoteiro(ro, i){
  var est = aprovEstado(eventos, ro.id);
  var aberto = !!abertos[ro.id];
  var comentados = est.comentarios.map(function(c){ return c.ev.trecho; }).filter(Boolean);
  var meta = [ro.formato, ro.duracao, ro.onde].filter(Boolean).join(" · ");
  var obs = idioma === "en" ? (ro.obs_en || ro.observacao) : idioma === "es" ? (ro.obs_es || ro.observacao) : ro.observacao;
  var ganchoEscolhido = est.aprovado ? est.aprovado.gancho_id : est.gancho ? est.gancho.gancho_id : null;
  var ganchoObj = ro.ganchos.find(function(g){ return g.id === ganchoEscolhido; });
  var ganchosValidos = ro.ganchos.filter(function(g){ return g.texto.trim(); });

  var html = '<article class="roteiro' + (est.aprovado ? " aprovado" : "") + '">' +
    '<button type="button" class="roteiro-cab" aria-expanded="' + aberto + '" data-abrir="' + esc(ro.id) + '">' +
      '<span class="roteiro-num">' + (est.aprovado ? IC.check.replace('viewBox', 'width="20" height="20" viewBox') : (i + 1)) + '</span>' +
      '<span class="t"><b>' + esc(ro.titulo || (t("roteiros") + " " + (i + 1))) + '</b><span>' + esc(meta || t("toque")) + '</span></span>' +
      '<span class="estado ' + (est.aprovado ? "ok" : "esperando") + '">' + esc(t(est.aprovado ? "aprovado" : "esperando")) + '</span>' +
      IC.seta +
    '</button>';

  if(aberto){
    html += '<div class="roteiro-corpo">';
    if(obs) html += '<div class="obs"><small>' + esc(t("obs")) + '</small>' + tocavel(obs, ro.id, t("obs"), comentados) + '</div>';

    if(ganchosValidos.length){
      html += '<p class="sub">' + esc(t("escolhaGancho")) + '</p><div class="ganchos">' +
        ganchosValidos.map(function(g, gi){
          var sel = g.id === ganchoEscolhido;
          return '<div class="gancho' + (sel ? " escolhido" : "") + '">' +
            '<span class="letra">' + String.fromCharCode(65 + gi) + '</span>' +
            '<span class="txt">' + tocavel(g.texto, ro.id, t("gancho") + " " + String.fromCharCode(65 + gi), comentados) + '</span>' +
            '<button type="button" class="btn-escolher" data-gancho="' + esc(g.id) + '" data-roteiro="' + esc(ro.id) + '"' + (sel ? ' aria-pressed="true"' : '') + '>' +
              (sel ? esc(t("escolhido")) : esc(t("escolher"))) + '</button>' +
          '</div>';
        }).join("") + '</div>';

      // segundo gancho pro teste A/B
      if(pag.ab_ativo && ganchosValidos.length > 1 && ganchoEscolhido){
        var abId = est.ab ? est.ab.gancho_id : null;
        html += '<div class="ab"><b>' + esc(t("abTitulo")) + '</b>' + esc(t("abTexto")) +
          (pag.ab_preco ? ' <strong>' + esc(t("abPreco", { p: pag.ab_preco })) + '</strong>' : '') +
          '<div class="ab-opcoes"><span style="font-size:.8rem;align-self:center">' + esc(t("abEscolha")) + '</span>' +
          ganchosValidos.map(function(g, gi){
            if(g.id === ganchoEscolhido) return "";
            return '<button type="button" data-ab="' + esc(g.id) + '" data-roteiro="' + esc(ro.id) + '" aria-pressed="' + (g.id === abId) + '">' + esc(t("gancho")) + ' ' + String.fromCharCode(65 + gi) + '</button>';
          }).join("") +
          '<button type="button" data-ab="nao" data-roteiro="' + esc(ro.id) + '" aria-pressed="' + (!abId && est.abRespondeu) + '">' + esc(t("abNao")) + '</button>' +
          '</div></div>';
      }
    }

    if(ro.partes.length){
      html += '<p class="sub">' + esc(t("oRoteiro")) + '</p><div class="partes">';
      if(ganchoObj){
        html += '<div class="parte parte-gancho"><div class="parte-nome">' + esc(t("gancho")) + '</div><div class="fala">' + esc(ganchoObj.texto) + '</div></div>';
      }
      ro.partes.forEach(function(pa){
        var det = [["cena", pa.cena], ["angulo", pa.angulo], ["tela", pa.tela]].filter(function(d){ return d[1]; });
        html += '<div class="parte">' +
          (pa.nome ? '<div class="parte-nome">' + esc(nomeParte(pa.nome)) + '</div>' : '') +
          (pa.fala ? '<div class="fala">' + tocavel(pa.fala, ro.id, nomeParte(pa.nome), comentados) + '</div>' : '') +
          (det.length ? '<div class="detalhes">' + det.map(function(d){
            return '<span class="detalhe"><em>' + esc(t(d[0])) + ':</em>' + tocavel(d[1], ro.id, nomeParte(pa.nome) + " · " + t(d[0]), comentados) + '</span>';
          }).join("") + '</div>' : '') +
        '</div>';
      });
      html += '</div>';
    }

    html += desenharComentarios(est.comentarios);

    if(est.aprovado){
      var gTxt = est.aprovado.gancho_texto || (ganchoObj && ganchoObj.texto) || "";
      html += '<div class="selo">' + IC.selo + '<div><b>' + esc(t("aprovadoPor", { nome: est.aprovado.nome || "" })) + ' ' + esc(t("em", { data: aprovDataHora(est.aprovado.created_at, idioma) })) + '</b>' +
        (gTxt ? esc(t("comGancho", { g: gTxt })) : '') + '</div></div>' +
        '<div class="acoes"><button type="button" class="btn btn-sec" data-comentar="' + esc(ro.id) + '">' + IC.balao + esc(t("comentar")) + '</button></div>';
    }else{
      html += '<div class="acoes">' +
        '<button type="button" class="btn btn-sec" data-comentar="' + esc(ro.id) + '">' + IC.balao + esc(t("comentar")) + '</button>' +
        '<button type="button" class="btn btn-pri" data-aprovar="' + esc(ro.id) + '">' + IC.check + esc(t("aprovar")) + '</button>' +
      '</div>';
    }
    html += '</div>';
  }
  return html + '</article>';
}

function desenharComentarios(lista){
  if(!lista.length) return "";
  return '<div class="comentarios"><p class="sub" style="margin:4px 0 0">' + esc(t("comentarios")) + '</p>' + lista.map(function(c){
    var ev = c.ev;
    var luana = ev.autor === "luana";
    var h = '<div class="com' + (luana ? " luana" : "") + '"><div class="quem"><b>' + esc(luana ? t("respostaLuana") : (ev.nome || "")) + '</b> · ' + esc(aprovDataHora(ev.created_at, idioma)) + '</div>' +
      (ev.trecho ? '<div class="trecho">' + esc(ev.trecho.length > 160 ? ev.trecho.slice(0, 160) + "..." : ev.trecho) + '</div>' : '') +
      '<p>' + esc(ev.texto) + '</p></div>';
    c.respostas.forEach(function(r){
      h += '<div class="com luana"><div class="quem"><b>' + esc(t("respostaLuana")) + '</b> · ' + esc(aprovDataHora(r.created_at, idioma)) + '</div><p>' + esc(r.texto) + '</p></div>';
    });
    return h;
  }).join("") + '</div>';
}

/* ---------- cliques ---------- */
function ligarEventos(){
  raiz.querySelectorAll("[data-idioma]").forEach(function(b){
    b.addEventListener("click", function(){
      idioma = b.dataset.idioma;
      try{ localStorage.setItem("aprov_idioma", idioma); }catch(e){}
      desenhar();
    });
  });
  raiz.querySelectorAll("[data-abrir]").forEach(function(b){
    b.addEventListener("click", function(){
      abertos[b.dataset.abrir] = !abertos[b.dataset.abrir];
      desenhar();
      if(abertos[b.dataset.abrir]){
        var novo = raiz.querySelector('[data-abrir="' + CSS.escape(b.dataset.abrir) + '"]');
        if(novo && novo.getBoundingClientRect().top < 0) novo.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
  raiz.querySelectorAll(".tocavel").forEach(function(s){
    function abrir(){ janelaComentar(s.dataset.roteiro, s.dataset.trecho, s.dataset.rotulo); }
    s.addEventListener("click", abrir);
    s.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); abrir(); } });
  });
  raiz.querySelectorAll("[data-comentar]").forEach(function(b){
    b.addEventListener("click", function(){ janelaComentar(b.dataset.comentar, "", ""); });
  });
  var g = raiz.querySelector("[data-comentar-geral]");
  if(g) g.addEventListener("click", function(){ janelaComentar(null, "", ""); });
  raiz.querySelectorAll("[data-gancho]").forEach(function(b){
    b.addEventListener("click", function(){ escolherGancho(b.dataset.roteiro, b.dataset.gancho); });
  });
  raiz.querySelectorAll("[data-ab]").forEach(function(b){
    b.addEventListener("click", function(){ escolherAB(b.dataset.roteiro, b.dataset.ab); });
  });
  raiz.querySelectorAll("[data-aprovar]").forEach(function(b){
    b.addEventListener("click", function(){ janelaAprovar(b.dataset.aprovar); });
  });
  raiz.querySelectorAll("[data-zoom]").forEach(function(img){
    img.addEventListener("click", function(){
      var z = document.createElement("div");
      z.className = "zoom";
      z.innerHTML = '<img src="' + esc(img.src) + '" alt="">';
      z.addEventListener("click", function(){ z.remove(); });
      document.body.appendChild(z);
    });
  });
}

/* ---------- registrar o que a marca fez ---------- */
async function registrar(dados){
  if(modo !== "real"){
    var falso = Object.assign({ id: aprovId(), created_at: new Date().toISOString(), autor: "marca" }, dados);
    eventos.push(falso);
    return falso;
  }
  var r = await banco.rpc("aprov_registrar", {
    p_codigo: codigo, p_tipo: dados.tipo, p_roteiro: dados.roteiro_id || null, p_nome: dados.nome || null,
    p_gancho_id: dados.gancho_id || null, p_gancho_texto: dados.gancho_texto || null,
    p_trecho: dados.trecho || null, p_texto: dados.texto || null
  });
  if(r.error) throw r.error;
  if(r.data) eventos.push(r.data);
  return r.data;
}

function nomeGuardado(){ try{ return localStorage.getItem("aprov_nome") || ""; }catch(e){ return ""; } }
function guardarNome(n){ try{ localStorage.setItem("aprov_nome", n); }catch(e){} }

function acharRoteiro(id){ return pag.roteiros.find(function(r){ return r.id === id; }); }

async function escolherGancho(roteiroId, ganchoId){
  var est = aprovEstado(eventos, roteiroId);
  if(est.aprovado){ toast(t("jaAprovado")); return; }
  var ro = acharRoteiro(roteiroId);
  var g = ro && ro.ganchos.find(function(x){ return x.id === ganchoId; });
  if(!g) return;
  if(est.gancho && est.gancho.gancho_id === ganchoId) return;
  try{
    await registrar({ tipo: "gancho", roteiro_id: roteiroId, gancho_id: ganchoId, gancho_texto: g.texto, nome: nomeGuardado() });
    desenhar();
  }catch(e){ console.error(e); toast(t("erro")); }
}

async function escolherAB(roteiroId, ganchoId){
  var ro = acharRoteiro(roteiroId);
  var g = ro && ro.ganchos.find(function(x){ return x.id === ganchoId; });
  try{
    await registrar({ tipo: "ab", roteiro_id: roteiroId, gancho_id: g ? g.id : null, gancho_texto: g ? g.texto : null, texto: g ? "sim" : "nao", nome: nomeGuardado() });
    desenhar();
    toast(t("obrigada"));
  }catch(e){ console.error(e); toast(t("erro")); }
}

/* ---------- janelas ---------- */
function abrirJanela(html, aoAbrir){
  var fundo = document.createElement("div");
  fundo.className = "fundo-janela";
  fundo.innerHTML = '<div class="janela" role="dialog" aria-modal="true">' + html + '</div>';
  function fechar(){ fundo.remove(); document.removeEventListener("keydown", esc_); }
  function esc_(e){ if(e.key === "Escape") fechar(); }
  fundo.addEventListener("click", function(e){ if(e.target === fundo) fechar(); });
  document.addEventListener("keydown", esc_);
  document.body.appendChild(fundo);
  fundo.querySelectorAll("[data-fechar]").forEach(function(b){ b.addEventListener("click", fechar); });
  aoAbrir(fundo.querySelector(".janela"), fechar);
}

function janelaComentar(roteiroId, trecho, rotulo){
  abrirJanela(
    '<h2>' + esc(t("janelaComentar")) + '</h2>' +
    (trecho ? '<div class="trecho"><b>' + esc(rotulo || t("sobreTrecho")) + ':</b> ' + esc(trecho) + '</div>' : '') +
    '<label for="jTexto">' + esc(t("seuComentario")) + '</label>' +
    '<textarea id="jTexto" maxlength="3000"></textarea>' +
    '<label for="jNome">' + esc(t("seuNome")) + '</label>' +
    '<input id="jNome" maxlength="100" placeholder="' + esc(t("nomeEx")) + '" value="' + esc(nomeGuardado()) + '">' +
    '<p class="erro" id="jErro" hidden></p>' +
    '<div class="acoes"><button type="button" class="btn btn-sec" data-fechar>' + esc(t("cancelar")) + '</button>' +
    '<button type="button" class="btn btn-pri" id="jEnviar">' + esc(t("enviar")) + '</button></div>',
    function(j, fechar){
      var txt = j.querySelector("#jTexto"), nome = j.querySelector("#jNome"), erro = j.querySelector("#jErro"), btn = j.querySelector("#jEnviar");
      setTimeout(function(){ txt.focus(); }, 50);
      btn.addEventListener("click", async function(){
        erro.hidden = true;
        if(!txt.value.trim()){ erro.textContent = t("precisaTexto"); erro.hidden = false; return; }
        if(!nome.value.trim()){ erro.textContent = t("precisaNome"); erro.hidden = false; nome.focus(); return; }
        guardarNome(nome.value.trim());
        btn.disabled = true;
        try{
          await registrar({ tipo: "comentario", roteiro_id: roteiroId, trecho: trecho ? (rotulo ? rotulo + ": " : "") + trecho : "", texto: txt.value.trim(), nome: nome.value.trim() });
          fechar();
          desenhar();
          toast(t("obrigada"));
        }catch(e){
          console.error(e);
          btn.disabled = false;
          erro.textContent = t("erro"); erro.hidden = false;
        }
      });
    }
  );
}

function janelaAprovar(roteiroId){
  var ro = acharRoteiro(roteiroId);
  var est = aprovEstado(eventos, roteiroId);
  var ganchosValidos = ro.ganchos.filter(function(g){ return g.texto.trim(); });
  var g = est.gancho && ro.ganchos.find(function(x){ return x.id === est.gancho.gancho_id; });
  if(ganchosValidos.length && !g){
    toast(t("precisaGancho"));
    var primeiro = raiz.querySelector('[data-gancho][data-roteiro="' + CSS.escape(roteiroId) + '"]');
    if(primeiro) primeiro.closest(".ganchos").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  abrirJanela(
    '<h2>' + esc(t("janelaAprovar")) + '</h2>' +
    '<div class="resumo"><b>' + esc(ro.titulo || "") + '</b>' + (g ? '<br>' + esc(t("comGancho", { g: g.texto })) : '') +
      (est.ab ? '<br>A/B: ' + esc(est.ab.gancho_texto || "") : '') + '</div>' +
    '<label for="jNome">' + esc(t("seuNome")) + '</label>' +
    '<input id="jNome" maxlength="100" placeholder="' + esc(t("nomeEx")) + '" value="' + esc(nomeGuardado()) + '">' +
    '<p class="erro" id="jErro" hidden></p>' +
    '<div class="acoes"><button type="button" class="btn btn-sec" data-fechar>' + esc(t("cancelar")) + '</button>' +
    '<button type="button" class="btn btn-pri" id="jEnviar">' + IC.check + esc(t("confirmar")) + '</button></div>',
    function(j, fechar){
      var nome = j.querySelector("#jNome"), erro = j.querySelector("#jErro"), btn = j.querySelector("#jEnviar");
      setTimeout(function(){ nome.focus(); }, 50);
      btn.addEventListener("click", async function(){
        erro.hidden = true;
        if(!nome.value.trim()){ erro.textContent = t("precisaNome"); erro.hidden = false; nome.focus(); return; }
        guardarNome(nome.value.trim());
        btn.disabled = true;
        try{
          await registrar({ tipo: "aprovou", roteiro_id: roteiroId, nome: nome.value.trim(), gancho_id: g ? g.id : null, gancho_texto: g ? g.texto : null });
          fechar();
          // fecha este e abre o próximo que falta
          abertos[roteiroId] = false;
          var proximo = pag.roteiros.find(function(r){ return !aprovEstado(eventos, r.id).aprovado; });
          if(proximo) abertos[proximo.id] = true;
          desenhar();
          toast(t("aprovadoOk"));
        }catch(e){
          console.error(e);
          btn.disabled = false;
          erro.textContent = t("erro"); erro.hidden = false;
        }
      });
    }
  );
}

carregar();
