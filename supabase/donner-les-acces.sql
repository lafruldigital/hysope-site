-- À lancer dans Supabase (SQL Editor) APRÈS avoir créé les trois comptes dans Authentication > Users.
-- Remplacez les trois adresses, puis cliquez sur « Run ». Les trois comptes ont les mêmes droits.
insert into public.admins (user_id, nom)
select u.id, v.nom
from (values
  ('email-de-votre-pere@exemple.fr', 'Horace'),
  ('email-de-votre-soeur@exemple.fr', 'Sœur'),
  ('votre-email@exemple.fr', 'Gabriel')
) as v (email, nom)
join auth.users u on lower(u.email) = lower(v.email)
on conflict (user_id) do update set nom = excluded.nom;

-- Vérification : trois lignes doivent s'afficher.
select a.nom, u.email from public.admins a join auth.users u on u.id = a.user_id;

-- Pour retirer un accès :
-- delete from public.admins where user_id = (select id from auth.users where email = 'adresse@exemple.fr');
