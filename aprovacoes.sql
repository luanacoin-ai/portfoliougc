-- ============================================================================
-- APROVAÇÕES: páginas de aprovação de roteiro pra marca (aba Aprovações)
-- ============================================================================
-- Como usar: Supabase > SQL Editor > New query > cole TUDO isto > Run.
-- Pode rodar de novo sem medo.
--
-- Como funciona a segurança:
--  * As duas tabelas são privadas: só o seu e-mail (logada no painel) lê e
--    escreve nelas.
--  * A marca NÃO enxerga as tabelas. Ela só consegue duas coisas, pelas
--    funções lá embaixo, e só se tiver o código secreto do link:
--      1) ler a página daquele link (e mais nenhuma);
--      2) deixar um comentário, escolher gancho ou aprovar naquela página.
-- ============================================================================

create or replace function public.aprov_eh_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'luanacoin@gmail.com'
$$;

-- ---------- uma linha por página de aprovação (uma marca, um ou mais roteiros) ----------
create table if not exists public.aprovacoes (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,                 -- o código do link (?c=...)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  marca text not null default '',
  produto text not null default '',
  logo text,                                   -- link da imagem ou a imagem em si
  cor text not null default '#B5543C',         -- cor principal da marca
  instrucao text,
  roteiros jsonb not null default '[]',        -- os roteiros, ganchos e partes
  referencias jsonb not null default '[]',     -- links, fotos e vídeos de referência
  pode_falar text,
  nao_pode_falar text,
  idiomas boolean not null default false,      -- mostra o botão PT / EN / ES
  traducoes jsonb not null default '{}',       -- textos em inglês e espanhol
  ab_ativo boolean not null default false,     -- oferece segundo gancho pro teste A/B
  ab_preco text,
  arquivada boolean not null default false,
  visto_em timestamptz not null default now()  -- última vez que você leu as respostas
);

-- ---------- tudo que acontece na página: abriu, escolheu gancho, comentou, aprovou ----------
create table if not exists public.aprovacoes_eventos (
  id uuid primary key default gen_random_uuid(),
  aprovacao_id uuid not null references public.aprovacoes(id) on delete cascade,
  created_at timestamptz not null default now(),
  roteiro_id text,
  tipo text not null check (tipo in ('abriu', 'gancho', 'comentario', 'aprovou', 'ab', 'resposta', 'reabriu')),
  autor text not null default 'marca' check (autor in ('marca', 'luana')),
  nome text,
  gancho_id text,
  gancho_texto text,
  trecho text,                                 -- o pedaço do texto que a marca tocou
  texto text,
  resposta_a uuid
);

create index if not exists aprovacoes_eventos_aprov_idx on public.aprovacoes_eventos (aprovacao_id, created_at);

alter table public.aprovacoes enable row level security;
alter table public.aprovacoes_eventos enable row level security;

drop policy if exists "aprovacoes_tudo_somente_admin" on public.aprovacoes;
create policy "aprovacoes_tudo_somente_admin"
  on public.aprovacoes for all
  using ( public.aprov_eh_admin() ) with check ( public.aprov_eh_admin() );

drop policy if exists "aprovacoes_eventos_tudo_somente_admin" on public.aprovacoes_eventos;
create policy "aprovacoes_eventos_tudo_somente_admin"
  on public.aprovacoes_eventos for all
  using ( public.aprov_eh_admin() ) with check ( public.aprov_eh_admin() );


-- ============================================================================
-- O QUE A MARCA PODE FAZER (só com o código do link)
-- ============================================================================

-- 1) Ler a página do link
create or replace function public.aprov_publica(p_codigo text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  a public.aprovacoes;
begin
  select * into a from public.aprovacoes
   where codigo = p_codigo and arquivada = false;
  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'pagina', jsonb_build_object(
      'marca', a.marca, 'produto', a.produto, 'logo', a.logo, 'cor', a.cor,
      'instrucao', a.instrucao, 'roteiros', a.roteiros, 'referencias', a.referencias,
      'pode_falar', a.pode_falar, 'nao_pode_falar', a.nao_pode_falar,
      'idiomas', a.idiomas, 'traducoes', a.traducoes,
      'ab_ativo', a.ab_ativo, 'ab_preco', a.ab_preco, 'updated_at', a.updated_at
    ),
    'eventos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'created_at', e.created_at, 'roteiro_id', e.roteiro_id, 'tipo', e.tipo,
        'autor', e.autor, 'nome', e.nome, 'gancho_id', e.gancho_id, 'gancho_texto', e.gancho_texto,
        'trecho', e.trecho, 'texto', e.texto, 'resposta_a', e.resposta_a
      ) order by e.created_at)
      from public.aprovacoes_eventos e
      where e.aprovacao_id = a.id and e.tipo <> 'abriu'
    ), '[]'::jsonb)
  );
end;
$$;

-- 2) Registrar o que a marca fez
create or replace function public.aprov_registrar(
  p_codigo text,
  p_tipo text,
  p_roteiro text default null,
  p_nome text default null,
  p_gancho_id text default null,
  p_gancho_texto text default null,
  p_trecho text default null,
  p_texto text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  a public.aprovacoes;
  novo public.aprovacoes_eventos;
begin
  if p_tipo not in ('abriu', 'gancho', 'comentario', 'aprovou', 'ab') then
    raise exception 'tipo invalido';
  end if;

  select * into a from public.aprovacoes
   where codigo = p_codigo and arquivada = false;
  if not found then
    raise exception 'pagina nao encontrada';
  end if;

  -- "abriu" conta no máximo uma vez a cada 30 minutos
  if p_tipo = 'abriu' and exists (
    select 1 from public.aprovacoes_eventos
     where aprovacao_id = a.id and tipo = 'abriu' and created_at > now() - interval '30 minutes'
  ) then
    return null;
  end if;

  if p_tipo = 'comentario' and coalesce(trim(p_texto), '') = '' then
    raise exception 'comentario vazio';
  end if;

  insert into public.aprovacoes_eventos (aprovacao_id, tipo, autor, roteiro_id, nome, gancho_id, gancho_texto, trecho, texto)
  values (
    a.id, p_tipo, 'marca',
    left(p_roteiro, 80), left(trim(p_nome), 120), left(p_gancho_id, 80),
    left(p_gancho_texto, 2000), left(p_trecho, 2000), left(p_texto, 4000)
  )
  returning * into novo;

  return jsonb_build_object(
    'id', novo.id, 'created_at', novo.created_at, 'roteiro_id', novo.roteiro_id, 'tipo', novo.tipo,
    'autor', novo.autor, 'nome', novo.nome, 'gancho_id', novo.gancho_id, 'gancho_texto', novo.gancho_texto,
    'trecho', novo.trecho, 'texto', novo.texto, 'resposta_a', novo.resposta_a
  );
end;
$$;

revoke all on function public.aprov_publica(text) from public;
revoke all on function public.aprov_registrar(text, text, text, text, text, text, text, text) from public;
grant execute on function public.aprov_publica(text) to anon, authenticated;
grant execute on function public.aprov_registrar(text, text, text, text, text, text, text, text) to anon, authenticated;
