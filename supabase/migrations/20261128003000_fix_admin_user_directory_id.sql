-- =============================================================================
-- Qualify settings.id inside admin_user_directory so PL/pgSQL does not clash
-- with the RETURNS TABLE(id uuid, ...) output column.
-- =============================================================================

create or replace function public.admin_user_directory(
  p_actor uuid,
  p_query text default null,
  p_role public.user_role default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns table (
  id uuid,
  email text,
  full_name text,
  company_name text,
  phone text,
  role public.user_role,
  created_at timestamptz,
  order_count bigint,
  paid_total_minor bigint,
  last_order_at timestamptz,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_query text := nullif(btrim(coalesce(p_query, '')), '');
  v_currency char(3);
begin
  perform public.assert_admin(p_actor);
  select s.currency into v_currency from public.settings s where s.id = true;
  return query
  with matches as (
    select p.id, u.email::text as email, p.full_name, p.company_name, p.phone, p.role, p.created_at
      from public.profiles p
      join auth.users u on u.id = p.id
     where (p_role is null or p.role = p_role)
       and (v_query is null
            or u.email ilike '%' || v_query || '%'
            or p.full_name ilike '%' || v_query || '%'
            or p.company_name ilike '%' || v_query || '%')
  )
  select m.id, m.email, m.full_name, m.company_name, m.phone, m.role, m.created_at,
         count(o.id) as order_count,
         coalesce(
           sum(o.total_gross_minor) filter (where o.paid_at is not null and o.currency = v_currency),
           0
         )::bigint,
         max(o.created_at) as last_order_at,
         count(*) over () as total_count
    from matches m
    left join public.orders o on o.customer_id = m.id
   group by m.id, m.email, m.full_name, m.company_name, m.phone, m.role, m.created_at
   order by m.created_at desc
   limit least(greatest(p_limit, 1), 200)
  offset greatest(p_offset, 0);
end;
$$;
revoke execute on function public.admin_user_directory(uuid, text, public.user_role, integer, integer) from public, anon, authenticated;
grant execute on function public.admin_user_directory(uuid, text, public.user_role, integer, integer) to service_role;
