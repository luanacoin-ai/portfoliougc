/* ============================================================================
   ABA APROVAÇÕES (grupo Conteúdos)
   Monta a página de aprovação de roteiro pra marca (o link /aprovacao/?c=...)
   e mostra o que a marca fez: abriu, escolheu gancho, comentou, aprovou.

   Guarda tudo nas tabelas aprovacoes e aprovacoes_eventos (aprovacoes.sql).
   Enquanto as tabelas não existirem, as páginas ficam salvas só neste
   navegador (sem link pra mandar, mas com prévia).

   Usa o que já existe no painel: banco, buscarSeguro, escapa, faixaAviso,
   abrirModal, fecharModal, icone. E js/aprovacao-comum.js.
============================================================================ */
"use strict";

var APV_LOCAL = "painel_aprovacoes_local";
var apv = {
  temTabela: false,
  lista: [],          // páginas (do banco ou locais)
  eventos: {},        // aprovacao_id -> eventos
  tela: "lista",      // lista | editar | respostas
  rasc: null,         // página aberta no editor
  alterado: false,
  atualId: null       // página aberta em respostas
};

var APV_IC = {
  olho: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  balao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  cima: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>',
  baixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  imagem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>',
  sino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>'
};

/* ============================================================================
   CARREGAR E SALVAR
============================================================================ */
function apvLocalLer(){
  try{ return JSON.parse(localStorage.getItem(APV_LOCAL) || "[]"); }catch(e){ return []; }
}
function apvLocalGravar(lista){
  try{ localStorage.setItem(APV_LOCAL, JSON.stringify(lista)); }catch(e){}
}

async function apvCarregar(){
  var r = await buscarSeguro(banco.from("aprovacoes").select("*").order("updated_at", { ascending: false }));
  apv.temTabela = r.ok;
  var lista = r.ok ? r.dados.map(aprovNormalizar) : [];
  apvLocalLer().forEach(function(p){ var n = aprovNormalizar(p); n._local = true; n.id = p.id; lista.push(n); });
  apv.lista = lista;
  apv.eventos = {};
  if(r.ok && lista.length){
    var ids = lista.filter(function(p){ return !p._local; }).map(function(p){ return p.id; });
    if(ids.length){
      var e = await buscarSeguro(banco.from("aprovacoes_eventos").select("*").in("aprovacao_id", ids).order("created_at", { ascending: true }));
      (e.dados || []).forEach(function(ev){ (apv.eventos[ev.aprovacao_id] = apv.eventos[ev.aprovacao_id] || []).push(ev); });
    }
  }
}

function apvDadosPraSalvar(p){
  return {
    marca: p.marca.trim(), produto: p.produto.trim(), logo: p.logo || null, cor: p.cor || "#B5543C",
    instrucao: (p.instrucao || "").trim() || null,
    roteiros: p.roteiros, referencias: p.referencias.filter(function(f){ return f.url.trim(); }),
    pode_falar: p.pode_falar || null, nao_pode_falar: p.nao_pode_falar || null,
    idiomas: !!p.idiomas, traducoes: p.traducoes, ab_ativo: !!p.ab_ativo, ab_preco: p.ab_preco || null,
    updated_at: new Date().toISOString()
  };
}

async function apvSalvar(p){
  var dados = apvDadosPraSalvar(p);
  if(!apv.temTabela){
    var locais = apvLocalLer();
    if(!p.id) p.id = "local-" + aprovId();
    var item = Object.assign({ id: p.id }, dados);
    var i = locais.findIndex(function(x){ return x.id === p.id; });
    if(i >= 0) locais[i] = item; else locais.unshift(item);
    apvLocalGravar(locais);
    return { ok: true, soLocal: true };
  }
  var r;
  if(p.id && !p._local){
    r = await buscarSeguro(banco.from("aprovacoes").update(dados).eq("id", p.id).select());
  }else{
    dados.codigo = aprovNovoCodigo();
    r = await buscarSeguro(banco.from("aprovacoes").insert(dados).select());
    if(r.ok && p._local){
      apvLocalGravar(apvLocalLer().filter(function(x){ return x.id !== p.id; }));
    }
  }
  if(r.ok && r.dados[0]){
    var salvo = aprovNormalizar(r.dados[0]);
    p.id = salvo.id; p.codigo = salvo.codigo; delete p._local;
  }
  return r;
}

/* ============================================================================
   SELO DE NOVIDADES NO MENU (a marca abriu, comentou ou aprovou)
============================================================================ */
function apvNovidades(p){
  var visto = p.visto_em ? new Date(p.visto_em).getTime() : 0;
  return (apv.eventos[p.id] || []).filter(function(ev){ return ev.autor === "marca" && new Date(ev.created_at).getTime() > visto; });
}

async function aprovAtualizarSelo(){
  if(!window.banco) return;
  var app = document.getElementById("app");
  if(!app || app.hidden) return;
  var pags = await buscarSeguro(banco.from("aprovacoes").select("id, visto_em").eq("arquivada", false));
  if(!pags.ok) return;
  var vistos = {};
  var menor = null;
  pags.dados.forEach(function(p){
    vistos[p.id] = new Date(p.visto_em).getTime();
    if(menor === null || p.visto_em < menor) menor = p.visto_em;
  });
  var total = 0;
  if(menor){
    var evs = await buscarSeguro(banco.from("aprovacoes_eventos").select("aprovacao_id, created_at").eq("autor", "marca").gt("created_at", menor));
    (evs.dados || []).forEach(function(ev){
      if(vistos[ev.aprovacao_id] !== undefined && new Date(ev.created_at).getTime() > vistos[ev.aprovacao_id]) total++;
    });
  }
  var botao = document.querySelector('.item-menu[data-tab="aprovacoes"]');
  if(!botao) return;
  var selo = botao.querySelector(".apv-selo-menu");
  if(total > 0){
    if(!selo){ selo = document.createElement("b"); selo.className = "apv-selo-menu"; botao.appendChild(selo); }
    selo.textContent = total > 99 ? "99+" : String(total);
    selo.title = total + (total === 1 ? " novidade" : " novidades") + " nas aprovações";
  }else if(selo){
    selo.remove();
  }
  document.title = (total > 0 ? "(" + total + ") " : "") + "Painel | Luana Coin";
}
// confere a cada 2 minutos enquanto o painel estiver aberto
setTimeout(aprovAtualizarSelo, 2500);
setInterval(aprovAtualizarSelo, 120000);

/* ============================================================================
   A ABA
============================================================================ */
async function abaAprovacoes(painel){
  await apvCarregar();
  apv.tela = "lista";
  apvDesenhar(painel);
}

function apvDesenhar(painel){
  painel = painel || document.getElementById("painelAba");
  if(apv.tela === "editar") apvTelaEditar(painel);
  else if(apv.tela === "respostas") apvTelaRespostas(painel);
  else apvTelaLista(painel);
}

function apvSair(painel, depois){
  if(apv.tela === "editar" && apv.alterado && !confirm("Você tem mudanças que ainda não salvou. Sair mesmo assim?")) return;
  apv.alterado = false;
  depois();
  apvDesenhar(painel);
}

