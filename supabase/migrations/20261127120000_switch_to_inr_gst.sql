-- Switch store currency from GBP (20% VAT) to INR (18% GST) and scale catalogue prices 100x
-- so amounts are realistic in Rupees and satisfy Stripe's INR minimum charge.
-- Idempotent: only runs if settings.currency is still 'GBP'.

do $$
declare
  v_currency text;
begin
  select currency into v_currency from public.settings where id = true;
  if v_currency = 'GBP' then
    update public.settings
       set currency = 'INR',
           tax_rate = 0.1800,
           tax_label = 'GST',
           updated_at = now()
     where id = true;

    update public.products
       set base_unit_price = base_unit_price * 100,
           setup_fee_minor = setup_fee_minor * 100,
           variable_data_unit_fee = variable_data_unit_fee * 100,
           options = (
             select coalesce(
               jsonb_agg(
                 jsonb_set(
                   opt,
                   '{values}',
                   (
                     select coalesce(
                       jsonb_agg(
                         case
                           when val ? 'price_per_unit' then
                             jsonb_set(val, '{price_per_unit}', to_jsonb((val->>'price_per_unit')::numeric * 100))
                           else val
                         end
                       ),
                       '[]'::jsonb
                     )
                     from jsonb_array_elements(opt->'values') as val
                   )
                 )
               ),
               '[]'::jsonb
             )
             from jsonb_array_elements(options) as opt
           );

    update public.product_materials
       set price_per_cm2 = price_per_cm2 * 100,
           price_per_unit = price_per_unit * 100;
  end if;
end;
$$;
