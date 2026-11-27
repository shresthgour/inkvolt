-- Update company_legal name in settings to INKVOLT.
update public.settings
   set company_legal = jsonb_set(company_legal, '{name}', '"INKVOLT (demo)"'::jsonb),
       updated_at = now()
 where id = true
   and company_legal->>'name' = 'Digital Heroes Print (demo)';