/* ---------- resumo de uma página ---------- */
function apvResumoPagina(p){
  var evs = apv.eventos[p.id] || [];
  var aprovados = p.roteiros.filter(function(ro){ return aprovEstado(evs, ro.id).aprovado; }).length;
  var comentarios = evs.filter(function(e){ return e.tipo === "comentario"; }).length;
  var aberturas = evs.filter(function(e){ return e.tipo === "abriu"; });
  return {
    total: p.roteiros.length, aprovados: aprovados, comentarios: comentarios,
    abriu: aberturas.length, ultimaAbertura: aberturas.length ? aberturas[aberturas.length - 1].created_at : null,
    novidades: apvNovidades(p).length
  };
}

/* ============================================================================
   TELA 1: LISTA
============================================================================ */
function apvTelaLista(painel){
  var ativas = apv.lista.filter(function(p){ return !p.arquivada; });
  var arquivadas = apv.lista.filter(function(p){ return p.arquivada; });

  var html =
    '<div class="fin-topo"><div class="fin-titulo"><span class="fin-assina">roteiro aprovado por um link</span><strong>Páginas de aprovação pra marca</strong></div>' +
      '<div class="apv-acoes-topo"><a class="btn" href="../aprovacao/?demo=1" target="_blank" rel="noopener">' + APV_IC.olho + 'Ver um exemplo</a>' +
      '<button type="button" class="btn btn-principal" id="apvNova">' + icone("mais") + 'Nova página</button></div></div>' +
    (apv.temTabela ? '' : faixaAviso("Falta um passo pra gerar o link da marca: rode o arquivo aprovacoes.sql no Supabase (SQL Editor > New query > cole tudo > Run). Até lá você já pode montar e ver a prévia, e fica tudo salvo neste navegador.", "")) +
    '<div class="apv-como">' +
      '<div><span class="apv-num">1</span><b>Monte a página</b>Cole os roteiros que o Claude fez ou escreva aqui: gancho, cena, ângulo e o que aparece na tela.</div>' +
      '<div><span class="apv-num">2</span><b>Mande o link</b>A marca abre no celular ou no computador, sem baixar nada e sem criar conta.</div>' +
      '<div><span class="apv-num">3</span><b>Acompanhe aqui</b>Quando ela abrir, comentar ou aprovar, aparece um número em Aprovações no menu.</div>' +
    '</div>';

  if(!ativas.length){
    html += '<p class="vazio-explicacao">Nenhuma página ainda. Clique em <b>Nova página</b> pra montar a primeira.</p>';
  }else{
    html += '<div class="apv-lista">' + ativas.map(apvCartao).join("") + '</div>';
  }
  if(arquivadas.length){
    html += '<details class="apv-arquivadas"><summary>Arquivadas (' + arquivadas.length + ')</summary><div class="apv-lista">' + arquivadas.map(apvCartao).join("") + '</div></details>';
  }
  painel.innerHTML = html;

  painel.querySelector("#apvNova").addEventListener("click", function(){
    apv.rasc = aprovPaginaVazia();
    apv.alterado = false;
    apv.tela = "editar";
    apvDesenhar(painel);
  });
  painel.querySelectorAll("[data-acao]").forEach(function(b){
    b.addEventListener("click", function(){ apvAcaoCartao(painel, b.dataset.acao, b.dataset.id, b); });
  });
}

function apvCartao(p){
  var r = apvResumoPagina(p);
  var pal = aprovPaleta(p.cor);
  var logo = p.logo ? '<img src="' + escapa(p.logo) + '" alt="">' : '<span style="background:' + escapa(pal.cor) + ';color:' + escapa(pal.sobre) + '">' + escapa((p.marca || "?").slice(0, 1).toUpperCase()) + '</span>';
  var status;
  if(p._local) status = '<span class="apv-pill local">Só neste navegador</span>';
  else if(r.total && r.aprovados === r.total) status = '<span class="apv-pill ok">Tudo aprovado</span>';
  else if(r.aprovados) status = '<span class="apv-pill meio">' + r.aprovados + ' de ' + r.total + ' aprovados</span>';
  else if(r.abriu) status = '<span class="apv-pill meio">Marca já abriu</span>';
  else status = '<span class="apv-pill">Ainda não abriu</span>';

  var linhas = [];
  linhas.push(r.total + (r.total === 1 ? " roteiro" : " roteiros"));
  if(r.comentarios) linhas.push(r.comentarios + (r.comentarios === 1 ? " comentário" : " comentários"));
  if(r.ultimaAbertura) linhas.push("aberta pela última vez em " + aprovDataHora(r.ultimaAbertura));

  return '<article class="apv-cartao">' +
    '<div class="apv-cartao-topo"><div class="apv-logo">' + logo + '</div>' +
      '<div class="apv-cartao-t"><b>' + escapa(p.marca || "Sem nome") + '</b><span>' + escapa(p.produto || "") + '</span></div>' +
      (r.novidades ? '<span class="apv-novo">' + APV_IC.sino + r.novidades + (r.novidades === 1 ? " novidade" : " novidades") + '</span>' : '') +
    '</div>' +
    '<div class="apv-cartao-meio">' + status + '<small>' + escapa(linhas.join(" · ")) + '</small></div>' +
    '<div class="apv-cartao-acoes">' +
      (p._local ? '' : '<button type="button" class="btn btn-principal btn-pequeno" data-acao="respostas" data-id="' + escapa(p.id) + '">' + APV_IC.balao + 'Respostas</button>') +
      '<button type="button" class="btn btn-pequeno" data-acao="editar" data-id="' + escapa(p.id) + '">' + icone("editar") + 'Editar</button>' +
      (p.codigo ? '<button type="button" class="btn btn-pequeno" data-acao="copiar" data-id="' + escapa(p.id) + '">' + APV_IC.link + 'Copiar link</button>' +
        '<a class="btn btn-pequeno" href="' + escapa(aprovLinkPublico(p.codigo)) + '" target="_blank" rel="noopener">' + APV_IC.olho + 'Abrir</a>' : '') +
      (p._local ? '' : '<button type="button" class="btn btn-pequeno" data-acao="arquivar" data-id="' + escapa(p.id) + '">' + (p.arquivada ? "Desarquivar" : "Arquivar") + '</button>') +
      '<button type="button" class="btn btn-pequeno btn-perigo" data-acao="excluir" data-id="' + escapa(p.id) + '">' + icone("lixeira") + '</button>' +
    '</div>' +
  '</article>';
}

