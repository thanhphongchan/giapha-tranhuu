create or replace view public.public_family_persons
with (security_barrier = true)
as
select id, full_name, gender, birth_year, birth_month, birth_day,
       death_year, death_month, death_day, death_lunar_year, death_lunar_month,
       death_lunar_day, is_deceased, is_in_law, birth_order, generation, other_names
from public.persons;

create or replace view public.public_family_relationships
with (security_barrier = true)
as
select id, type, person_a, person_b
from public.relationships;

comment on view public.public_family_persons is
  'Public read-only genealogy projection. Deliberately excludes contact, residence, occupation, notes, avatars, and audit fields.';
comment on view public.public_family_relationships is
  'Public read-only relationship projection. Deliberately excludes relationship notes and audit fields.';

revoke all on public.public_family_persons from public, anon, authenticated;
revoke all on public.public_family_relationships from public, anon, authenticated;
grant select on public.public_family_persons to anon, authenticated;
grant select on public.public_family_relationships to anon, authenticated;

notify pgrst, 'reload schema';