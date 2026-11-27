-- =============================================================================
-- Catalogue CRUD RPCs (create/update divisions, create products, create/edit
-- template layouts) and Xero GST default alignment.
-- =============================================================================

-- Align Xero default taxType with INR / 18% GST when still using the old GBP default.
alter table public.settings
  alter column xero set default
  '{"salesAccountCode":"200","taxType":"18% GST on Income","trackingName":"Division"}'::jsonb;

update public.settings
   set xero = jsonb_set(xero, '{taxType}', '"18% GST on Income"'::jsonb),
       updated_at = now()
 where id = true
   and currency = 'INR'
   and xero ->> 'taxType' = '20% (VAT on Income)';

-- -----------------------------------------------------------------------------
-- Divisions: create and update, audited.
-- -----------------------------------------------------------------------------
create function public.admin_create_division(
  p_actor uuid,
  p_slug text,
  p_name text,
  p_tagline text default null,
  p_description text default null,
  p_sort_order integer default 0,
  p_is_active boolean default true
)
returns public.divisions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_division public.divisions;
begin
  perform public.assert_admin(p_actor);
  if length(btrim(coalesce(p_name, ''))) < 2 then
    raise exception 'name_required' using errcode = 'check_violation';
  end if;

  insert into public.divisions (slug, name, tagline, description, sort_order, is_active)
  values (
    btrim(p_slug),
    btrim(p_name),
    nullif(btrim(coalesce(p_tagline, '')), ''),
    nullif(btrim(coalesce(p_description, '')), ''),
    coalesce(p_sort_order, 0),
    coalesce(p_is_active, true)
  )
  returning * into v_division;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, diff)
  values (
    p_actor,
    'division.created',
    'division',
    v_division.id::text,
    jsonb_build_object('slug', v_division.slug, 'name', v_division.name, 'active', v_division.is_active)
  );
  return v_division;
end;
$$;
revoke execute on function public.admin_create_division(uuid, text, text, text, text, integer, boolean) from public, anon, authenticated;
grant execute on function public.admin_create_division(uuid, text, text, text, text, integer, boolean) to service_role;

create function public.admin_update_division(
  p_actor uuid,
  p_division_id uuid,
  p_patch jsonb
)
returns public.divisions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before public.divisions;
  v_after public.divisions;
begin
  perform public.assert_admin(p_actor);
  select * into v_before from public.divisions where id = p_division_id for update;
  if not found then
    raise exception 'division_not_found' using errcode = 'no_data_found';
  end if;
  if length(btrim(coalesce(p_patch ->> 'name', ''))) < 2 then
    raise exception 'name_required' using errcode = 'check_violation';
  end if;

  update public.divisions set
    name        = btrim(p_patch ->> 'name'),
    tagline     = nullif(btrim(coalesce(p_patch ->> 'tagline', '')), ''),
    description = nullif(btrim(coalesce(p_patch ->> 'description', '')), ''),
    sort_order  = coalesce((p_patch ->> 'sort_order')::integer, v_before.sort_order),
    is_active   = coalesce((p_patch ->> 'is_active')::boolean, v_before.is_active),
    updated_at  = now()
  where id = p_division_id
  returning * into v_after;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, diff)
  values (
    p_actor,
    'division.updated',
    'division',
    p_division_id::text,
    jsonb_build_object(
      'from', jsonb_build_object('name', v_before.name, 'active', v_before.is_active, 'sort', v_before.sort_order),
      'to',   jsonb_build_object('name', v_after.name, 'active', v_after.is_active, 'sort', v_after.sort_order)
    )
  );
  return v_after;