async function apvAcaoCartao(painel, acao, id, botao){
  var p = apv.lista.find(function(x){ return String(x.id) === String(id); });
  if(!p) return;
  if(acao === "editar"){
    apv.rasc = JSON.parse(JSON.stringify(p));
    apv.alterado = false;
    apv.tela = "editar";
    apvDesenhar(painel);
  }else if(acao === "respostas"){
    apv.atualId = p.id;
    apv.tela = "respostas";
    apvDesenhar(painel);
  }else if(acao === "copiar"){
    apvCopiar(aprovLinkPublico(p.codigo), botao, "Link copiado");
  }else if(acao === "arquivar"){
    var vai = !p.arquivada;
    if(vai && !confirm("Arquivar esta página? O link para de funcionar pra marca até você desarquivar.")) return;
    var r = await buscarSeguro(banco.from("aprovacoes").update({ arquivada: vai }).eq("id", p.id));
    if(!r.ok){ alert("Não consegui arquivar: " + r.mensagem); return; }
    p.arquivada = vai;
    apvDesenhar(painel);
    aprovAtualizarSelo();
  }else if(acao === "excluir"){
    if(!confirm("Excluir a página de " + (p.marca || "sem nome") + "? Os comentários e aprovações dela também somem, e isso não dá pra desfazer.")) return;
    if(p._local){
      apvLocalGravar(apvLocalLer().filter(function(x){ return x.id !== p.id; }));
    }else{
      var d = await buscarSeguro(banco.from("aprovacoes").delete().eq("id", p.id));
      if(!d.ok){ alert("Não consegui excluir: " + d.mensagem); return; }
    }
    apv.lista = apv.lista.filter(function(x){ return x !== p; });
    apvDesenhar(painel);
    aprovAtualizarSelo();
  }
}

function apvCopiar(texto, botao, msg){
  function feito(){
    if(!botao) return;
    var antes = botao.innerHTML;
    botao.innerHTML = APV_IC.check + (msg || "Copiado");
    setTimeout(function(){ botao.innerHTML = antes; }, 1800);
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(texto).then(feito, function(){ prompt("Copie o texto:", texto); });
  }else{
    prompt("Copie o texto:", texto);
  }
}

/* ============================================================================
   TELA 2: EDITAR
============================================================================ */
function apvCampo(rotulo, html, ajuda, classe){
  return '<div class="apv-campo ' + (classe || "") + '"><label>' + rotulo + '</label>' + html + (ajuda ? '<small>' + ajuda + '</small>' : '') + '</div>';
}
function apvInput(caminho, valor, ph, tipo){
  return '<input type="' + (tipo || "text") + '" data-c="' + caminho + '" value="' + escapa(valor) + '" placeholder="' + escapa(ph || "") + '">';
}
function apvArea(caminho, valor, ph, linhas){
  return '<textarea data-c="' + caminho + '" rows="' + (linhas || 2) + '" placeholder="' + escapa(ph || "") + '">' + escapa(valor) + '</textarea>';
}

