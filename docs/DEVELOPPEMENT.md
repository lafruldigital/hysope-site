# Tester en local

Il faut Node 22, Docker et Playwright.

1. `npx supabase init`, puis `npx supabase start` : la migration est appliquée.
2. `npx supabase status -o json > /tmp/supabase.json`
3. Créer un fichier `.dev.vars` avec les réglages de MISE-EN-LIGNE.md, les adresses locales, et :
   `TURNSTILE_API_URL=http://127.0.0.1:8799/turnstile`, `BREVO_API_URL=http://127.0.0.1:8799/brevo`
4. Créer les comptes `pere`, `soeur`, `fils` et `intrus` `@exemple.fr`, mot de passe `Motdepasse-<nom>-2026`, puis donner l'accès aux trois premiers.
5. `node tests/faux-services.mjs`, `npx wrangler dev --port 8790`, puis `node tests/parcours.cjs /tmp/supabase.json`.

Le parcours part d'une base vide.