end;
$$;
revoke execute on function public.admin_update_division(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.admin_update_division(uuid, uuid, jsonb) to service_role;

-- -----------------------------------------------------------------------------
-- Products: create with materials and optional product-specific tiers, audited.
-- -----------------------------------------------------------------------------
create function public.admin_create_product(
  p_actor uuid,
  p_division_id uuid,
  p_slug text,
  p_patch jsonb,
  p_materials jsonb,
  p_tiers jsonb default '[]'::jsonb
)
returns public.products
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product public.products;
  v_orientations text[];
begin
  perform public.assert_admin(p_actor);
  if not exists (select 1 from public.divisions where id = p_division_id) then
    raise exception 'division_not_found' using errcode = 'no_data_found';
  end if;
  if jsonb_typeof(p_materials) <> 'array' or jsonb_array_length(p_materials) = 0 then
    raise exception 'materials_required' using errcode = 'check_violation';
  end if;
  if (select count(*) from jsonb_array_elements(p_materials) m where (m ->> 'isDefault')::boolean) <> 1 then
    raise exception 'one_default_material' using errcode = 'check_violation';
  end if;

  select coalesce(array_agg(o), array['portrait', 'landscape']::text[])
    into v_orientations
    from jsonb_array_elements_text(coalesce(p_patch -> 'orientations', '["portrait","landscape"]'::jsonb)) o;

  insert into public.products (
    division_id, slug, name, short_description, is_active,
    pricing_model, base_unit_price, setup_fee_minor, variable_data_unit_fee,
    min_width_mm, max_width_mm, min_height_mm, max_height_mm,
    default_width_mm, default_height_mm, allow_custom_size, orientations,
    min_qty, max_qty, qty_step,
    bleed_mm, safe_margin_mm, output_dpi, mirror_output, supports_variable_data, sort_order
  )
  values (
    p_division_id,
    btrim(p_slug),
    btrim(p_patch ->> 'name'),
    nullif(btrim(coalesce(p_patch ->> 'short_description', '')), ''),
    coalesce((p_patch ->> 'is_active')::boolean, true),
    coalesce((p_patch ->> 'pricing_model')::public.pricing_model, 'area'),
    (p_patch ->> 'base_unit_price')::numeric,
    (p_patch ->> 'setup_fee_minor')::integer,
    (p_patch ->> 'variable_data_unit_fee')::numeric,
    (p_patch ->> 'min_width_mm')::numeric,
    (p_patch ->> 'max_width_mm')::numeric,
    (p_patch ->> 'min_height_mm')::numeric,
    (p_patch ->> 'max_height_mm')::numeric,
    (p_patch ->> 'default_width_mm')::numeric,
    (p_patch ->> 'default_height_mm')::numeric,
    coalesce((p_patch ->> 'allow_custom_size')::boolean, true),
    v_orientations,
    (p_patch ->> 'min_qty')::integer,
    (p_patch ->> 'max_qty')::integer,
    (p_patch ->> 'qty_step')::integer,
    (p_patch ->> 'bleed_mm')::numeric,
    (p_patch ->> 'safe_margin_mm')::numeric,
    (p_patch ->> 'output_dpi')::integer,
    coalesce((p_patch ->> 'mirror_output')::boolean, false),
    coalesce((p_patch ->> 'supports_variable_data')::boolean, false),
    coalesce((p_patch ->> 'sort_order')::integer, 0)
  )
  returning * into v_product;

  insert into public.product_materials (product_id, material_id, price_per_cm2, price_per_unit, is_default, sort_order)
  select v_product.id, (m ->> 'materialId')::uuid, (m ->> 'pricePerCm2')::numeric,
         (m ->> 'pricePerUnit')::numeric, (m ->> 'isDefault')::boolean, (ord - 1)::integer
    from jsonb_array_elements(p_materials) with ordinality as t(m, ord);

  insert into public.discount_tiers (product_id, min_qty, percent_off)
  select v_product.id, (t ->> 'minQty')::integer, (t ->> 'percentOff')::numeric
    from jsonb_array_elements(coalesce(p_tiers, '[]'::jsonb)) t;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, diff)
  values (
    p_actor,
    'product.created',
    'product',
    v_product.id::text,
    jsonb_build_object('slug', v_product.slug, 'name', v_product.name, 'divisionId', p_division_id)
  );
  return v_product;
