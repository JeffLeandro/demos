-- Orfeu: cadastro, teste de 3 dias e codigos de acesso.
-- As tabelas ficam fechadas: o app so conversa com as tres funcoes no fim.
create table if not exists public.orfeu_leads (
  id uuid primary key default gen_random_uuid(), nome text not null, zap text not null unique, email text not null unique,
  aceita_mensagens boolean not null default false, aceitou_em timestamptz, criado_em timestamptz not null default now(),
  teste_ate timestamptz not null default now() + interval '3 days', pago_ate timestamptz, visto_em timestamptz not null default now(), nao_contatar boolean not null default false);
create table if not exists public.orfeu_sessoes (chave text primary key, lead uuid not null references public.orfeu_leads(id) on delete cascade, criada_em timestamptz not null default now());
create table if not exists public.orfeu_codigos (codigo text primary key, dias int not null default 30, lead uuid references public.orfeu_leads(id) on delete set null, usado_em timestamptz);
alter table public.orfeu_leads enable row level security; alter table public.orfeu_sessoes enable row level security; alter table public.orfeu_codigos enable row level security;
revoke all on public.orfeu_leads, public.orfeu_sessoes, public.orfeu_codigos from anon, authenticated;

create or replace function public.orfeu_resumo(l public.orfeu_leads) returns json language sql stable set search_path = '' as
$$ select json_build_object('nome', split_part(l.nome, ' ', 1), 'teste_ate', l.teste_ate, 'pago_ate', l.pago_ate, 'agora', now()) $$;

create or replace function public.orfeu_entrar(p_nome text, p_zap text, p_email text, p_aceita boolean) returns json language plpgsql security definer set search_path = '' as $$
declare z text := regexp_replace(coalesce(p_zap, ''), '\D', '', 'g'); e text := lower(btrim(coalesce(p_email, ''))); n text := btrim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g')); l public.orfeu_leads; q int; k text;
begin
  if length(z) in (12, 13) and left(z, 2) = '55' then z := substr(z, 3); end if;
  if n !~ '^\S{2,}.* \S{2,}' or length(n) > 120 then return json_build_object('erro', 'nome'); end if;
  if z !~ '^[1-9][1-9]9\d{8}$' then return json_build_object('erro', 'zap'); end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[a-z]{2,}$' or length(e) > 160 then return json_build_object('erro', 'email'); end if;
  select count(*) into q from public.orfeu_leads where zap = z or email = e;
  if q = 0 then
    if (select count(*) from public.orfeu_leads where criado_em > now() - interval '1 hour') >= 300 then return json_build_object('erro', 'cheio'); end if;
    begin insert into public.orfeu_leads (nome, zap, email, aceita_mensagens, aceitou_em) values (n, z, e, coalesce(p_aceita, false), case when p_aceita then now() end) returning * into l;
    exception when unique_violation then return json_build_object('erro', 'existe'); end;
  else
    select * into l from public.orfeu_leads where zap = z and email = e; if not found then return json_build_object('erro', 'existe'); end if;
    update public.orfeu_leads set visto_em = now() where id = l.id;
  end if;
  k := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.orfeu_sessoes (chave, lead) values (encode(sha256(k::bytea), 'hex'), l.id);
  return json_build_object('chave', k, 'estado', public.orfeu_resumo(l));
end $$;

create or replace function public.orfeu_estado(p_chave text) returns json language plpgsql security definer set search_path = '' as $$
declare l public.orfeu_leads; begin
  update public.orfeu_leads x set visto_em = now() from public.orfeu_sessoes s where s.chave = encode(sha256(coalesce(p_chave, '')::bytea), 'hex') and x.id = s.lead returning x.* into l;
  if not found then return json_build_object('erro', 'chave'); end if; return json_build_object('estado', public.orfeu_resumo(l)); end $$;

create or replace function public.orfeu_codigo(p_chave text, p_codigo text) returns json language plpgsql security definer set search_path = '' as $$
declare l uuid; d int; r public.orfeu_leads; begin
  select lead into l from public.orfeu_sessoes where chave = encode(sha256(coalesce(p_chave, '')::bytea), 'hex'); if not found then return json_build_object('erro', 'chave'); end if;
  update public.orfeu_codigos set lead = l, usado_em = now() where codigo = left(encode(sha256(('orfeu|' || upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g')))::bytea), 'hex'), 24) and usado_em is null returning dias into d;
  if not found then return json_build_object('erro', 'codigo'); end if;
  update public.orfeu_leads set pago_ate = greatest(now(), coalesce(pago_ate, now())) + make_interval(days => d) where id = l returning * into r; return json_build_object('estado', public.orfeu_resumo(r)); end $$;

revoke execute on function public.orfeu_resumo(public.orfeu_leads), public.orfeu_entrar(text, text, text, boolean), public.orfeu_estado(text), public.orfeu_codigo(text, text) from public, anon, authenticated;
grant execute on function public.orfeu_entrar(text, text, text, boolean), public.orfeu_estado(text), public.orfeu_codigo(text, text) to anon;