function apvTelaEditar(painel){
  var p = apv.rasc;
  var evs = (p.id && apv.eventos[p.id]) || [];
  var novo = !p.id || p._local;

  var html =
    '<div class="apv-barra">' +
      '<button type="button" class="btn" id="apvVoltar">' + APV_IC.voltar + 'Voltar</button>' +
      '<strong>' + (novo ? "Nova página de aprovação" : "Editar: " + escapa(p.marca || "sem nome")) + '</strong>' +
      '<div class="apv-barra-acoes">' +
        '<button type="button" class="btn" id="apvImportar">' + icone("copiar") + 'Colar do Claude</button>' +
        '<button type="button" class="btn" id="apvPrevia">' + APV_IC.olho + 'Ver prévia</button>' +
        '<button type="button" class="btn btn-principal" id="apvSalvar">' + APV_IC.check + 'Salvar</button>' +
      '</div>' +
    '</div>' +
    '<p class="apv-salvo" id="apvMsg" hidden></p>';

  // ---------- a marca ----------
  html += '<section class="apv-card"><h3 class="apv-h">A marca</h3>' +
    '<div class="apv-duas">' +
      apvCampo("Nome da marca", apvInput("marca", p.marca, "Escreva certinho, do jeito da marca")) +
      apvCampo("Produto", apvInput("produto", p.produto, "Nome exato do produto")) +
    '</div>' +
    '<div class="apv-duas">' +
      apvCampo("Logo da marca",
        '<div class="apv-logo-linha"><div class="apv-logo-prev" id="apvLogoPrev">' + (p.logo ? '<img src="' + escapa(p.logo) + '" alt="">' : APV_IC.imagem) + '</div>' +
        '<label class="btn btn-pequeno apv-arquivo">Enviar imagem<input type="file" accept="image/*" id="apvLogoArq"></label>' +
        (p.logo ? '<button type="button" class="btn btn-pequeno" id="apvLogoTirar">Tirar</button>' : '') + '</div>' +
        '<input type="text" data-c="logo" value="' + escapa(/^data:/.test(p.logo || "") ? "" : p.logo) + '" placeholder="ou cole o link da imagem do logo" style="margin-top:8px">',
        "Sem logo, aparece o nome da marca escrito.") +
      apvCampo("Cor da marca",
        '<div class="apv-cor"><input type="color" id="apvCorPick" value="' + escapa(aprovPaleta(p.cor).cor) + '">' + apvInput("cor", p.cor, "#000000") + '</div>',
        "A página usa essa cor nos botões e detalhes. Se for clarinha, o texto escurece sozinho pra dar pra ler.") +
    '</div>' +
    apvCampo("Instrução no topo da página", apvArea("instrucao", p.instrucao, APROV_INSTRUCAO_PADRAO.pt, 2), "Deixe em branco pra usar o texto padrão (o que aparece clarinho aí em cima).") +
  '</section>';

  // ---------- roteiros ----------
  html += '<h3 class="apv-secao">Roteiros <small>cada um vira um quadrado que a marca abre com um toque</small></h3>';
  p.roteiros.forEach(function(ro, i){
    var est = aprovEstado(evs, ro.id);
    html += '<section class="apv-card apv-roteiro">' +
      '<div class="apv-roteiro-topo"><span class="apv-num">' + (i + 1) + '</span><b>' + escapa(ro.titulo || "Roteiro " + (i + 1)) + '</b>' +
        '<div class="apv-mini-acoes">' +
          (i > 0 ? '<button type="button" class="btn btn-icone" data-mover="' + i + '" data-dir="-1" title="Subir">' + APV_IC.cima + '</button>' : '') +
          (i < p.roteiros.length - 1 ? '<button type="button" class="btn btn-icone" data-mover="' + i + '" data-dir="1" title="Descer">' + APV_IC.baixo + '</button>' : '') +
          '<button type="button" class="btn btn-icone btn-perigo" data-tirar-roteiro="' + i + '" title="Tirar roteiro">' + icone("lixeira") + '</button>' +
        '</div></div>' +
      (est.aprovado ? '<p class="apv-alerta-ok">' + APV_IC.check + 'Aprovado por ' + escapa(est.aprovado.nome || "") + ' em ' + escapa(aprovDataHora(est.aprovado.created_at)) + '. Evite mudar este roteiro: o que você salvar aparece pra marca. Se precisar mudar, use "Pedir nova aprovação" em Respostas.</p>' : '') +
      apvCampo("Título", apvInput("roteiros." + i + ".titulo", ro.titulo, "Ex.: Vídeo 1: rotina da manhã")) +
      '<div class="apv-tres">' +
        apvCampo("Formato", apvInput("roteiros." + i + ".formato", ro.formato, "Reels 9:16")) +
        apvCampo("Duração", apvInput("roteiros." + i + ".duracao", ro.duracao, "30 a 40 segundos")) +
        apvCampo("Onde vai rodar", apvInput("roteiros." + i + ".onde", ro.onde, "Instagram, anúncio")) +
      '</div>' +
      apvCampo("Observação principal do briefing", apvArea("roteiros." + i + ".observacao", ro.observacao, "O ponto mais importante que a marca pediu", 2)) +
      (p.idiomas ? '<div class="apv-duas">' +
        apvCampo("Observação em inglês <i>(opcional)</i>", apvArea("roteiros." + i + ".obs_en", ro.obs_en, "", 2)) +
        apvCampo("Observação em espanhol <i>(opcional)</i>", apvArea("roteiros." + i + ".obs_es", ro.obs_es, "", 2)) +
      '</div>' : '') +
      '<p class="apv-sub">Opções de gancho <small>a marca escolhe uma com um botão</small></p>' +
      ro.ganchos.map(function(g, gi){
        return '<div class="apv-gancho"><span class="apv-letra">' + String.fromCharCode(65 + gi) + '</span>' +
          apvArea("roteiros." + i + ".ganchos." + gi + ".texto", g.texto, "Escreva a frase de abertura", 2) +
          '<button type="button" class="btn btn-icone" data-tirar-gancho="' + i + '.' + gi + '" title="Tirar gancho">' + icone("fechar") + '</button></div>';
      }).join("") +
      '<button type="button" class="btn btn-pequeno" data-mais-gancho="' + i + '">' + icone("mais") + 'Gancho</button>' +
      '<p class="apv-sub">O roteiro depois do gancho <small>em cada parte: a fala, a cena, o ângulo e o que aparece na tela</small></p>' +
      ro.partes.map(function(pa, pi){
        var base = "roteiros." + i + ".partes." + pi + ".";
        return '<div class="apv-parte">' +
          '<div class="apv-parte-topo">' + apvInput(base + "nome", pa.nome, "Nome da parte (ex.: Identificação)") +
            '<button type="button" class="btn btn-icone" data-tirar-parte="' + i + '.' + pi + '" title="Tirar parte">' + icone("fechar") + '</button></div>' +
          apvArea(base + "fala", pa.fala, "O que você fala nesta parte", 2) +
          '<div class="apv-tres">' +
            apvCampo("Cena", apvInput(base + "cena", pa.cena, "Onde e o que acontece")) +
            apvCampo("Ângulo", apvInput(base + "angulo", pa.angulo, "Close, plano médio...")) +
            apvCampo("Na tela", apvInput(base + "tela", pa.tela, "Texto, produto, seta...")) +
          '</div>' +
        '</div>';
      }).join("") +
      '<button type="button" class="btn btn-pequeno" data-mais-parte="' + i + '">' + icone("mais") + 'Parte</button>' +
    '</section>';
  });
  html += '<button type="button" class="btn" id="apvMaisRoteiro" style="margin-bottom:22px">' + icone("mais") + 'Adicionar roteiro</button>';

  // ---------- referências ----------
  html += '<section class="apv-card"><h3 class="apv-h">Referências pra ver antes de aprovar</h3>' +
    '<p class="apv-ajuda">Links, fotos e vídeos que você quer que a marca veja. Vídeo do YouTube ou Vimeo aparece tocando dentro da página.</p>' +
    p.referencias.map(function(f, fi){
      var base = "referencias." + fi + ".";
      return '<div class="apv-ref">' +
        '<select data-c="' + base + 'tipo">' + [["link", "Link"], ["imagem", "Foto"], ["video", "Vídeo"]].map(function(o){
          return '<option value="' + o[0] + '"' + (f.tipo === o[0] ? " selected" : "") + '>' + o[1] + '</option>';
        }).join("") + '</select>' +
        apvInput(base + "titulo", f.titulo, "Título (opcional)") +
        (/^data:/.test(f.url) ? '<span class="apv-ref-img"><img src="' + escapa(f.url) + '" alt="">foto enviada</span>' : apvInput(base + "url", f.url, f.tipo === "imagem" ? "Link da foto ou envie ao lado" : "Cole o link")) +
        (f.tipo === "imagem" ? '<label class="btn btn-pequeno apv-arquivo">Enviar foto<input type="file" accept="image/*" data-ref-arq="' + fi + '"></label>' : '') +
        '<button type="button" class="btn btn-icone" data-tirar-ref="' + fi + '" title="Tirar">' + icone("fechar") + '</button>' +
      '</div>';
    }).join("") +
    '<button type="button" class="btn btn-pequeno" id="apvMaisRef">' + icone("mais") + 'Referência</button>' +
    '<div class="apv-duas" style="margin-top:16px">' +
      apvCampo("Palavras que pode falar", apvArea("pode_falar", p.pode_falar, "Uma por linha", 4), "Do briefing. Uma por linha.") +
      apvCampo("Palavras que não pode falar", apvArea("nao_pode_falar", p.nao_pode_falar, "Uma por linha", 4), "Do briefing. Uma por linha.") +
    '</div>' +
  '</section>';

  // ---------- extras ----------
  html += '<section class="apv-card"><h3 class="apv-h">Extras</h3>' +
    '<label class="apv-check"><input type="checkbox" data-c="ab_ativo"' + (p.ab_ativo ? " checked" : "") + '><span><b>Oferecer um segundo gancho pro teste A/B</b>Na hora de escolher o gancho, a marca pode pedir uma segunda abertura. Mais uma forma de aumentar o valor do pacote.</span></label>' +
    (p.ab_ativo ? '<div class="apv-campo" style="max-width:260px;margin:-4px 0 14px 30px"><label>Valor do gancho extra</label>' + apvInput("ab_preco", p.ab_preco, "Ex.: R$ 150") + '</div>' : '') +
    '<label class="apv-check"><input type="checkbox" data-c="idiomas"' + (p.idiomas ? " checked" : "") + '><span><b>Botão de idioma (português, inglês e espanhol)</b>Pra marca de fora. O roteiro falado continua em português; mudam os botões e avisos da página, e os textos que você escrever abaixo.</span></label>' +
    (p.idiomas ? ["en", "es"].map(function(l){
      var tr = p.traducoes[l] || {};
      var nome = l === "en" ? "inglês" : "espanhol";
      return '<div class="apv-trad"><p class="apv-sub">Em ' + nome + ' <small>deixe em branco o que não quiser traduzir</small></p>' +
        apvCampo("Instrução do topo", apvArea("traducoes." + l + ".instrucao", tr.instrucao, APROV_INSTRUCAO_PADRAO[l], 2)) +
        '<div class="apv-duas">' +
          apvCampo("Pode falar", apvArea("traducoes." + l + ".pode_falar", tr.pode_falar, "Uma por linha", 3)) +
          apvCampo("Não pode falar", apvArea("traducoes." + l + ".nao_pode_falar", tr.nao_pode_falar, "Uma por linha", 3)) +
        '</div></div>';
    }).join("") : '') +
  '</section>' +
  '<p class="apv-lembrete">Antes de mandar, abra a prévia no seu celular. O nome da marca e do produto têm que estar certinhos.</p>';

  painel.innerHTML = html;
  apvLigarEditor(painel);
}