end;
$$;
revoke execute on function public.admin_create_product(uuid, uuid, text, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.admin_create_product(uuid, uuid, text, jsonb, jsonb, jsonb) to service_role;

-- -----------------------------------------------------------------------------
-- Templates: create and extend admin_update_template to also update document JSON.
-- -----------------------------------------------------------------------------
create function public.admin_create_template(
  p_actor uuid,
  p_product_id uuid,
  p_name text,
  p_group_name text default null,
  p_description text default null,
  p_document jsonb default '{}'::jsonb,
  p_sort_order integer default 0,
  p_is_active boolean default true
)
returns public.templates
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_template public.templates;
begin
  perform public.assert_admin(p_actor);
  if not exists (select 1 from public.products where id = p_product_id) then
    raise exception 'product_not_found' using errcode = 'no_data_found';
  end if;
  if length(btrim(coalesce(p_name, ''))) = 0 then
    raise exception 'name_required' using errcode = 'check_violation';
  end if;
  if jsonb_typeof(p_document) <> 'object' then
    raise exception 'document_invalid' using errcode = 'check_violation';
  end if;

  insert into public.templates (product_id, name, group_name, description, document, sort_order, is_active)
  values (
    p_product_id,
    btrim(p_name),
    nullif(btrim(coalesce(p_group_name, '')), ''),
    nullif(btrim(coalesce(p_description, '')), ''),
    p_document,
    coalesce(p_sort_order, 0),
    coalesce(p_is_active, true)
  )
  returning * into v_template;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, diff)
  values (
    p_actor,
    'template.created',
    'template',
    v_template.id::text,
    jsonb_build_object('name', v_template.name, 'group', v_template.group_name, 'productId', p_product_id)
  );
  return v_template;
end;
$$;
revoke execute on function public.admin_create_template(uuid, uuid, text, text, text, jsonb, integer, boolean) from public, anon, authenticated;
grant execute on function public.admin_create_template(uuid, uuid, text, text, text, jsonb, integer, boolean) to service_role;

create or replace function public.admin_update_template(
  p_actor uuid,
  p_template_id uuid,
  p_patch jsonb
)
returns public.templates
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before public.templates;
  v_after public.templates;
  v_has_doc boolean;
begin
  perform public.assert_admin(p_actor);
  select * into v_before from public.templates where id = p_template_id for update;
  if not found then
    raise exception 'template_not_found' using errcode = 'no_data_found';
  end if;
  if length(btrim(coalesce(p_patch ->> 'name', ''))) = 0 then
    raise exception 'name_required' using errcode = 'check_violation';
  end if;
  v_has_doc := p_patch ? 'document';
  if v_has_doc and jsonb_typeof(p_patch -> 'document') <> 'object' then
    raise exception 'document_invalid' using errcode = 'check_violation';
  end if;

  update public.templates set
    name        = btrim(p_patch ->> 'name'),
    group_name  = nullif(btrim(coalesce(p_patch ->> 'group_name', '')), ''),
    description = nullif(btrim(coalesce(p_patch ->> 'description', '')), ''),
    sort_order  = coalesce((p_patch ->> 'sort_order')::integer, v_before.sort_order),
    is_active   = coalesce((p_patch ->> 'is_active')::boolean, v_before.is_active),
    document    = case when v_has_doc then p_patch -> 'document' else v_before.document end,
    updated_at  = now()
  where id = p_template_id
  returning * into v_after;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, diff)
  values (
    p_actor,
    'template.updated',
    'template',
    p_template_id::text,
    jsonb_build_object(
      'from', jsonb_build_object('name', v_before.name, 'group', v_before.group_name,
                                 'active', v_before.is_active, 'sort', v_before.sort_order),
      'to',   jsonb_build_object('name', v_after.name, 'group', v_after.group_name,
                                 'active', v_after.is_active, 'sort', v_after.sort_order),
      'documentChanged', v_has_doc and (v_before.document is distinct from v_after.document)
    )
  );
  return v_after;
end;
$$;

-- -----------------------------------------------------------------------------
-- Users: sum paid totals only in the active store currency (avoids mixing
-- legacy GBP orders with INR paise totals on /admin/users).
-- -----------------------------------------------------------------------------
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
