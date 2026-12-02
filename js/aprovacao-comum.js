/* ============================================================================
   APROVAÇÃO DE ROTEIRO: o que o painel (aba Aprovações) e a página da marca
   (/aprovacao/) usam em comum.

   Como os dados ficam guardados (tabela aprovacoes, arquivo aprovacoes.sql):
     roteiros: [{ id, titulo, formato, duracao, onde, observacao, obs_en, obs_es,
                  ganchos: [{ id, texto }],
                  partes:  [{ id, nome, fala, cena, angulo, tela }] }]
     referencias: [{ id, tipo: "link" | "imagem" | "video", titulo, url }]
     traducoes: { en: { instrucao, pode_falar, nao_pode_falar }, es: { ... } }

   Tudo que a marca faz vira uma linha em aprovacoes_eventos (abriu, gancho,
   comentario, aprovou, ab). Você responde com "resposta" e pode pedir uma
   nova aprovação com "reabriu".
============================================================================ */
"use strict";

var APROV_INSTRUCAO_PADRAO = {
  pt: "Escolha uma opção pra cada vídeo. Toque em qualquer texto pra sugerir uma mudança ou comentar. Quando estiver tudo certo, aprove no fim de cada roteiro.",
  en: "Pick one option for each video. Tap any text to suggest a change or leave a comment. When everything looks right, approve at the end of each script.",
  es: "Elige una opción para cada video. Toca cualquier texto para sugerir un cambio o comentar. Cuando todo esté bien, aprueba al final de cada guion."
};

var APROV_PARTES_PADRAO = ["Identificação", "Solução", "Prova", "Fechamento"];

function aprovId(){
  if(window.crypto && crypto.randomUUID) return crypto.randomUUID().slice(0, 8);
  return Math.random().toString(36).slice(2, 10);
}

// código do link: 12 letras e números sorteados, difícil de adivinhar
function aprovNovoCodigo(){
  var letras = "abcdefghijkmnpqrstuvwxyz23456789";
  var n = new Uint8Array(12);
  crypto.getRandomValues(n);
  var s = "";
  for(var i = 0; i < n.length; i++) s += letras[n[i] % letras.length];
  return s;
}

function aprovLinkPublico(codigo){
  var base = location.origin + location.pathname.replace(/\/admin\/.*$/, "/").replace(/\/aprovacao\/.*$/, "/");
  return base + "aprovacao/?c=" + encodeURIComponent(codigo);
}

function aprovRoteiroVazio(){
  return {
    id: aprovId(), titulo: "", formato: "", duracao: "", onde: "",
    observacao: "", obs_en: "", obs_es: "",
    ganchos: [{ id: aprovId(), texto: "" }, { id: aprovId(), texto: "" }],
    partes: APROV_PARTES_PADRAO.map(function(nome){
      return { id: aprovId(), nome: nome, fala: "", cena: "", angulo: "", tela: "" };
    })
  };
}

function aprovPaginaVazia(){
  return {
    marca: "", produto: "", logo: "", cor: "#B5543C", instrucao: "",
    roteiros: [aprovRoteiroVazio()],
    referencias: [], pode_falar: "", nao_pode_falar: "",
    idiomas: false, traducoes: { en: {}, es: {} },
    ab_ativo: false, ab_preco: ""
  };
}

// Garante que uma página (do banco ou colada do Claude) tem todos os campos.
function aprovNormalizar(p){
  p = p || {};
  var base = aprovPaginaVazia();
  var r = {};
  Object.keys(base).forEach(function(k){ r[k] = p[k] !== undefined && p[k] !== null ? p[k] : base[k]; });
  ["id", "codigo", "created_at", "updated_at", "arquivada", "visto_em"].forEach(function(k){ if(p[k] !== undefined) r[k] = p[k]; });
  if(!Array.isArray(r.roteiros)) r.roteiros = [];
  r.roteiros = r.roteiros.map(function(ro){
    ro = ro || {};
    return {
      id: String(ro.id || aprovId()),
      titulo: ro.titulo || "", formato: ro.formato || "", duracao: ro.duracao || "", onde: ro.onde || "",
      observacao: ro.observacao || "", obs_en: ro.obs_en || "", obs_es: ro.obs_es || "",
      ganchos: (Array.isArray(ro.ganchos) ? ro.ganchos : []).map(function(g){
        return typeof g === "string" ? { id: aprovId(), texto: g } : { id: String(g.id || aprovId()), texto: g.texto || "" };
      }),
      partes: (Array.isArray(ro.partes) ? ro.partes : []).map(function(pa){
        pa = pa || {};
        return { id: String(pa.id || aprovId()), nome: pa.nome || "", fala: pa.fala || "", cena: pa.cena || "", angulo: pa.angulo || "", tela: pa.tela || "" };
      })
    };
  });
  if(!Array.isArray(r.referencias)) r.referencias = [];
  r.referencias = r.referencias.map(function(ref){
    ref = ref || {};
    var tipo = ["link", "imagem", "video"].indexOf(ref.tipo) >= 0 ? ref.tipo : "link";
    return { id: String(ref.id || aprovId()), tipo: tipo, titulo: ref.titulo || "", url: ref.url || "" };
  });
  if(!r.traducoes || typeof r.traducoes !== "object") r.traducoes = {};
  r.traducoes.en = r.traducoes.en || {};
  r.traducoes.es = r.traducoes.es || {};
  r.idiomas = !!r.idiomas;
  r.ab_ativo = !!r.ab_ativo;
  return r;
}