function apvPegar(obj, caminho){
  return caminho.split(".").reduce(function(o, k){ return o == null ? o : o[k]; }, obj);
}
function apvPor(obj, caminho, valor){
  var partes = caminho.split(".");
  var ultimo = partes.pop();
  var alvo = partes.reduce(function(o, k){ if(o[k] == null) o[k] = {}; return o[k]; }, obj);
  alvo[ultimo] = valor;
}

function apvRedesenharEditor(painel){
  var y = window.scrollY;
  apvTelaEditar(painel);
  window.scrollTo(0, y);
}

function apvLigarEditor(painel){
  var p = apv.rasc;
  var $ = function(s){ return painel.querySelector(s); };

  painel.querySelectorAll("[data-c]").forEach(function(campo){
    var ev = campo.type === "checkbox" || campo.tagName === "SELECT" ? "change" : "input";
    campo.addEventListener(ev, function(){
      var c = campo.dataset.c;
      var v = campo.type === "checkbox" ? campo.checked : campo.value;
      apvPor(p, c, v);
      apv.alterado = true;
      if(c === "cor" && /^#[0-9a-f]{6}$/i.test(v)) $("#apvCorPick").value = v;
      if(c === "logo") $("#apvLogoPrev").innerHTML = v ? '<img src="' + escapa(v) + '" alt="">' : APV_IC.imagem;
      // mudanças que mostram ou escondem campos
      if(c === "ab_ativo" || c === "idiomas" || /^referencias\.\d+\.tipo$/.test(c)) apvRedesenharEditor(painel);
      if(/^roteiros\.\d+\.titulo$/.test(c)){
        var b = campo.closest(".apv-roteiro").querySelector(".apv-roteiro-topo b");
        b.textContent = v || "Roteiro";
      }
    });
  });
  $("#apvCorPick").addEventListener("input", function(){
    p.cor = this.value;
    painel.querySelector('[data-c="cor"]').value = this.value;
    apv.alterado = true;
  });

  $("#apvLogoArq").addEventListener("change", async function(){
    try{
      p.logo = await aprovLerImagem(this.files[0], 400, "image/png");
      apv.alterado = true;
      apvRedesenharEditor(painel);
    }catch(e){ alert(e.message); }
  });
  if($("#apvLogoTirar")) $("#apvLogoTirar").addEventListener("click", function(){ p.logo = ""; apv.alterado = true; apvRedesenharEditor(painel); });

  painel.querySelectorAll("[data-ref-arq]").forEach(function(inp){
    inp.addEventListener("change", async function(){
      try{
        p.referencias[Number(inp.dataset.refArq)].url = await aprovLerImagem(inp.files[0], 1100, "image/jpeg");
        apv.alterado = true;
        apvRedesenharEditor(painel);
      }catch(e){ alert(e.message); }
    });
  });

  function estrutura(fn){ fn(); apv.alterado = true; apvRedesenharEditor(painel); }
  painel.querySelectorAll("[data-mais-gancho]").forEach(function(b){
    b.addEventListener("click", function(){ estrutura(function(){ p.roteiros[Number(b.dataset.maisGancho)].ganchos.push({ id: aprovId(), texto: "" }); }); });
  });
  painel.querySelectorAll("[data-tirar-gancho]").forEach(function(b){
    b.addEventListener("click", function(){
      var ij = b.dataset.tirarGancho.split(".").map(Number);
      estrutura(function(){ p.roteiros[ij[0]].ganchos.splice(ij[1], 1); });
    });
  });
  painel.querySelectorAll("[data-mais-parte]").forEach(function(b){
    b.addEventListener("click", function(){ estrutura(function(){ p.roteiros[Number(b.dataset.maisParte)].partes.push({ id: aprovId(), nome: "", fala: "", cena: "", angulo: "", tela: "" }); }); });
  });
  painel.querySelectorAll("[data-tirar-parte]").forEach(function(b){
    b.addEventListener("click", function(){
      var ij = b.dataset.tirarParte.split(".").map(Number);
      var pa = p.roteiros[ij[0]].partes[ij[1]];
      if((pa.fala || pa.cena) && !confirm("Tirar esta parte do roteiro?")) return;
      estrutura(function(){ p.roteiros[ij[0]].partes.splice(ij[1], 1); });
    });
  });
  painel.querySelectorAll("[data-tirar-roteiro]").forEach(function(b){
    b.addEventListener("click", function(){
      var i = Number(b.dataset.tirarRoteiro);
      if(!confirm("Tirar o roteiro " + (i + 1) + " desta página?")) return;
      estrutura(function(){ p.roteiros.splice(i, 1); });
    });
  });
  painel.querySelectorAll("[data-mover]").forEach(function(b){
    b.addEventListener("click", function(){
      var i = Number(b.dataset.mover), j = i + Number(b.dataset.dir);
      estrutura(function(){ var x = p.roteiros[i]; p.roteiros[i] = p.roteiros[j]; p.roteiros[j] = x; });
    });
  });
  $("#apvMaisRoteiro").addEventListener("click", function(){ estrutura(function(){ p.roteiros.push(aprovRoteiroVazio()); }); });
  $("#apvMaisRef").addEventListener("click", function(){ estrutura(function(){ p.referencias.push({ id: aprovId(), tipo: "link", titulo: "", url: "" }); }); });
  painel.querySelectorAll("[data-tirar-ref]").forEach(function(b){
    b.addEventListener("click", function(){ estrutura(function(){ p.referencias.splice(Number(b.dataset.tirarRef), 1); }); });
  });

  $("#apvVoltar").addEventListener("click", function(){
    apvSair(painel, function(){ apv.tela = "lista"; });
  });
  $("#apvPrevia").addEventListener("click", function(){
    try{
      localStorage.setItem("aprov_previa", JSON.stringify(apvDadosPraSalvar(p)));
    }catch(e){
      alert("A prévia ficou grande demais pra este navegador (muitas fotos enviadas). Salve e abra pelo link.");
      return;
    }
    window.open("../aprovacao/?previa=1", "_blank", "noopener");
  });
  $("#apvImportar").addEventListener("click", function(){ apvJanelaImportar(painel); });

  $("#apvSalvar").addEventListener("click", async function(){
    var msg = $("#apvMsg");
    msg.hidden = false;
    msg.className = "apv-salvo";
    if(!p.marca.trim()){ msg.classList.add("erro"); msg.textContent = "Escreva o nome da marca antes de salvar."; return; }
    var btn = this;
    btn.disabled = true;
    var r = await apvSalvar(p);
    btn.disabled = false;
    if(!r.ok){
      msg.classList.add("erro");
      msg.textContent = "Não consegui salvar: " + r.mensagem;
      return;
    }
    apv.alterado = false;
    // atualiza a lista com a versão salva
    var i = apv.lista.findIndex(function(x){ return String(x.id) === String(p.id); });
    var copia = JSON.parse(JSON.stringify(p));
    if(r.soLocal) copia._local = true;
    if(i >= 0) apv.lista[i] = Object.assign(apv.lista[i], copia); else apv.lista.unshift(copia);

    if(r.soLocal){
      msg.innerHTML = "Salvo neste navegador. Pra ter o link da marca, rode o aprovacoes.sql no Supabase e salve de novo.";
    }else{
      var link = aprovLinkPublico(p.codigo);
      msg.innerHTML = 'Salvo! O link da marca é <a href="' + escapa(link) + '" target="_blank" rel="noopener">' + escapa(link) + '</a> <button type="button" class="btn btn-pequeno" id="apvCopiarLink">' + APV_IC.link + 'Copiar link</button>';
      $("#apvCopiarLink").addEventListener("click", function(){ apvCopiar(link, this, "Link copiado"); });
    }
  });
}

/* ---------- colar os roteiros que o Claude fez ---------- */
var APV_PEDIDO_CLAUDE =
  "Transforma os roteiros desta conversa no formato abaixo, pra eu colar na página de aprovação do meu painel. " +
  "Me devolve só o bloco, sem explicação. Mantém o texto falado igualzinho ao roteiro, com o nome da marca e do produto escritos certinho. " +
  "Em cada parte, coloca a fala, a cena, o ângulo da câmera e o que aparece na tela. Linguagem simples, sem travessão.\n\n" +
  "{\n" +
  '  "marca": "nome da marca",\n' +
  '  "produto": "nome do produto",\n' +
  '  "cor": "#código da cor principal da marca, se souber",\n' +
  '  "pode_falar": "uma palavra ou frase por linha, do briefing",\n' +
  '  "nao_pode_falar": "uma palavra ou frase por linha, do briefing",\n' +
  '  "roteiros": [\n' +
  "    {\n" +
  '      "titulo": "Vídeo 1: ...",\n' +
  '      "formato": "Reels 9:16",\n' +
  '      "duracao": "30 a 40 segundos",\n' +
  '      "onde": "onde o vídeo vai rodar",\n' +
  '      "observacao": "a observação principal do briefing pra este vídeo",\n' +
  '      "ganchos": ["opção de gancho 1", "opção de gancho 2", "opção de gancho 3"],\n' +
  '      "partes": [\n' +
  '        { "nome": "Identificação", "fala": "", "cena": "", "angulo": "", "tela": "" },\n' +
  '        { "nome": "Solução", "fala": "", "cena": "", "angulo": "", "tela": "" },\n' +
  '        { "nome": "Prova", "fala": "", "cena": "", "angulo": "", "tela": "" },\n' +
  '        { "nome": "Fechamento", "fala": "", "cena": "", "angulo": "", "tela": "" }\n' +
  "      ]\n" +
  "    }\n" +
  "  ]\n" +
  "}";

function apvJanelaImportar(painel){
  abrirModal(
    '<p class="form-titulo">Colar os roteiros que o Claude fez</p>' +
    '<p class="apv-ajuda"><b>1.</b> Na conversa em que o roteiro ficou pronto, mande este pedido pro Claude:</p>' +
    '<pre class="apv-pedido">' + escapa(APV_PEDIDO_CLAUDE) + '</pre>' +
    '<button type="button" class="btn btn-pequeno" id="apvCopiarPedido" style="margin-bottom:16px">' + icone("copiar") + 'Copiar pedido</button>' +
    '<p class="apv-ajuda"><b>2.</b> Cole aqui o que ele devolver:</p>' +
    '<textarea id="apvColado" class="apv-colado" placeholder="Cole aqui o bloco que começa com {"></textarea>' +
    '<div class="apv-modo">' +
      '<label><input type="radio" name="apvModo" value="trocar" checked> Trocar os roteiros desta página</label>' +
      '<label><input type="radio" name="apvModo" value="somar"> Somar aos que já estão aqui</label>' +
    '</div>' +
    '<p class="apv-ajuda">Roteiros que a marca já aprovou não mudam.</p>' +
    '<p class="aviso erro" id="apvColErro" hidden></p>' +
    '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn" id="apvColCancelar">Cancelar</button><button type="button" class="btn btn-principal" id="apvColOk">Colar na página</button></div>',
    true
  );
  var m = document.getElementById("modalConteudo");
  m.querySelector("#apvCopiarPedido").addEventListener("click", function(){ apvCopiar(APV_PEDIDO_CLAUDE, this, "Pedido copiado"); });
  m.querySelector("#apvColCancelar").addEventListener("click", fecharModal);
  m.querySelector("#apvColOk").addEventListener("click", function(){
    var erro = m.querySelector("#apvColErro");
    var texto = m.querySelector("#apvColado").value;
    var dados = apvLerColado(texto);
    if(!dados){
      erro.textContent = "Não consegui entender o que foi colado. Confira se copiou o bloco inteiro, do { até o último }.";
      erro.hidden = false;
      return;
    }
    var modo = m.querySelector('input[name="apvModo"]:checked').value;
    var n = apvAplicarColado(dados, modo);
    fecharModal();
    apv.alterado = true;
    apvRedesenharEditor(painel);
    var msg = painel.querySelector("#apvMsg");
    msg.hidden = false;
    msg.className = "apv-salvo";
    msg.textContent = n + (n === 1 ? " roteiro colado." : " roteiros colados.") + " Confira tudo e clique em Salvar.";
  });
}

function apvLerColado(texto){
  texto = String(texto || "").replace(/```(json)?/gi, "").trim();
  var ini = texto.search(/[\[{]/);
  if(ini < 0) return null;
  var fimObj = texto.lastIndexOf("}"), fimArr = texto.lastIndexOf("]");
  var fim = Math.max(fimObj, fimArr);
  var bruto = texto.slice(ini, fim + 1).replace(/[“”]/g, '"');
  try{
    var d = JSON.parse(bruto);
    if(Array.isArray(d)) d = { roteiros: d };
    if(!d || !Array.isArray(d.roteiros)) return null;
    return d;
  }catch(e){
    return null;
  }
}

function apvAplicarColado(d, modo){
  var p = apv.rasc;
  var evs = (p.id && apv.eventos[p.id]) || [];
  var novo = aprovNormalizar(d);
  ["marca", "produto", "pode_falar", "nao_pode_falar", "instrucao"].forEach(function(k){
    if(d[k] && (modo === "trocar" || !p[k])) p[k] = String(d[k]);
  });
  if(d.cor && /^#[0-9a-f]{6}$/i.test(d.cor) && (modo === "trocar" || !p.cor || p.cor === "#B5543C")) p.cor = d.cor;
  if(Array.isArray(d.referencias) && d.referencias.length) p.referencias = p.referencias.concat(novo.referencias);
  if(d.traducoes && typeof d.traducoes === "object") p.traducoes = novo.traducoes;

  var aprovados = p.roteiros.filter(function(ro){ return aprovEstado(evs, ro.id).aprovado; });
  var idsAprovados = aprovados.map(function(ro){ return ro.id; });
  var chegando = novo.roteiros.filter(function(ro){ return idsAprovados.indexOf(ro.id) < 0; });

  if(modo === "trocar"){
    // quem veio com o mesmo id atualiza no lugar; aprovados ficam como estão
    var resultado = p.roteiros.map(function(ro){
      if(idsAprovados.indexOf(ro.id) >= 0) return ro;
      var igual = chegando.find(function(x){ return x.id === ro.id; });
      return igual || null;
    }).filter(Boolean);
    chegando.forEach(function(ro){ if(!resultado.some(function(x){ return x.id === ro.id; })) resultado.push(ro); });
    p.roteiros = resultado;
  }else{
    p.roteiros = p.roteiros.concat(chegando.map(function(ro){ ro.id = aprovId(); return ro; }));
  }
  return chegando.length;
}

/* ============================================================================
   TELA 3: RESPOSTAS DA MARCA
============================================================================ */
async function apvTelaRespostas(painel){
  var p = apv.lista.find(function(x){ return x.id === apv.atualId; });
  if(!p){ apv.tela = "lista"; return apvDesenhar(painel); }

  // busca de novo, pra ver o que chegou agora
  var e = await buscarSeguro(banco.from("aprovacoes_eventos").select("*").eq("aprovacao_id", p.id).order("created_at", { ascending: true }));
  if(e.ok) apv.eventos[p.id] = e.dados;
  var evs = apv.eventos[p.id] || [];
  var novidades = apvNovidades(p).map(function(ev){ return ev.id; });

  var link = aprovLinkPublico(p.codigo);
  var resumo = apvResumoLinhas(p, evs);

  var html =
    '<div class="apv-barra">' +
      '<button type="button" class="btn" id="apvVoltar">' + APV_IC.voltar + 'Voltar</button>' +
      '<strong>' + escapa(p.marca) + (p.produto ? ' · ' + escapa(p.produto) : '') + '</strong>' +
      '<div class="apv-barra-acoes">' +
        '<button type="button" class="btn" id="apvCopiarLink">' + APV_IC.link + 'Copiar link</button>' +
        '<a class="btn" href="' + escapa(link) + '" target="_blank" rel="noopener">' + APV_IC.olho + 'Abrir página</a>' +
        '<button type="button" class="btn" id="apvEditar">' + icone("editar") + 'Editar</button>' +
      '</div>' +
    '</div>' +

    '<section class="apv-card"><div class="apv-resumo-topo"><h3 class="apv-h">Em uma linha cada</h3>' +
      '<button type="button" class="btn btn-pequeno" id="apvCopiarClaude">' + icone("copiar") + 'Copiar pro Claude ajustar</button></div>' +
      '<ul class="apv-resumo">' + resumo.map(function(l){ return '<li class="' + l.tipo + '">' + escapa(l.texto) + '</li>'; }).join("") + '</ul>' +
      '<p class="apv-ajuda" style="margin-top:10px">"Copiar pro Claude ajustar" leva os comentários e os roteiros atuais. Cole na conversa do roteiro, e depois use <b>Editar &gt; Colar do Claude</b> com o que ele devolver: a página continua no mesmo link.</p>' +
    '</section>';

  p.roteiros.forEach(function(ro, i){
    var est = aprovEstado(evs, ro.id);
    var g = est.aprovado ? est.aprovado : est.gancho;
    html += '<section class="apv-card">' +
      '<div class="apv-roteiro-topo"><span class="apv-num">' + (i + 1) + '</span><b>' + escapa(ro.titulo || "Roteiro " + (i + 1)) + '</b>' +
        (est.aprovado ? '<span class="apv-pill ok">Aprovado</span>' : '<span class="apv-pill">Esperando</span>') + '</div>' +
      (est.aprovado ? '<p class="apv-alerta-ok">' + APV_IC.check + 'Aprovado por ' + escapa(est.aprovado.nome || "") + ' em ' + escapa(aprovDataHora(est.aprovado.created_at)) +
        ' <button type="button" class="btn btn-pequeno" data-reabrir="' + escapa(ro.id) + '">Pedir nova aprovação</button></p>' : '') +
      '<p class="apv-linha"><b>Gancho:</b> ' + (g && g.gancho_texto ? escapa(g.gancho_texto) : '<i>ainda não escolheu</i>') + '</p>' +
      (est.ab ? '<p class="apv-linha"><b>Pediu o segundo gancho (A/B):</b> ' + escapa(est.ab.gancho_texto || "") + (p.ab_preco ? ' <span class="apv-pill meio">+ ' + escapa(p.ab_preco) + '</span>' : '') + '</p>' : '') +
      apvComentariosAdmin(est.comentarios, novidades) +
    '</section>';
  });

  var geral = aprovEstado(evs, null);
  if(geral.comentarios.length){
    html += '<section class="apv-card"><h3 class="apv-h">Comentários gerais</h3>' + apvComentariosAdmin(geral.comentarios, novidades) + '</section>';
  }

  // linha do tempo
  html += '<section class="apv-card"><h3 class="apv-h">Tudo que aconteceu</h3>' +
    (evs.length ? '<ol class="apv-tempo">' + evs.slice().reverse().map(function(ev){
      return '<li' + (novidades.indexOf(ev.id) >= 0 ? ' class="novo"' : '') + '><span>' + escapa(aprovDataHora(ev.created_at)) + '</span>' + escapa(apvDescreverEvento(ev, p)) + '</li>';
    }).join("") + '</ol>' : '<p class="apv-ajuda">A marca ainda não abriu a página.</p>') +
  '</section>';

  painel.innerHTML = html;

  painel.querySelector("#apvVoltar").addEventListener("click", function(){ apv.tela = "lista"; apvDesenhar(painel); });
  painel.querySelector("#apvEditar").addEventListener("click", function(){
    apv.rasc = JSON.parse(JSON.stringify(p));
    apv.alterado = false;
    apv.tela = "editar";
    apvDesenhar(painel);
  });
  painel.querySelector("#apvCopiarLink").addEventListener("click", function(){ apvCopiar(link, this, "Link copiado"); });
  painel.querySelector("#apvCopiarClaude").addEventListener("click", function(){ apvCopiar(apvTextoProClaude(p, evs, resumo), this, "Copiado"); });

  painel.querySelectorAll("[data-responder]").forEach(function(b){
    b.addEventListener("click", function(){
      var caixa = b.closest(".apv-com").querySelector(".apv-responder");
      caixa.hidden = !caixa.hidden;
      if(!caixa.hidden) caixa.querySelector("textarea").focus();
    });
  });
  painel.querySelectorAll("[data-enviar-resposta]").forEach(function(b){
    b.addEventListener("click", async function(){
      var caixa = b.closest(".apv-responder");
      var texto = caixa.querySelector("textarea").value.trim();
      if(!texto) return;
      var original = evs.find(function(x){ return x.id === b.dataset.enviarResposta; });
      b.disabled = true;
      var r = await buscarSeguro(banco.from("aprovacoes_eventos").insert({
        aprovacao_id: p.id, tipo: "resposta", autor: "luana", nome: "Luana",
        roteiro_id: original ? original.roteiro_id : null, resposta_a: b.dataset.enviarResposta, texto: texto
      }));
      b.disabled = false;
      if(!r.ok){ alert("Não consegui enviar a resposta: " + r.mensagem); return; }
      apvTelaRespostas(painel);
    });
  });
  painel.querySelectorAll("[data-reabrir]").forEach(function(b){
    b.addEventListener("click", async function(){
      if(!confirm("Pedir nova aprovação deste roteiro? Ele volta a aparecer como esperando aprovação pra marca, e ela pode trocar o gancho.")) return;
      var r = await buscarSeguro(banco.from("aprovacoes_eventos").insert({ aprovacao_id: p.id, tipo: "reabriu", autor: "luana", nome: "Luana", roteiro_id: b.dataset.reabrir }));
      if(!r.ok){ alert("Não consegui: " + r.mensagem); return; }
      apvTelaRespostas(painel);
    });
  });

  // marca como visto
  var agora = new Date().toISOString();
  var v = await buscarSeguro(banco.from("aprovacoes").update({ visto_em: agora }).eq("id", p.id));
  if(v.ok){ p.visto_em = agora; aprovAtualizarSelo(); }
}

function apvComentariosAdmin(lista, novidades){
  if(!lista.length) return '<p class="apv-ajuda">Sem comentários.</p>';
  return '<div class="apv-coms">' + lista.map(function(c){
    var ev = c.ev;
    return '<div class="apv-com' + (novidades.indexOf(ev.id) >= 0 ? " novo" : "") + '">' +
      '<div class="apv-com-quem"><b>' + escapa(ev.autor === "luana" ? "Você" : (ev.nome || "Marca")) + '</b> · ' + escapa(aprovDataHora(ev.created_at)) +
        (novidades.indexOf(ev.id) >= 0 ? ' <span class="apv-pill novo">novo</span>' : '') + '</div>' +
      (ev.trecho ? '<div class="apv-com-trecho">' + escapa(ev.trecho) + '</div>' : '') +
      '<p>' + escapa(ev.texto) + '</p>' +
      c.respostas.map(function(r){ return '<div class="apv-com-resp"><b>Você</b> · ' + escapa(aprovDataHora(r.created_at)) + '<p>' + escapa(r.texto) + '</p></div>'; }).join("") +
      '<button type="button" class="apv-link" data-responder>Responder na página</button>' +
      '<div class="apv-responder" hidden><textarea rows="2" placeholder="Sua resposta aparece pra marca embaixo do comentário"></textarea>' +
        '<button type="button" class="btn btn-principal btn-pequeno" data-enviar-resposta="' + escapa(ev.id) + '">Enviar resposta</button></div>' +
    '</div>';
  }).join("") + '</div>';
}

function apvNomeRoteiro(p, id){
  var i = p.roteiros.findIndex(function(r){ return r.id === id; });
  if(i < 0) return id ? "um roteiro que foi tirado" : "a página";
  return p.roteiros[i].titulo || "Roteiro " + (i + 1);
}

function apvDescreverEvento(ev, p){
  var quem = ev.autor === "luana" ? "Você" : (ev.nome || "A marca");
  var onde = apvNomeRoteiro(p, ev.roteiro_id);
  if(ev.tipo === "abriu") return "A marca abriu a página.";
  if(ev.tipo === "gancho") return quem + " escolheu o gancho em " + onde + ": " + (ev.gancho_texto || "");
  if(ev.tipo === "ab") return ev.texto === "nao" ? quem + " não quis o segundo gancho em " + onde + "." : quem + " pediu o segundo gancho (A/B) em " + onde + ": " + (ev.gancho_texto || "");
  if(ev.tipo === "comentario") return quem + " comentou em " + onde + ": " + (ev.texto || "");
  if(ev.tipo === "aprovou") return quem + " aprovou " + onde + (ev.gancho_texto ? " com o gancho: " + ev.gancho_texto : "") + ".";
  if(ev.tipo === "resposta") return "Você respondeu: " + (ev.texto || "");
  if(ev.tipo === "reabriu") return "Você pediu nova aprovação de " + onde + ".";
  return ev.tipo;
}

function apvResumoLinhas(p, evs){
  var out = [];
  p.roteiros.forEach(function(ro, i){
    var est = aprovEstado(evs, ro.id);
    var nome = ro.titulo || "Roteiro " + (i + 1);
    if(est.aprovado){
      out.push({ tipo: "ok", texto: nome + ": aprovado por " + (est.aprovado.nome || "a marca") + " em " + aprovDataHora(est.aprovado.created_at) + (est.aprovado.gancho_texto ? ", com o gancho \"" + est.aprovado.gancho_texto + "\"" : "") + "." });
    }else if(est.gancho){
      out.push({ tipo: "meio", texto: nome + ": escolheu o gancho \"" + est.gancho.gancho_texto + "\", ainda não aprovou." });
    }else{
      out.push({ tipo: "", texto: nome + ": ainda sem escolha nem aprovação." });
    }
    if(est.ab) out.push({ tipo: "meio", texto: nome + ": pediu o segundo gancho pro teste A/B (\"" + (est.ab.gancho_texto || "") + "\")." });
    est.comentarios.forEach(function(c){
      out.push({ tipo: "com", texto: (c.ev.nome || "Marca") + " sobre " + (c.ev.trecho ? "\"" + c.ev.trecho + "\"" : nome) + ": " + c.ev.texto + (c.respostas.length ? " (você já respondeu)" : "") });
    });
  });
  aprovEstado(evs, null).comentarios.forEach(function(c){
    out.push({ tipo: "com", texto: (c.ev.nome || "Marca") + ", comentário geral: " + c.ev.texto + (c.respostas.length ? " (você já respondeu)" : "") });
  });
  return out;
}

function apvTextoProClaude(p, evs, resumo){
  var aprovados = p.roteiros.filter(function(ro){ return aprovEstado(evs, ro.id).aprovado; }).map(function(ro){ return ro.titulo || ro.id; });
  var dados = {
    marca: p.marca, produto: p.produto, pode_falar: p.pode_falar || "", nao_pode_falar: p.nao_pode_falar || "",
    roteiros: p.roteiros.map(function(ro){
      return { id: ro.id, titulo: ro.titulo, formato: ro.formato, duracao: ro.duracao, onde: ro.onde, observacao: ro.observacao,
        ganchos: ro.ganchos.map(function(g){ return { id: g.id, texto: g.texto }; }),
        partes: ro.partes.map(function(pa){ return { id: pa.id, nome: pa.nome, fala: pa.fala, cena: pa.cena, angulo: pa.angulo, tela: pa.tela }; }) };
    })
  };
  return "Olha a página de aprovação desse roteiro. Isto foi o que a marca fez, em uma linha cada:\n\n" +
    resumo.map(function(l){ return "- " + l.texto; }).join("\n") +
    "\n\nAjusta o roteiro do jeito que ela pediu, sem mudar o que já foi aprovado" +
    (aprovados.length ? " (" + aprovados.join(", ") + ")" : "") +
    ". Me devolve só o bloco abaixo, no mesmo formato e com os mesmos \"id\", pra eu colar no painel e a página continuar no mesmo link. Linguagem simples, sem travessão.\n\n" +
    JSON.stringify(dados, null, 2);
}