/* ---------- o estado de cada roteiro, lendo os eventos em ordem ---------- */
function aprovEstado(eventos, roteiroId){
  var est = { gancho: null, ab: null, abRespondeu: false, aprovado: null, comentarios: [] };
  var respostas = {};
  (eventos || []).forEach(function(ev){
    if(ev.tipo === "resposta" && ev.resposta_a){
      (respostas[ev.resposta_a] = respostas[ev.resposta_a] || []).push(ev);
    }
  });
  (eventos || []).forEach(function(ev){
    if((ev.roteiro_id || null) !== (roteiroId || null)) return;
    if(ev.tipo === "gancho") est.gancho = ev;
    else if(ev.tipo === "ab"){ est.ab = ev.texto === "nao" ? null : ev; est.abRespondeu = true; }
    else if(ev.tipo === "aprovou") est.aprovado = ev;
    else if(ev.tipo === "reabriu") est.aprovado = null;
    else if(ev.tipo === "comentario" || (ev.tipo === "resposta" && !ev.resposta_a)){
      est.comentarios.push({ ev: ev, respostas: respostas[ev.id] || [] });
    }
  });
  return est;
}

/* ---------- datas ---------- */
function aprovDataHora(iso, idioma){
  if(!iso) return "";
  var d = new Date(iso);
  var loc = idioma === "en" ? "en-US" : idioma === "es" ? "es-ES" : "pt-BR";
  return d.toLocaleDateString(loc, { day: "2-digit", month: "2-digit", year: "numeric" }) + " " +
    d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
}

/* ---------- cores da marca: sempre com contraste pra ler ---------- */
function aprovHexRgb(hex){
  var h = String(hex || "").replace("#", "").trim();
  if(h.length === 3) h = h.split("").map(function(c){ return c + c; }).join("");
  if(!/^[0-9a-f]{6}$/i.test(h)) return [181, 84, 60];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function aprovLuz(rgb){
  var c = rgb.map(function(v){ v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function aprovContraste(a, b){
  var la = aprovLuz(a), lb = aprovLuz(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function aprovRgbHex(rgb){
  return "#" + rgb.map(function(v){ return ("0" + Math.round(v).toString(16)).slice(-2); }).join("");
}
// devolve: a cor da marca, a cor do texto em cima dela, um tom escuro pra texto
// em fundo claro, e um tom bem clarinho pra fundos.
function aprovPaleta(hex){
  var rgb = aprovHexRgb(hex);
  var branco = [255, 255, 255];
  var sobre = aprovContraste(rgb, branco) >= 3 ? "#FFFFFF" : "#1F1A17";
  var escuro = rgb.slice();
  for(var i = 0; i < 20 && aprovContraste(escuro, branco) < 4.6; i++){
    escuro = escuro.map(function(v){ return v * 0.88; });
  }
  var claro = rgb.map(function(v){ return v + (255 - v) * 0.9; });
  var medio = rgb.map(function(v){ return v + (255 - v) * 0.75; });
  return { cor: aprovRgbHex(rgb), sobre: sobre, escuro: aprovRgbHex(escuro), claro: aprovRgbHex(claro), medio: aprovRgbHex(medio) };
}

/* ---------- imagem enviada do computador: diminui antes de guardar ---------- */
function aprovLerImagem(arquivo, ladoMax, formato){
  return new Promise(function(resolver, rejeitar){
    if(!arquivo || !/^image\//.test(arquivo.type)) return rejeitar(new Error("Escolha um arquivo de imagem."));
    var leitor = new FileReader();
    leitor.onerror = function(){ rejeitar(new Error("Não consegui ler a imagem.")); };
    leitor.onload = function(){
      var img = new Image();
      img.onerror = function(){ rejeitar(new Error("Não consegui abrir a imagem.")); };
      img.onload = function(){
        var escala = Math.min(1, ladoMax / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * escala);
        c.height = Math.round(img.height * escala);
        var ctx = c.getContext("2d");
        if(formato === "image/jpeg"){ ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolver(c.toDataURL(formato || "image/png", 0.82));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

/* ---------- links de vídeo que dá pra mostrar dentro da página ---------- */
function aprovEmbedVideo(url){
  var u = String(url || "");
  var m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if(m) return "https://www.youtube.com/embed/" + m[1];
  m = u.match(/vimeo\.com\/(\d+)/);
  if(m) return "https://player.vimeo.com/video/" + m[1];
  if(/\.(mp4|webm|mov)(\?|$)/i.test(u)) return "arquivo";
  return null;
}

/* ---------- exemplo (pra ver como fica, em /aprovacao/?demo=1) ---------- */
function aprovExemplo(){
  return aprovNormalizar({
    marca: "Marca Exemplo", produto: "Sérum Facial Vitamina C", cor: "#2F6F5E",
    logo: "",
    roteiros: [{
      id: "r1", titulo: "Vídeo 1: rotina da manhã", formato: "Reels 9:16", duracao: "30 a 40 segundos", onde: "Instagram (anúncio)",
      observacao: "Mostrar a textura do sérum na mão e falar que é pra todo tipo de pele. Não prometer resultado em dias.",
      ganchos: [
        { id: "g1", texto: "Eu achava que vitamina C não era pra minha pele. Até testar isso aqui." },
        { id: "g2", texto: "Três gotinhas e a minha pele acordou antes de mim." },
        { id: "g3", texto: "Se você também desistiu de sérum porque arde, olha isso." }
      ],
      partes: [
        { id: "p1", nome: "Identificação", fala: "Eu sempre tive a pele sensível e todo sérum que eu testava ardia ou deixava a pele melada.", cena: "Sentada na frente do espelho, sem maquiagem", angulo: "Close no rosto, câmera na altura dos olhos", tela: "Texto: pele sensível?" },
        { id: "p2", nome: "Solução", fala: "Esse aqui tem textura leve, seca rapidinho e não arde.", cena: "Pingando o sérum na mão", angulo: "Close na mão e no frasco", tela: "Nome do produto" },
        { id: "p3", nome: "Prova", fala: "Tô usando há três semanas, toda manhã, e a minha pele tá com outra cara.", cena: "Passando no rosto", angulo: "Plano médio", tela: "" },
        { id: "p4", nome: "Fechamento", fala: "O link tá aqui embaixo. Testa e depois me conta.", cena: "Segurando o frasco perto do rosto", angulo: "Close", tela: "Seta pro botão" }
      ]
    }, {
      id: "r2", titulo: "Vídeo 2: antes de sair", formato: "Reels 9:16", duracao: "20 a 30 segundos", onde: "TikTok",
      observacao: "Tom leve e rápido.",
      ganchos: [
        { id: "g4", texto: "O passo que eu nunca pulo antes de sair de casa." },
        { id: "g5", texto: "Pele de quem dormiu oito horas, sem ter dormido." }
      ],
      partes: [
        { id: "p5", nome: "Identificação", fala: "Manhã corrida, sem tempo pra nada.", cena: "Pegando a bolsa", angulo: "Plano aberto", tela: "" },
        { id: "p6", nome: "Fechamento", fala: "Dez segundos e pronto. Link aqui embaixo.", cena: "Saindo pela porta", angulo: "Plano médio", tela: "Link na bio" }
      ]
    }],
    referencias: [
      { id: "f1", tipo: "link", titulo: "Site do produto", url: "https://example.com" }
    ],
    pode_falar: "textura leve\nseca rápido\npara todo tipo de pele",
    nao_pode_falar: "cura\nresultado em 7 dias\nmelhor do mercado",
    idiomas: true,
    ab_ativo: true, ab_preco: "R$ 150"
  });
}
